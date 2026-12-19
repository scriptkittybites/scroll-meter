import { Travel } from "./domain";
import { sampleRate } from "./speed";
import { protocol } from "./protocol";
import { bloom, cancel } from "./effects";

if (document.contentType !== "application/pdf") start();
function start() {
  // randomUUID is unavailable on some plain HTTP pages.
  const streamId = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(18)), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
  let travel = new Travel(),
    active = false,
    enabled = false,
    failed = false;
  let generation = "",
    stream = streamId(),
    seq = 0,
    started = Date.now();
  let pending = 0,
    timer = 0,
    busy = false,
    epoch = 0,
    request = 0;
  let dial: chrome.runtime.Port | undefined;
  let sampleTimer = 0,
    samplePx = 0,
    sampleStart = 0;
  function clearSpeed() {
    clearTimeout(sampleTimer);
    sampleTimer = samplePx = 0;
  }
  function speed(delta: number) {
    if (!dial || !delta) return;
    samplePx += delta;
    if (sampleTimer) return;
    sampleStart = performance.now();
    sampleTimer = window.setTimeout(() => {
      const rate = sampleRate(samplePx, performance.now() - sampleStart);
      clearSpeed();
      if (dial && active && rate) {
        try {
          dial.postMessage({ rate });
        } catch {
          dial = undefined;
          baseline();
        }
      }
    }, 80);
  }
  const visible = () =>
    document.visibilityState === "visible" && (document.hasFocus() || !!dial);
  chrome.runtime.onConnect.addListener((port) => {
    if (
      port.name !== "speed:" + protocol ||
      port.sender?.id !== chrome.runtime.id ||
      port.sender.url !== chrome.runtime.getURL("popup.html")
    ) {
      port.disconnect();
      return;
    }
    dial?.disconnect();
    dial = port;
    if (!active) baseline();
    port.onDisconnect.addListener(() => {
      if (dial !== port) return;
      dial = undefined;
      clearSpeed();
      if (!visible()) hide();
    });
  });
  function baseline() {
    active = false;
    travel = new Travel();
    if (enabled && visible())
      requestAnimationFrame(() => {
        if (!enabled || !visible()) return;
        active = true;
        travel.sample(document, window.scrollY);
      });
  }
  function schedule() {
    if (!timer && !busy && pending) timer = window.setTimeout(flush, 1000);
  }
  function scroll(event: Event) {
    if (!active) return;
    const t = event.target;
    const delta =
      t === document
        ? travel.sample(document, scrollY)
        : t instanceof Element
          ? travel.sample(t, t.scrollTop)
          : 0;
    pending += delta;
    speed(delta);
    schedule();
  }
  function stop() {
    clearSpeed();
    epoch++;
    enabled = active = busy = false;
    clearTimeout(timer);
    timer = pending = seq = 0;
    stream = streamId();
    document.removeEventListener("scroll", scroll, true);
    cancel();
  }
  async function refresh() {
    const id = ++request;
    cancel();
    try {
      const r = await chrome.runtime.sendMessage({ op: "hello", protocol });
      if (id !== request) return;
      if (!r?.generation || r.paused) {
        stop();
        failed = !!r?.error;
        return;
      }
      if (enabled && generation === r.generation) return;
      stop();
      generation = r.generation;
      enabled = true;
      failed = false;
      document.addEventListener("scroll", scroll, {
        capture: true,
        passive: true,
      });
      baseline();
    } catch {
      if (id === request) {
        stop();
        failed = true;
      }
    }
  }
  async function flush() {
    clearTimeout(timer);
    timer = 0;
    if (!pending || busy || !enabled) return;
    const token = epoch,
      sent = Date.now();
    if (sent - started > 43200000) {
      stream = streamId();
      seq = 0;
      started = sent;
    }
    const batch = {
      op: "travel",
      stream,
      generation,
      seq: ++seq,
      px: pending,
      protocol,
    };
    pending = 0;
    busy = true;
    for (const delay of [0, 250, 1000]) {
      if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
      if (token !== epoch) return;
      if (Date.now() - sent > 60000) {
        stop();
        void refresh();
        return;
      }
      const r = await chrome.runtime.sendMessage(batch).catch(() => null);
      if (token !== epoch) return;
      if (!r || r.error) continue;
      if (r.denied || r.reset) {
        stop();
        void refresh();
        return;
      }
      busy = false;
      schedule();
      if (r.burst && visible() && Date.now() - sent < 2000)
        bloom(r.milestone, r.miles);
      return;
    }
    stop();
    failed = true;
  }
  function hide() {
    clearSpeed();
    active = false;
    cancel();
    void flush();
  }
  window.addEventListener("blur", () => {
    if (!dial) hide();
    else cancel();
  });
  window.addEventListener("focus", baseline);
  window.addEventListener("pagehide", hide);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      stop();
      void refresh();
    }
  });
  document.addEventListener("visibilitychange", () =>
    visible() ? baseline() : hide(),
  );
  window.addEventListener("resize", baseline);
  window.visualViewport?.addEventListener("resize", baseline);
  chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    if (sender.id !== chrome.runtime.id || msg?.protocol !== protocol) return;
    if (msg.op === "refresh") void refresh();
    if (msg.op === "status") reply({ enabled, failed });
  });
  void refresh();
}

import { distance } from "./domain";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  gravity: number;
  phase: number;
  sway: number;
  radius: number;
  rgb: string;
  alpha: number;
  born: number;
}

const amberPalette = [
  "255, 107, 53", // Neon Amber-Orange
  "253, 224, 71", // Warm Gold
  "251, 146, 60", // Tachometer Tangerine
  "254, 240, 138", // White-Gold Hot Spark
  "248, 113, 113", // Redline Coral
];

let dispose: (() => void) | undefined;

export function cancel() {
  dispose?.();
}

export function bloom(target: number, miles: boolean, preview = false) {
  if (
    dispose ||
    reduced.matches ||
    document.fullscreenElement ||
    document.hidden
  )
    return;

  const host = document.createElement("div");
  host.inert = true;
  host.setAttribute("aria-hidden", "true");
  host.style.cssText =
    "all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;overflow:hidden!important;z-index:2147483647!important";

  const shadow = host.attachShadow({ mode: "closed" });
  const events = new AbortController();
  const opts = { signal: events.signal };
  let raf = 0;
  const timeout = setTimeout(cancel, 5350);

  dispose = () => {
    clearTimeout(timeout);
    if (raf) cancelAnimationFrame(raf);
    events.abort();
    host.remove();
    dispose = undefined;
  };

  reduced.addEventListener("change", cancel, opts);
  document.addEventListener("fullscreenchange", cancel, opts);
  window.addEventListener("blur", cancel, opts);

  try {
    const W = Math.max(320, innerWidth);
    const H = Math.min(420, innerHeight);
    const dpr = Math.min(2, devicePixelRatio || 1);

    const surface = document.createElement("canvas");
    surface.width = Math.round(W * dpr);
    surface.height = Math.round(H * dpr);
    surface.style.cssText =
      "position:absolute;bottom:0;left:0;width:100%;height:" +
      H +
      "px;display:block;pointer-events:none";
    const ctx = surface.getContext("2d");
    if (!ctx) {
      cancel();
      return;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shadow.append(surface);
    const caption = document.createElement("div");
    caption.style.cssText =
      "position:absolute;bottom:clamp(12px,15vh,142px);left:50%;width:max-content;max-width:94%;box-sizing:border-box;pointer-events:none;background:#191817f7;color:#fffaf1;border:1px solid #ffac5480;border-radius:18px;padding:16px clamp(12px,4vw,28px);text-align:center;font:500 clamp(14px,3.8vw,17px)/1.45 system-ui,sans-serif;box-shadow:0 8px 28px #0004";
    const heading = document.createElement("div");
    heading.textContent = "Congratulations!";
    heading.style.cssText =
      "color:#ffb449;font:800 clamp(19px,6.2vw,30px)/1.2 system-ui,sans-serif;letter-spacing:-.6px;margin-bottom:6px";
    const brand = document.createElement("div");
    brand.textContent = preview ? "Scroll Meter · Preview" : "Scroll Meter";
    brand.style.cssText =
      "color:#d3ccc0;font-size:12px;margin-top:9px;letter-spacing:.6px";
    const amount = miles
      ? distance(target, true)
      : target % 1000 === 0
        ? (target / 1000).toLocaleString("en-US") +
          (target === 1000 ? " kilometer" : " kilometers")
        : target.toLocaleString("en-US") +
          (target === 1 ? " meter" : " meters");
    const value = document.createElement("strong");
    value.textContent = amount;
    value.style.cssText = "color:#ffcb78;font-weight:750;white-space:nowrap";
    caption.append(heading, "You’ve scrolled ", value, " in total.", brand);
    shadow.append(caption);
    document.documentElement.append(host);
    const fade = caption.animate(
      [
        { opacity: 0, transform: "translate(-50%,8px)" },
        { opacity: 1, transform: "translate(-50%,0)", offset: 0.06 },
        { opacity: 1, transform: "translate(-50%,0)", offset: 0.88 },
        { opacity: 0, transform: "translate(-50%,-4px)" },
      ],
      { duration: 5000, fill: "both" },
    );
    const finish = dispose;
    fade.onfinish = () => {
      if (dispose === finish) cancel();
    };

    const count = W < 500 ? 44 : 80;
    const sparks: Spark[] = [];
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const inset = 0.035 + ((i * 17) % 23) * 0.008;
      const normX = side === 1 ? inset : 1 - inset;
      const spread = -Math.PI / 2 + side * ((i % 9) - 2) * 0.085;
      const speed = 4.2 + ((i * 19) % 28) * 0.18;
      const radius = i % 5 === 0 ? 5 : 2.4 + (i % 3) * 0.85;
      sparks.push({
        x: W * normX,
        y: H + 3,
        vx: Math.cos(spread) * speed,
        vy: Math.sin(spread) * speed - 0.9,
        drag: 0.961 + radius * 0.004,
        gravity: 0.032 + radius * 0.008,
        phase: i * 1.1,
        sway: 0.25 + (i % 4) * 0.14,
        radius,
        rgb: amberPalette[i % amberPalette.length],
        alpha: 1,
        born: (i >= count / 2 ? 1300 : 0) + ((i * 73) % 330),
      });
    }

    const start = performance.now();
    const duration = 3000;
    let previous = 0;
    const done = dispose;

    const frame = (now: number) => {
      if (dispose !== done) return;
      const elapsed = now - start;
      if (elapsed >= duration) {
        surface.remove();
        return;
      }

      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 1. Sleek Amber-Neon Horizon Tachometer Sweep Bar along bottom viewport edge
      const wave = elapsed >= 1300 ? elapsed - 1300 : elapsed;
      const sweepProg = Math.min(1, wave / 440);
      const barFade = wave < 440 ? 1 : Math.max(0, 1 - (wave - 440) / 560);
      if (barFade > 0.01) {
        const headX = W * (0.05 + sweepProg * 0.9);
        const tailX = Math.max(0, headX - W * 0.42);
        const grad = ctx.createLinearGradient(tailX, 0, headX, 0);
        grad.addColorStop(0, "rgba(255, 107, 53, 0)");
        grad.addColorStop(0.7, `rgba(255, 107, 53, ${0.55 * barFade})`);
        grad.addColorStop(1, `rgba(254, 240, 138, ${0.95 * barFade})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tailX, H - 1.5);
        ctx.lineTo(headX, H - 1.5);
        ctx.stroke();

        // Soft bottom ambient amber edge wash
        const wash = ctx.createRadialGradient(
          headX,
          H,
          4,
          headX,
          H,
          Math.min(220, W * 0.35),
        );
        wash.addColorStop(0, `rgba(255, 107, 53, ${0.22 * barFade})`);
        wash.addColorStop(1, "rgba(255, 107, 53, 0)");
        ctx.fillStyle = wash;
        ctx.fillRect(0, H - 120, W, 120);
      }

      // 2. Weightless Luminous Amber & Gold Sparks with Air Drag & Breeze Sway
      for (const s of sparks) {
        if (elapsed < s.born) continue;
        const age = elapsed - s.born;
        if (age >= 1350) continue;
        const dt = Math.min(3, Math.min(age, elapsed - previous) * 0.06);
        const drag = s.drag ** dt;
        s.vx *= drag;
        s.vy = s.vy * drag + s.gravity * dt;
        s.x += (s.vx + Math.sin(now * 0.007 + s.phase) * s.sway) * dt;
        s.y += s.vy * dt;

        if (age > 480) {
          s.alpha = Math.max(0, 1 - (age - 480) / 870);
        }
        if (s.alpha <= 0.01) continue;

        // Outer neon halo
        const glow = ctx.createRadialGradient(
          s.x,
          s.y,
          0,
          s.x,
          s.y,
          s.radius * 3.4,
        );
        glow.addColorStop(0, `rgba(${s.rgb}, ${s.alpha * 0.9})`);
        glow.addColorStop(0.45, `rgba(${s.rgb}, ${s.alpha * 0.52})`);
        glow.addColorStop(1, `rgba(${s.rgb}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 3.4, 0, Math.PI * 2);
        ctx.fill();

        // Crisp hot core
        ctx.fillStyle = `rgba(255, 251, 235, ${s.alpha * 0.92})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }

      previous = elapsed;
      ctx.restore();
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
  } catch {
    cancel();
  }
}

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
  const timeout = setTimeout(cancel, 2450);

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
    const H = Math.max(240, innerHeight);
    const dpr = Math.min(2, devicePixelRatio || 1);

    const surface = document.createElement("canvas");
    surface.width = Math.round(W * dpr);
    surface.height = Math.round(H * dpr);
    surface.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none";
    const ctx = surface.getContext("2d");
    if (!ctx) {
      cancel();
      return;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shadow.append(surface);
    const caption = document.createElement("div");
    caption.style.cssText =
      "position:absolute;bottom:clamp(32px,12vh,110px);left:50%;width:max-content;max-width:90%;box-sizing:border-box;pointer-events:none;background:#191817f5;color:#fffaf1;border:1px solid #ffac5466;border-radius:16px;padding:10px 18px;text-align:center;font:600 14px/1.45 system-ui,sans-serif;box-shadow:0 5px 20px #0003";
    const brand = document.createElement("div");
    brand.textContent = preview
      ? "Scroll Meter · Preview"
      : "Scroll Meter · Congratulations!";
    brand.style.cssText = "color:#ffb966;font-size:12px";
    const amount = miles
      ? distance(target,true)
      : target % 1000 === 0
        ? (target / 1000).toLocaleString("en-US") +
          (target === 1000 ? " kilometer" : " kilometers")
        : target.toLocaleString("en-US") +
          (target === 1 ? " meter" : " meters");
    caption.append(brand, "You’ve scrolled " + amount + " in total.");
    shadow.append(caption);
    document.documentElement.append(host);
    const fade = caption.animate(
      [
        { opacity: 0, transform: "translate(-50%,8px)" },
        { opacity: 1, transform: "translate(-50%,0)", offset: 0.1 },
        { opacity: 1, transform: "translate(-50%,0)", offset: 0.88 },
        { opacity: 0, transform: "translate(-50%,-4px)" },
      ],
      { duration: 2200, fill: "both" },
    );
    const finish = dispose;
    fade.onfinish = () => {
      if (dispose === finish) cancel();
    };

    const count = W < 500 ? 28 : 48;
    const sparks: Spark[] = [];
    for (let i = 0; i < count; i++) {
      // Spawn along sweeping horizon pockets near outer & center bottom rim
      const normX = 0.08 + (i / count) * 0.84;
      const spread = -Math.PI / 2 + ((i % 9) - 4) * 0.16;
      const speed = 2.6 + ((i * 19) % 28) * 0.15;
      const radius = i % 5 === 0 ? 3.4 : 1.7 + (i % 3) * 0.65;
      sparks.push({
        x: W * normX,
        y: H + 3,
        vx: Math.cos(spread) * speed,
        vy: Math.sin(spread) * speed - 0.9,
        drag: 0.968 + radius * 0.004,
        gravity: 0.032 + radius * 0.008,
        phase: i * 1.1,
        sway: 0.25 + (i % 4) * 0.14,
        radius,
        rgb: amberPalette[i % amberPalette.length],
        alpha: 1,
        born: Math.round(normX * 320),
      });
    }

    const start = performance.now();
    const duration = 1320;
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
      const sweepProg = Math.min(1, elapsed / 440);
      const barFade =
        elapsed < 440 ? 1 : Math.max(0, 1 - (elapsed - 440) / 560);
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
        s.vx *= s.drag;
        s.vy = s.vy * s.drag + s.gravity;
        s.x += s.vx + Math.sin(now * 0.007 + s.phase) * s.sway;
        s.y += s.vy;

        if (age > 480) {
          s.alpha = Math.max(0, 1 - (age - 480) / 680);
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
        glow.addColorStop(0.45, `rgba(${s.rgb}, ${s.alpha * 0.32})`);
        glow.addColorStop(1, `rgba(${s.rgb}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 3.4, 0, Math.PI * 2);
        ctx.fill();

        // Crisp hot core
        ctx.fillStyle = `rgba(255, 251, 235, ${s.alpha * 0.92})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
  } catch {
    cancel();
  }
}

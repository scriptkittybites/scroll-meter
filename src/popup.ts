import {
  day,
  defaults,
  distance,
  maxTargets,
  mile,
  mileTarget,
  meters,
  period,
  validTarget,
  type State,
} from "./domain";
const label = (m: number) => distance(m, !!state?.miles);
const unit = () => (state?.miles ? mile : 1000);
const longUnit = () => (state?.miles ? "mi" : "km");
const milestone = (m: number) =>
  state?.miles
    ? (m / mile).toLocaleString("en-US", { maximumFractionDigits: 4 }) + " mi"
    : m % 1000 === 0
      ? (m / 1000).toLocaleString() + " km"
      : m.toLocaleString() + " m";
import { web, grants, covers, pattern } from "./access";
import { bloom, cancel } from "./effects";
import type { Command } from "./ledger";
import { protocol } from "./protocol";
import { dialFraction } from "./speed";

const el = (id: string) => document.getElementById(id)!;
const button = (id: string) => el(id) as HTMLButtonElement;
const input = (id: string) => el(id) as HTMLInputElement;
const canvas = el("instrument") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const periods = [...document.querySelectorAll<HTMLButtonElement>("nav button")];
const motion = matchMedia("(prefers-reduced-motion: reduce)");

let selected = 0,
  site = "",
  tabId: number | undefined,
  liveTab = false,
  editMode = false,
  editingTarget: number | null = null,
  state: State | undefined;

// Instrument physics & car-ignition warm-up state
let booted = false,
  rafId = 0,
  warmupStart = 0,
  targetPeriodMeters = 0,
  drumMeters = 0,
  prevDrumMeters = 0,
  targetPodNorm = 0,
  needleNorm = 0,
  needleVel = 0,
  throttleRpm = 0,
  haloPulse = 0,
  hoverBar = -1;

interface BarHit {
  x: number;
  w: number;
  top: number;
  bottom: number;
  date: string;
  m: number;
}
let barHits: BarHit[] = [];
let series: { date: string; m: number }[] = [];
let maxDayM = 10;

const landmarks = [
  { m: 93, name: "Statue of Liberty" },
  { m: 330, name: "Eiffel Tower" },
  { m: 828, name: "Burj Khalifa" },
  { m: 2737, name: "Golden Gate" },
  { m: 8849, name: "Mt. Everest" },
  { m: 42195, name: "Marathon" },
];

function landmarkText(m: number) {
  if (m < 10) return "";
  let best = landmarks[0];
  for (const item of landmarks) if (m >= item.m * 0.65) best = item;
  return `≈ ${(m / best.m).toFixed(1)}× ${best.name}`;
}

function podScaleKm(lifetimeMeters: number) {
  const km = lifetimeMeters / unit();
  if (km < 1) return 1;
  if (km < 10) return 10;
  if (km < 100) return 100;
  return Math.pow(10, Math.ceil(Math.log10(km + 0.001)));
}

// Brushed anodized aluminum procedural grain pattern
const grainTile = document.createElement("canvas");
grainTile.width = 80;
grainTile.height = 80;
const gCtx = grainTile.getContext("2d");
if (gCtx) {
  const img = gCtx.createImageData(80, 80);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 222 + ((i * 29) % 28);
    img.data[i] = v;
    img.data[i + 1] = v - 3;
    img.data[i + 2] = v - 8;
    img.data[i + 3] = 20;
  }
  gCtx.putImageData(img, 0, 0);
}

function error(message: string) {
  el("error").hidden = !message;
  el("error").textContent = message;
}

function row(text: string, detail: string, remove?: () => void) {
  const div = document.createElement("div");
  div.className = "row";
  div.textContent = text;
  const action = document.createElement(remove ? "button" : "span");
  action.textContent = detail;
  if (remove) action.onclick = remove;
  div.append(action);
  return div;
}

function targetCard(t: number) {
  const text = milestone(t);
  const imperial = !!state?.miles;
  const card = document.createElement("div");

  if (editingTarget === t) {
    card.className = "target-card editing";
    const field = document.createElement("input");
    field.type = "number";
    field.className = "edit-input";
    field.setAttribute("aria-label", "Edit " + text);
    field.min = field.step = imperial ? "0.001" : "1";
    field.max = imperial ? "62137.119" : "100000000";
    field.value = imperial
      ? String(Number((t / mile).toFixed(3)))
      : String(Math.round(t));

    const save = () => {
      if (!state) return;
      const val = field.valueAsNumber;
      const next = imperial ? mileTarget(val) : val;
      if (!validTarget(next)) {
        error(
          imperial
            ? "Enter a target between 0.001 and 62,137.119 miles."
            : "Enter a whole-meter target between 1 and 100,000,000.",
        );
        return;
      }
      if (next === t) {
        editingTarget = null;
        error("");
        draw();
        return;
      }
      if (state.targets.includes(next)) {
        error("Use a unique target. That milestone already exists.");
        return;
      }
      editingTarget = null;
      error("");
      void update({ op: "edit", from: t, to: next });
    };

    const cancelEdit = () => {
      editingTarget = null;
      error("");
      draw();
    };

    field.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        save();
      } else if (e.key === "Escape") {
        e.preventDefault();
        cancelEdit();
      }
    };

    const actions = document.createElement("div");
    actions.className = "target-actions";

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.textContent = "Save";
    saveBtn.setAttribute("aria-pressed", "true");
    saveBtn.onclick = save;

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.textContent = "Cancel";
    cancelBtn.onclick = cancelEdit;

    actions.append(saveBtn, cancelBtn);
    card.append(field, actions);
    queueMicrotask(() => {
      field.focus();
      field.select();
    });
    return card;
  }

  card.className = "target-card";
  const valueBtn = document.createElement("button");
  valueBtn.type = "button";
  valueBtn.className = "target-value-btn";
  valueBtn.textContent = text + " ✎";
  valueBtn.title = "Edit " + text;
  valueBtn.setAttribute("aria-label", "Edit " + text);
  valueBtn.onclick = () => {
    editingTarget = t;
    error("");
    draw();
  };

  const actions = document.createElement("div");
  actions.className = "target-actions";

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "danger";
  removeBtn.textContent = "Remove";
  removeBtn.setAttribute("aria-label", "Remove " + text);
  removeBtn.onclick = () => {
    if (editingTarget === t) editingTarget = null;
    error("");
    void update({ op: "remove", m: t });
  };

  actions.append(removeBtn);
  card.append(valueBtn, actions);
  return card;
}

function syncTargets(kick = false) {
  if (!state) return;
  const px =
    selected === 3 ? state.px : period(state.days, [1, 7, 30][selected]);
  const pMeters = meters(px);
  targetPeriodMeters = pMeters;
  if (state.paused || motion.matches) targetPodNorm = 0;

  if (motion.matches) {
    cancelAnimationFrame(rafId);
    rafId = 0;
    warmupStart = 0;
    drumMeters = targetPeriodMeters;
    needleNorm = targetPodNorm;
    needleVel = 0;
    throttleRpm = 0;
    haloPulse = 0;
    paintInstrument(performance.now());
  } else {
    if (kick) haloPulse = Math.max(haloPulse, 0.55);
    wakeLoop();
  }
}

function triggerIgnition() {
  if (motion.matches) {
    syncTargets();
    return;
  }
  warmupStart = performance.now();
  drumMeters = 0;
  prevDrumMeters = 0;
  needleNorm = 0;
  needleVel = 0;
  haloPulse = 1;
  throttleRpm = 1;
  wakeLoop();
}

function wakeLoop() {
  if (!rafId) rafId = requestAnimationFrame(stepLoop);
}

function stepLoop(now: number) {
  rafId = 0;
  if (!state) return;

  const warming = warmupStart > 0 && now - warmupStart < 1180;
  let desiredNorm = targetPodNorm;
  let desiredDrums = targetPeriodMeters;

  if (warming) {
    const elapsed = now - warmupStart;
    if (elapsed < 160) {
      // Phase 1: Power-on self-check wake
      desiredNorm = 0;
      desiredDrums = 0;
      haloPulse = elapsed / 160;
      throttleRpm = (elapsed / 160) * 0.5;
    } else if (elapsed < 650) {
      // Phase 2: Full-scale automotive redline sweep + drum warm-up spin
      const u = (elapsed - 160) / 490;
      const ease = Math.sin(u * Math.PI * 0.5);
      desiredNorm = 1.0 * ease;
      const spinPeak = Math.max(targetPeriodMeters, 88.8);
      desiredDrums = spinPeak * ease;
      throttleRpm = ease;
      haloPulse = 0.85;
    } else {
      // Phase 3: Release from redline onto live distance
      desiredNorm = targetPodNorm;
      desiredDrums = targetPeriodMeters;
    }
  } else if (warmupStart > 0) {
    warmupStart = 0;
  }

  drumMeters += (desiredDrums - drumMeters) * (warming ? 0.18 : 0.14);
  const deltaSpeed = Math.abs(drumMeters - prevDrumMeters) * 0.15;
  prevDrumMeters = drumMeters;
  if (!warming) {
    throttleRpm = Math.max(throttleRpm * 0.91, Math.min(1, deltaSpeed));
  }

  const force = (desiredNorm - needleNorm) * (warming ? 0.19 : 0.15);
  needleVel = (needleVel + force) * 0.76;
  needleNorm = Math.max(0, Math.min(1.03, needleNorm + needleVel));

  if (!warming) {
    haloPulse = haloPulse > 0.006 ? haloPulse * 0.93 : 0;
  }

  paintInstrument(now);

  const settled =
    !warming &&
    Math.abs(desiredDrums - drumMeters) < 0.02 &&
    Math.abs(desiredNorm - needleNorm) < 0.0015 &&
    Math.abs(needleVel) < 0.0015 &&
    throttleRpm < 0.01 &&
    haloPulse === 0;

  if (!settled) {
    rafId = requestAnimationFrame(stepLoop);
  } else {
    drumMeters = targetPeriodMeters;
    needleNorm = targetPodNorm;
    paintInstrument(now);
  }
}

function paintInstrument(now: number) {
  if (!state) return;
  const rect = canvas.getBoundingClientRect();
  const W = rect.width || 396;
  const H = rect.height || 214;
  const dpr = window.devicePixelRatio || 1;
  if (
    canvas.width !== Math.round(W * dpr) ||
    canvas.height !== Math.round(H * dpr)
  ) {
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const warming = warmupStart > 0 && now - warmupStart < 1180;
  const warmProgress = warming ? (now - warmupStart) / 1180 : 1;
  const powerAlpha = warming ? Math.min(1, (now - warmupStart) / 150) : 1;

  // 1. Brushed Warm-Aluminum Outer Chassis
  const chassis = ctx.createLinearGradient(0, 0, 0, H);
  chassis.addColorStop(0, "#efede7");
  chassis.addColorStop(1, "#dad6cc");
  ctx.fillStyle = chassis;
  ctx.fillRect(0, 0, W, H);

  if (gCtx) {
    const pat = ctx.createPattern(grainTile, "repeat");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Recessed inner faceplate
  const pad = 8;
  const plateH = H - pad * 2;
  ctx.fillStyle = "#e5e2d9";
  ctx.strokeStyle = "#c5c1b4";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(pad, pad, W - pad * 2, plateH, 12);
  ctx.fill();
  ctx.stroke();

  // Machined vertical divider groove
  const splitX = Math.round(W * 0.535);
  ctx.strokeStyle = "rgba(120,113,108,0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(splitX, pad + 12);
  ctx.lineTo(splitX, H - pad - 12);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.beginPath();
  ctx.moveTo(splitX + 1, pad + 12);
  ctx.lineTo(splitX + 1, H - pad - 12);
  ctx.stroke();

  // 4 Machined Corner Slot Screws
  [
    [pad + 9, pad + 9],
    [W - pad - 9, pad + 9],
    [pad + 9, H - pad - 9],
    [W - pad - 9, H - pad - 9],
  ].forEach(([sx, sy], idx) => {
    ctx.fillStyle = "#b7b3a5";
    ctx.beginPath();
    ctx.arc(sx, sy, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#827d70";
    ctx.lineWidth = 0.9;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(0.5 + idx * 0.7);
    ctx.beginPath();
    ctx.moveTo(-2.2, 0);
    ctx.lineTo(2.2, 0);
    ctx.stroke();
    ctx.restore();
  });

  drawLeftOdometer(W, H, pad, splitX, warming, warmProgress);
  drawRightAmberPod(W, H, splitX, warming, powerAlpha);
}

function drawLeftOdometer(
  W: number,
  H: number,
  pad: number,
  splitX: number,
  warming: boolean,
  warmProgress: number,
) {
  if (!state) return;
  const leftX = pad + 14;
  const zoneW = splitX - leftX - 12;
  const drumCount = 5;
  const gap = 3.5;
  const drumW = Math.min(30, Math.floor((zoneW - 16 - gap * 4) / drumCount));
  const drumH = 44;
  const drumY = pad + 30;

  // Use 0.1m tenth-wheel precision under 10,000m so even short scrolls visibly spin the orange barrel!
  const smallUnit = state.miles ? 0.3048 : 1;
  const km = targetPeriodMeters / smallUnit >= 100000;
  const divisor = km ? unit() : smallUnit;
  const useTenths = targetPeriodMeters / divisor < 10000;
  const units = drumMeters / divisor;
  const raw = Math.min(99999, Math.max(0, units * (useTenths ? 10 : 1)));
  // Roll only during transitions. At rest every wheel must be centered.
  const scaledVal = drumMeters === targetPeriodMeters ? Math.floor(raw) : raw;

  ctx.fillStyle = "#57534e";
  ctx.font = "700 9.5px ui-monospace, SFMono-Regular, Consolas, monospace";
  ctx.fillText(
    ["TODAY", "7 DAYS", "30 DAYS", "LIFETIME"][selected] +
      "  /  " +
      (km ? longUnit().toUpperCase() : state.miles ? "FEET" : "METERS"),
    leftX,
    drumY - 9,
  );

  const boxW =
    drumCount * drumW + (drumCount - 1) * gap + (useTenths ? 16 : 12);
  ctx.fillStyle = "#16171a";
  ctx.beginPath();
  ctx.roundRect(leftX - 5, drumY - 5, boxW, drumH + 10, 7);
  ctx.fill();

  const powers = [10000, 1000, 100, 10, 1];
  powers.forEach((pow, idx) => {
    const isLast = idx === 4;
    const fraction = useTenths && isLast;
    const width = fraction ? drumW - 8 : drumW;
    const x = leftX + idx * (drumW + gap) + (fraction ? 12 : 0);

    let digitFloat = Math.floor(scaledVal / pow) % 10;
    if (pow === 1) {
      digitFloat = scaledVal % 10;
    } else {
      const rem = (scaledVal % pow) / pow;
      if (rem > 1 - 1 / pow) digitFloat += scaledVal % 1;
    }

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, drumY, width, drumH, 3.5);
    ctx.clip();

    ctx.fillStyle = fraction ? "#ba4208" : "#faf8f2";
    ctx.fillRect(x, drumY, width, drumH);

    const baseD = Math.floor(digitFloat);
    const frac = digitFloat - baseD;
    ctx.fillStyle = fraction ? "#ffffff" : "#1c1917";
    ctx.font =
      "700 " +
      (fraction ? 16 : 20) +
      "px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let off = -1; off <= 1; off++) {
      const d = (((baseD + off) % 10) + 10) % 10;
      const dy = drumY + drumH / 2 - (frac - off) * 31;
      ctx.fillText(String(d), x + width / 2, dy + 0.5);
    }

    const shade = ctx.createLinearGradient(0, drumY, 0, drumY + drumH);
    shade.addColorStop(0, "rgba(0,0,0,0.52)");
    shade.addColorStop(0.25, "rgba(0,0,0,0.03)");
    shade.addColorStop(0.5, "rgba(255,255,255,0.07)");
    shade.addColorStop(0.75, "rgba(0,0,0,0.03)");
    shade.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = shade;
    ctx.fillRect(x, drumY, width, drumH);
    ctx.restore();
  });

  if (useTenths) {
    const dotX = leftX + 4 * (drumW + gap) + (12 - gap) / 2;
    ctx.fillStyle = "#fffaf0";
    ctx.beginPath();
    ctx.arc(dotX, drumY + drumH / 2 + 6, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Recessed Status / Day Hover Pill
  const pillY = drumY + drumH + 13;
  ctx.fillStyle = "#d8d4c8";
  ctx.beginPath();
  ctx.roundRect(leftX - 4, pillY, Math.min(boxW, zoneW), 20, 5);
  ctx.fill();

  const hoverItem = hoverBar >= 0 ? barHits[hoverBar] : undefined;
  const ledColor = warming
    ? "#f59e0b"
    : state.paused
      ? "#78716c"
      : liveTab
        ? "#16a34a"
        : "#ea580c";
  ctx.fillStyle = ledColor;
  ctx.beginPath();
  ctx.arc(leftX + 6, pillY + 10, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#292524";
  ctx.font = "600 9.5px ui-monospace, SFMono-Regular, Consolas, monospace";
  const pillText = warming
    ? "IGNITION · CALIBRATING"
    : hoverItem
      ? `${hoverItem.date.slice(5)} · ${label(hoverItem.m).toUpperCase()}`
      : state.paused
        ? "PAUSED · STANDBY"
        : liveTab
          ? "TRACKING"
          : "LOCAL LEDGER READY";
  ctx.fillText(pillText, leftX + 14, pillY + 13.2);

  // Bottom: Real 30-Day Ledger Pulse Bars from state.days
  const eqBaseY = H - pad - 15;
  ctx.fillStyle = "#78716c";
  ctx.font = "700 9px ui-monospace, SFMono-Regular, Consolas, monospace";
  ctx.fillText("LAST 30 DAYS", leftX, eqBaseY - 28);

  const eqW = Math.min(boxW, zoneW);
  const slotW = eqW / 30;

  barHits = [];
  series.forEach((item, i) => {
    const bx = leftX + i * slotW;
    const bw = Math.max(2, slotW - 1.6);
    const waveGate = warming
      ? Math.max(0, Math.min(1, (warmProgress * 1.6 - i / 30) * 2.5))
      : 1;
    const rawH = item.m > 0 ? 5 + (item.m / maxDayM) * 19 : 3;
    const bh = Math.max(2.5, rawH * waveGate);

    ctx.fillStyle =
      i === hoverBar
        ? "#1c1917"
        : i === 29
          ? "#ea580c"
          : item.m > 0
            ? "#78716c"
            : "#bcb8ab";
    ctx.beginPath();
    ctx.roundRect(bx, eqBaseY - bh, bw, bh, 1);
    ctx.fill();
    barHits.push({
      x: bx,
      w: bw,
      top: eqBaseY - 26,
      bottom: eqBaseY + 4,
      date: item.date,
      m: item.m,
    });
  });
}

function drawRightAmberPod(
  W: number,
  H: number,
  splitX: number,
  warming: boolean,
  powerAlpha: number,
) {
  if (!state) return;
  const cx = splitX + (W - splitX - 8) * 0.5;
  const cy = H * 0.5;
  const R = Math.min(82, (W - splitX - 28) * 0.5, (H - 36) * 0.5);

  const amberMain = "#ff6b35";
  const amberHot = "#fde68a";
  const amberRgb = "255, 107, 53";
  const redline = "#ef4444";

  // Cast shadow onto aluminum chassis
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.26)";
  ctx.shadowBlur = 11;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = "#27272a";
  ctx.beginPath();
  ctx.arc(cx, cy, R + 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // CNC-machined chamfered metallic outer bezel
  const bezel = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  bezel.addColorStop(0, "#fafaf9");
  bezel.addColorStop(0.3, "#a8a29e");
  bezel.addColorStop(0.55, "#3f3f46");
  bezel.addColorStop(0.82, "#d6d3d1");
  bezel.addColorStop(1, "#52525b");
  ctx.fillStyle = bezel;
  ctx.beginPath();
  ctx.arc(cx, cy, R + 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#18181b";
  ctx.beginPath();
  ctx.arc(cx, cy, R + 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Smoked-glass pod face
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R + 0.5, 0, Math.PI * 2);
  ctx.clip();

  const podBg = ctx.createRadialGradient(cx, cy - R * 0.15, 3, cx, cy, R + 2);
  podBg.addColorStop(0, "#171412");
  podBg.addColorStop(0.7, "#0c0d11");
  podBg.addColorStop(1, "#050608");
  ctx.fillStyle = podBg;
  ctx.fillRect(cx - R - 2, cy - R - 2, R * 2 + 4, R * 2 + 4);

  // Warm amber backlight bleed
  const glow = (0.11 + haloPulse * 0.34 + throttleRpm * 0.14) * powerAlpha;
  const amb = ctx.createRadialGradient(cx, cy, R * 0.12, cx, cy, R);
  amb.addColorStop(0, `rgba(${amberRgb}, ${glow})`);
  amb.addColorStop(1, `rgba(${amberRgb}, 0)`);
  ctx.fillStyle = amb;
  ctx.fillRect(cx - R - 2, cy - R - 2, R * 2 + 4, R * 2 + 4);

  const startA = (150 * Math.PI) / 180;
  const sweepA = (240 * Math.PI) / 180;
  const norm = Math.min(1, Math.max(0, needleNorm));

  // Unlit arc tracks
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, R - 5, startA, startA + sweepA * 0.79);
  ctx.stroke();

  ctx.strokeStyle = "rgba(239, 68, 68, 0.24)";
  ctx.beginPath();
  ctx.arc(cx, cy, R - 5, startA + sweepA * 0.81, startA + sweepA);
  ctx.stroke();

  // Comet-Tail Swept Amber-Orange Neon Halo Arc
  if (norm > 0.003 && powerAlpha > 0.1) {
    const segs = 24;
    ctx.save();
    for (let s = 0; s < segs; s++) {
      const f0 = (s / segs) * norm;
      const f1 = ((s + 1) / segs) * norm;
      const inRed = f1 > 0.8;
      ctx.strokeStyle = inRed ? redline : s >= segs - 3 ? amberHot : amberMain;
      ctx.globalAlpha =
        (0.26 + 0.74 * Math.pow((s + 1) / segs, 1.45)) * powerAlpha;
      if (s >= segs - 5 || haloPulse > 0.15) {
        ctx.shadowColor = inRed ? redline : amberMain;
        ctx.shadowBlur = 10 + haloPulse * 10;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.lineWidth = 2.8 + (s / segs) * 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, R - 5, startA + f0 * sweepA, startA + f1 * sweepA + 0.02);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 40 Phosphor-Illuminated Laser Ticks & Bike Scale Numerals
  const lifeMeters = meters(state.px);
  const speedMax = state.miles ? 5 : 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i <= 40; i++) {
    const frac = i / 40;
    const a = startA + frac * sweepA;
    const major = i % 8 === 0; // 5 clean major labels around compact pod (0, 2, 4, 6, 8, 10)
    const mid = i % 4 === 0;
    const dist = Math.abs(frac - norm);
    const lit = frac <= norm + 0.004 && powerAlpha > 0.15;
    const tipBoost = dist < 0.07 && norm > 0.01 ? 1 - dist / 0.07 : 0;
    const inRed = frac >= 0.8;

    const rOut = R - 10.5;
    const len = (major ? 8 : mid ? 5.5 : 3) + tipBoost * 2.2;
    const rIn = rOut - len;

    ctx.save();
    if (lit) {
      ctx.strokeStyle =
        tipBoost > 0.45 ? "#ffffff" : inRed ? redline : amberMain;
      if (mid || tipBoost > 0.2) {
        ctx.shadowColor = inRed ? redline : amberMain;
        ctx.shadowBlur = 7;
      }
    } else {
      ctx.strokeStyle = inRed
        ? "rgba(239,68,68,0.34)"
        : mid
          ? "rgba(226,232,240,0.44)"
          : "rgba(148,163,184,0.16)";
    }
    ctx.lineWidth = major ? 1.6 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
    ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
    ctx.stroke();
    ctx.restore();

    if (major) {
      const val = frac * speedMax;
      const text = String(Number(val.toFixed(1)));
      const rTxt = R - 24.5;
      ctx.fillStyle = lit
        ? "#ffffff"
        : inRed
          ? "rgba(252,165,165,0.65)"
          : "rgba(148,163,184,0.56)";
      ctx.font = "700 8.5px ui-monospace, SFMono-Regular, Consolas, monospace";
      ctx.fillText(text, cx + Math.cos(a) * rTxt, cy + Math.sin(a) * rTxt);
    }
  }

  // Inner Segmented Throttle / RPM Ring
  const innerR = R * 0.49;
  const rpmSegs = 20;
  const litRpm = Math.round(
    Math.min(1, throttleRpm * 1.1 + haloPulse * 0.8) * rpmSegs * powerAlpha,
  );
  for (let s = 0; s < rpmSegs; s++) {
    const a0 = startA + (s / rpmSegs) * sweepA;
    const a1 = a0 + (sweepA / rpmSegs) * 0.64;
    ctx.strokeStyle =
      s < litRpm
        ? s > rpmSegs * 0.75
          ? amberHot
          : amberMain
        : "rgba(255,255,255,0.06)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, a0, a1);
    ctx.stroke();
  }

  // Illuminated Perimeter Moto Halo Pointer (sits cleanly outside numerals so labels are never occluded)
  if (powerAlpha > 0.1) {
    const na = startA + norm * sweepA;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(na);
    ctx.globalAlpha = powerAlpha;
    ctx.strokeStyle = "#ffffff";
    ctx.shadowColor = norm > 0.8 ? redline : amberMain;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(R - 18.5, 0);
    ctx.lineTo(R - 5, 0);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(R - 5, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Center Digital OLED Sub-Hub
  const hubR = innerR * 0.82;
  ctx.fillStyle = "#080a0f";
  ctx.strokeStyle = `rgba(${amberRgb}, ${(0.3 + haloPulse * 0.5) * powerAlpha})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (powerAlpha > 0.2) {
    const dispKm = lifeMeters / unit();
    const kmText =
      warming && norm > 0.92
        ? "MAX"
        : dispKm >= 10
          ? (Math.floor(dispKm * 10) / 10).toFixed(1)
          : (Math.floor(dispKm * 100) / 100).toFixed(2);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 11.5px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillText(kmText, cx, cy - 2.5);

    ctx.fillStyle = amberMain;
    ctx.font = "700 7.5px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillText(
      warming ? "CHECK" : "LIFE " + longUnit().toUpperCase(),
      cx,
      cy + hubR * 0.48,
    );
  }

  ctx.fillStyle = "rgba(148,163,184,0.62)";
  ctx.font = "600 7.5px ui-monospace, SFMono-Regular, Consolas, monospace";
  ctx.fillText(state.miles ? "FT / SEC" : "M / SEC", cx, cy + R * 0.72);

  // Diagonal curved smoked-glass sheen
  const sheen = ctx.createLinearGradient(
    cx - R,
    cy - R,
    cx + R * 0.25,
    cy + R * 0.2,
  );
  sheen.addColorStop(0, "rgba(255,255,255,0.13)");
  sheen.addColorStop(0.42, "rgba(255,255,255,0.02)");
  sheen.addColorStop(0.46, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function headline(kick = false) {
  if (!state) return;
  const px =
    selected === 3 ? state.px : period(state.days, [1, 7, 30][selected]);
  const m = meters(px);
  el("distance").textContent =
    !state.miles && m >= 10 && m < 1000
      ? (Math.floor(m * 10) / 10).toFixed(1) + " m"
      : label(m);
  el("landmark").textContent = landmarkText(m);
  periods.forEach((b, i) =>
    b.setAttribute("aria-pressed", String(selected === i)),
  );
  syncTargets(kick);
}

function draw() {
  if (!state) return;
  const nowDate = new Date();
  const days = state.days;
  series = Array.from({ length: 30 }, (_, i) => {
    const date = day(nowDate, 29 - i);
    return { date, m: meters(days[date] ?? 0) };
  });
  maxDayM = Math.max(10, ...series.map((s) => s.m));
  const firstBoot = !booted;
  booted = true;
  headline(!firstBoot);
  if (firstBoot) triggerIgnition();

  const m = meters(state.px);
  const scaleMeters = podScaleKm(m) * unit();
  const imperial = !!state.miles;
  el("metric").setAttribute("aria-pressed", String(!imperial));
  el("imperial").setAttribute("aria-pressed", String(imperial));
  canvas.setAttribute(
    "aria-label",
    "Scroll speed needle and lifetime total in " +
      (imperial ? "miles" : "kilometers"),
  );
  const field = input("target");
  field.placeholder = imperial ? "Miles" : "Meters";
  field.setAttribute(
    "aria-label",
    "New target in " + field.placeholder.toLowerCase(),
  );
  field.min = field.step = imperial ? "0.001" : "1";
  field.max = imperial ? "62137.119" : "100000000";
  const prog = document.querySelector("progress")!;
  prog.max = scaleMeters;
  prog.value = Math.min(scaleMeters, m);
  const beam = el("beam");
  beam.style.width = prog.position * 100 + "%";
  beam.hidden = m === 0;
  if (firstBoot && m > 0 && !motion.matches) {
    beam.animate([{ width: "0%" }, { width: beam.style.width }], {
      delay: 300,
      duration: 870,
      fill: "backwards",
      easing: "cubic-bezier(.22,.7,.24,1)",
    });
  }
  if (motion.matches || !m) beam.getAnimations().forEach((a) => a.cancel());

  el("progress").textContent =
    label(m) + " of " + podScaleKm(m) + " " + longUnit();
  prog.setAttribute("aria-valuetext", el("progress").textContent!);
  const next = state.targets.find((t) => t > m);
  el("caption").textContent =
    next && (next !== 1000 || imperial)
      ? "Next milestone · " + milestone(next)
      : "";

  const earned = Object.entries(state.awards);
  el("count").textContent = " · " + earned.length;
  el("entries").replaceChildren(
    ...earned.map(([dist, date]) => row(milestone(Number(dist)), date)),
  );
  if (!earned.length)
    el("entries").textContent = "Your first milestone will appear here.";

  el("pause").textContent = state.paused ? "Resume" : "Pause";
  input("effects").checked = state.effects;
  button("preview").disabled = !state.effects || motion.matches;
  button("preview").textContent = motion.matches
    ? "Reduced motion on"
    : "Preview celebration";
  const editBtn = button("edit-milestones");
  editBtn.textContent = editMode ? "Done" : "Edit";
  editBtn.setAttribute("aria-pressed", String(editMode));
  el("restore").hidden = !editMode;
  el("milestone-form").hidden = !editMode;
  button("restore").disabled = defaults.every((d) =>
    state!.targets.includes(d),
  );
  if (editingTarget !== null && !state.targets.includes(editingTarget)) {
    editingTarget = null;
  }
  const targetsBox = el("targets");
  targetsBox.className = editMode ? "grid" : "pills";
  if (!state.targets.length) {
    const empty = document.createElement("div");
    empty.className = "milestone-empty";
    empty.textContent = editMode
      ? "All milestones removed. Add one above or click Restore defaults."
      : "No milestones active. Click Edit to add milestones.";
    targetsBox.replaceChildren(empty);
  } else if (!editMode) {
    targetsBox.replaceChildren(
      ...state.targets.map((t) => {
        const pill = document.createElement("span");
        pill.className = "milestone-pill";
        pill.textContent = milestone(t);
        return pill;
      }),
    );
  } else {
    targetsBox.replaceChildren(...state.targets.map((t) => targetCard(t)));
  }
}

async function status() {
  if (!state) return;
  const origins = await grants();
  const allowed = covers(origins, site);
  const connection =
    allowed && tabId !== undefined
      ? await chrome.tabs
          .sendMessage(tabId, { op: "status", protocol }, { frameId: 0 })
          .catch(() => null)
      : null;
  liveTab = !!connection?.enabled && !state.paused;
  el("status").textContent = state.paused
    ? "Paused everywhere"
    : !site
      ? "Open a regular web page to track"
      : !allowed
        ? "Choose where to track"
        : connection?.failed
          ? "Tracking error · reload this page"
          : connection?.enabled
            ? "Tracking on this site · Saved locally"
            : "Reload this page to start tracking";
  el("status").classList.toggle("live", liveTab);
  el("site").hidden = !site || allowed;
  el("all").hidden = web.every((p) => origins.includes(p));
  el("revoke").hidden = !origins.length;
  el("access").hidden = allowed && el("prefs").hidden;
  document.body.classList.toggle(
    "onboarding",
    !origins.length && !!el("prefs").hidden,
  );
  el("site").textContent = "This site";
  el("site").title = site;
  if (!rafId) paintInstrument(performance.now());
}

async function update(cmd: Command = { op: "read" }) {
  try {
    const r = await chrome.runtime.sendMessage({ ...cmd, protocol });
    if (!r?.state) throw Error();
    state = r.state;
    draw();
    await status();
  } catch {
    error("Could not load your local trail. Reopen Scroll Meter to try again.");
  }
}

async function allow(origins: string[]) {
  try {
    if (!(await chrome.permissions.request({ origins }))) {
      error("Access was declined. You can enable it later.");
      return;
    }
    error("");
    await sync();
  } catch {
    error("Access unavailable here. Try a regular web page.");
  }
}

async function sync() {
  const result = await chrome.runtime.sendMessage({ op: "register", protocol });
  if (!result?.ok) error("Could not activate page tracking.");
  await status();
}

// Interactive hover on 30-day bars & click-to-recalibrate ignition sweep
canvas.addEventListener("mousemove", (e) => {
  const r = canvas.getBoundingClientRect();
  const mx = e.clientX - r.left;
  const my = e.clientY - r.top;
  let hit = -1;
  for (let i = 0; i < barHits.length; i++) {
    const b = barHits[i];
    if (
      mx >= b.x - 1 &&
      mx <= b.x + b.w + 1.5 &&
      my >= b.top &&
      my <= b.bottom
    ) {
      hit = i;
      break;
    }
  }
  if (hit !== hoverBar) {
    hoverBar = hit;
    if (!rafId) paintInstrument(performance.now());
  }
});
canvas.addEventListener("mouseleave", () => {
  if (hoverBar !== -1) {
    hoverBar = -1;
    if (!rafId) paintInstrument(performance.now());
  }
});
canvas.addEventListener("click", () => {
  if (hoverBar === -1) triggerIgnition();
});

el("site").onclick = () => void allow([site]);
el("all").onclick = () => void allow(web);
el("revoke").onclick = async () => {
  const origins = await grants();
  if (
    origins.length &&
    confirm(
      "Stop tracking and remove access to all sites? Your totals will stay saved.",
    )
  )
    await chrome.permissions.remove({ origins });
  await sync();
};
el("settings").onclick = () => {
  if (!el("prefs").hidden) {
    editMode = false;
    editingTarget = null;
    error("");
  }
  el("prefs").hidden = !el("prefs").hidden;
  el("home").hidden = !el("prefs").hidden;
  el("settings").setAttribute(
    "aria-label",
    el("prefs").hidden ? "Settings" : "Return to trail",
  );
  if (el("prefs").hidden && !rafId) paintInstrument(performance.now());
  draw();
  void status();
};
el("edit-milestones").onclick = () => {
  editMode = !editMode;
  editingTarget = null;
  error("");
  draw();
};
periods.forEach(
  (b, i) =>
    (b.onclick = () => {
      selected = i;
      headline(true);
    }),
);
el("pause").onclick = () => {
  cancel();
  void update({ op: "pause" });
};
el("effects").onchange = () => {
  cancel();
  void update({ op: "effects" });
};
el("preview").onclick = () =>
  bloom(state?.miles ? mile : 100, !!state?.miles, true);
motion.onchange = () => draw();
el("clear").onclick = () => {
  if (
    confirm(
      "Delete all distances, settings and milestones? Tracking will pause. Site access will remain.",
    )
  ) {
    cancel();
    void update({ op: "clear" });
  }
};
document.querySelector("form")!.onsubmit = (e) => {
  e.preventDefault();
  if (!state) return;
  const value = input("target").valueAsNumber;
  const m = state.miles ? mileTarget(value) : value;
  if (state.targets.includes(m) || state.targets.length >= maxTargets)
    return error(
      `Use a unique target. Up to ${maxTargets} milestones allowed.`,
    );
  error("");
  editingTarget = null;
  void update({ op: "add", m });
  input("target").value = "";
};
el("restore").onclick = () => {
  editingTarget = null;
  error("");
  void update({ op: "defaults" });
};
for (const id of ["metric", "imperial"]) {
  button(id).onclick = () => {
    editingTarget = null;
    error("");
    input("target").value = "";
    void update({ op: "units", miles: id === "imperial" });
  };
}
chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.protocol === protocol && msg.op === "changed") void update();
});
function connectDial(id: number) {
  const port = chrome.tabs.connect(id, {
    name: "speed:" + protocol,
    frameId: 0,
  });
  let idle = 0;
  function release() {
    clearTimeout(idle);
    targetPodNorm = 0;
    if (state && !motion.matches) wakeLoop();
  }
  port.onDisconnect.addListener(() => {
    void chrome.runtime.lastError;
    release();
  });
  port.onMessage.addListener(({ rate }) => {
    if (!state || state.paused || motion.matches || !Number.isFinite(rate))
      return;
    if (warmupStart) {
      warmupStart = 0;
      needleVel = 0;
      drumMeters = targetPeriodMeters;
    }
    targetPodNorm = dialFraction(rate, !!state.miles);
    throttleRpm = Math.max(throttleRpm, targetPodNorm);
    clearTimeout(idle);
    idle = window.setTimeout(release, 160);
    wakeLoop();
  });
  window.addEventListener(
    "pagehide",
    () => {
      clearTimeout(idle);
      port.disconnect();
    },
    { once: true },
  );
}
chrome.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
  tabId = tab?.id;
  site = pattern(tab?.url);
  if (site && tabId !== undefined) connectDial(tabId);
  void update();
});

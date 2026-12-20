export const meters = (px: number) => (px * 0.0254) / 96;
export const mile = 1609.344;
// One thousandth of a mile is exactly 1,609,344 micrometers.
export const mileTarget = (mi: number) =>
  (Math.round(mi * 1000) * 1609344) / 1e6;
export function validTarget(m: number) {
  return (
    Number.isFinite(m) &&
    m >= 1 &&
    m <= 1e8 &&
    (Number.isInteger(m) || mileTarget(m / mile) === m)
  );
}
export function distance(m: number, miles: boolean) {
  if (!miles) return label(m);
  if (m < mile / 100) return Math.floor((m / 0.3048) * 10) / 10 + " ft";
  const n = Math.round((m / mile) * 1000);
  const thousandths = mileTarget(n / 1000) > m ? n - 1 : n;
  return (thousandths / 1000).toLocaleString("en-US") + " mi";
}
export function label(m: number) {
  const km = m >= 1000;
  const scale = km ? 100 : m < 10 ? 100 : 1;
  const value = Math.floor((km ? m / 1000 : m) * scale) / scale;
  return value.toLocaleString("en-US") + (km ? " km" : " m");
}

export class Travel {
  private offsets = new WeakMap<object, number>();
  sample(target: object, y: number) {
    const before = this.offsets.get(target);
    if (!Number.isFinite(y) || y < 0) {
      this.offsets.delete(target);
      return 0;
    }
    this.offsets.set(target, y);
    return before === undefined ? 0 : Math.abs(y - before);
  }
}

export function day(date: Date, ago = 0) {
  const d = new Date(date);
  d.setDate(d.getDate() - ago);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((x) => String(x).padStart(2, "0"))
    .join("-");
}
type ByDay = Record<string, number>;
export function period(days: ByDay, n: number, now = new Date()) {
  let total = 0;
  for (let i = 0; i < n; i++) total += days[day(now, i)] ?? 0;
  return total;
}
export const defaults: readonly number[] = [
  100, 1000, 5000, 10000, 25000, 50000, 100000,
];
export function initial() {
  return {
    version: 2,
    miles: false,
    generation: crypto.randomUUID(),
    paused: false,
    effects: true,
    px: 0,
    days: {} as ByDay,
    targets: [...defaults],
    awards: {} as Record<number, string>,
    lastBurst: "",
  };
}
export type State = ReturnType<typeof initial>;
export function upgradeMilestones(s: State) {
  if (s.version !== 1) return;
  s.targets = Array.from(new Set([...defaults, ...s.targets])).sort(
    (a, b) => a - b,
  );
  for (const t of defaults)
    if (t <= meters(s.px)) s.awards[t] ??= "Already passed";
  s.version = 2;
}
export const maxTargets = defaults.length + 20;
export function target(s: State, m: number, remove = false) {
  if (!validTarget(m)) return;
  if (remove) s.targets = s.targets.filter((t) => t !== m);
  else if (!s.targets.includes(m) && s.targets.length < maxTargets) {
    s.targets.push(m);
    s.targets.sort((a, b) => a - b);
    if (meters(s.px) >= m) s.awards[m] ??= "Already passed";
  }
}
export function editTarget(s: State, from: number, to: number) {
  if (!validTarget(from) || !validTarget(to) || from === to) return;
  const idx = s.targets.indexOf(from);
  if (idx === -1 || s.targets.includes(to)) return;
  s.targets[idx] = to;
  s.targets.sort((a, b) => a - b);
  if (meters(s.px) >= to) s.awards[to] ??= "Already passed";
}
export function restoreDefaults(s: State) {
  const custom = s.targets.filter((t) => !defaults.includes(t));
  s.targets = [...defaults, ...custom]
    .slice(0, maxTargets)
    .sort((a, b) => a - b);
  for (const t of defaults)
    if (meters(s.px) >= t) s.awards[t] ??= "Already passed";
}
export function credit(
  s: State,
  px: number,
  now: Date,
  onBurst?: (target: number) => void,
) {
  if (s.paused || !Number.isFinite(px) || px <= 0) return false;
  const today = day(now),
    cutoff = day(now, 89);
  for (const key in s.days) if (key < cutoff) delete s.days[key];
  s.days[today] = (s.days[today] ?? 0) + px;
  const before = meters(s.px);
  s.px += px;
  let crossed = 0;
  for (const t of s.targets)
    if (!s.awards[t] && before < t && meters(s.px) >= t) {
      s.awards[t] = today;
      crossed = Math.max(t, crossed);
    }
  if (!crossed || !s.effects || s.lastBurst === today) return false;
  s.lastBurst = today;
  onBurst?.(crossed);
  return true;
}

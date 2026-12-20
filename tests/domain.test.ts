import { test, expect } from "vitest";
import {
  defaults,
  distance,
  editTarget,
  mileTarget,
  restoreDefaults,
} from "../src/domain";
import { validRequest, protocol } from "../src/protocol";
test("default milestones can be edited, removed and restored without losing awards", () => {
  const s = initial();
  s.px = (120 * 96) / 0.0254;
  s.awards[100] = "2026-12-20";
  expect(validRequest({ op: "edit", protocol, from: 1000, to: 1500 })).toBe(
    true,
  );
  expect(validRequest({ op: "edit", protocol, from: 1000, to: 1000 })).toBe(
    false,
  );
  expect(validRequest({ op: "defaults", protocol })).toBe(true);
  editTarget(s, 100, 80);
  expect(s.targets).toContain(80);
  expect(s.targets).not.toContain(100);
  expect(s.awards[80]).toBe("Already passed");
  expect(s.awards[100]).toBe("2026-12-20");
  target(s, 5000, true);
  expect(s.targets).not.toContain(5000);
  restoreDefaults(s);
  for (const d of defaults) expect(s.targets).toContain(d);
  expect(s.targets).toContain(80);
  expect(s.awards[100]).toBe("2026-12-20");
});
test("custom mile awards wait for the exact displayed boundary", () => {
  const s = initial(),
    m = mileTarget(1);
  expect(m).toBe(1609.344);
  expect(validRequest({ op: "add", protocol, m })).toBe(true);
  target(s, m);
  s.px = 6082559;
  expect(distance(meters(s.px), true)).toBe("0.999 mi");
  expect(credit(s, 1, new Date())).toBe(true);
  expect(s.awards[m]).toBeTruthy();
  expect(distance(meters(s.px), true)).toBe("1 mi");
  expect(distance(1609, true)).toBe("0.999 mi");
  target(s, m, true);
  expect(s.targets).not.toContain(m);
});
import { dialFraction, sampleRate } from "../src/speed";
test("speed scale, saturated jumps and suspended frames", () => {
  expect(sampleRate(160, 80)).toBe(2000);
  expect(sampleRate(160, 500)).toBe(0);
  expect(dialFraction(0, false)).toBe(0);
  expect(dialFraction(1920, false)).toBeCloseTo(0.254);
  expect(dialFraction(2880, true)).toBeCloseTo(0.5);
  expect(dialFraction(1e8, true)).toBe(1);
});
import {
  Travel,
  upgradeMilestones,
  credit,
  day,
  initial,
  label,
  meters,
  period,
  target,
} from "../src/domain";
test("fractional reversals, nested offsets and resets", () => {
  const a = {},
    b = {},
    travel = new Travel();
  expect([0, 4.5, 2, 2, -1, 9, NaN, 2].map((y) => travel.sample(a, y))).toEqual(
    [0, 4.5, 2.5, 0, 0, 0, 0, 0],
  );
  expect(travel.sample(b, 999)).toBe(0);
  expect(travel.sample(a, 3)).toBe(1);
});
test("upgrade preserves history, silently credits old distances and keeps custom targets", () => {
  const s = initial();
  s.version = 1;
  s.targets = [250, 1000, 5000];
  s.px = 96000 * 100;
  s.awards[1000] = "2026-01-01";
  upgradeMilestones(s);
  upgradeMilestones(s);
  expect(s.targets).toEqual([
    100, 250, 1000, 5000, 10000, 25000, 50000, 100000,
  ]);
  expect(s.awards).toEqual({ 100: "Already passed", 1000: "2026-01-01" });
  expect(s.lastBurst).toBe("");
  expect(credit(s, 1, new Date())).toBe(false);
});
test("all seven milestones trigger once on separate days", () => {
  const s = initial();
  const hits: number[] = [];
  for (const [i, m] of s.targets.entries()) {
    const date = new Date(2026, 0, i + 1);
    credit(s, Math.ceil((m * 96) / 0.0254) - s.px, date, (t) => hits.push(t));
    expect(credit(s, 1, date)).toBe(false);
  }
  expect(hits).toEqual([100, 1000, 5000, 10000, 25000, 50000, 100000]);
});
test("scale and boundary", () => {
  expect(meters(96000)).toBeCloseTo(25.4);
  expect(label(999.999)).toBe("999 m");
  const s = initial(),
    d = new Date();
  expect(credit(s, 3779527, d)).toBe(true);
  expect(s.awards[100]).toBe(day(d));
  expect(s.awards[1000]).toBeUndefined();
  d.setDate(d.getDate() + 1);
  expect(credit(s, 1, d)).toBe(true);
  expect(credit(s, 1, d)).toBe(false);
});
test("group, suppress, preserve and rearm next day", () => {
  const s = initial(),
    d = new Date(2026, 2, 8, 23);
  for (const n of [0, 1, 1, 2, 3, 4, 5]) target(s, n);
  expect(s.targets).toEqual([
    1, 2, 3, 4, 5, 100, 1000, 5000, 10000, 25000, 50000, 100000,
  ]);
  expect(credit(s, 8000, d)).toBe(true);
  expect(credit(s, 4000, d)).toBe(false);
  target(s, 2, true);
  target(s, 2);
  d.setHours(25);
  expect(credit(s, 4000, d)).toBe(true);
  expect(s.awards[2]).toBe(day(d, 1));
  expect(period(s.days, 1, d)).toBe(4000);
  expect(period(s.days, 7, d)).toBe(16000);
});
test("batch splits, invalid input, retroactive targets, pause and retention", () => {
  const s = initial(),
    d = new Date(2026, 0, 1);
  for (const n of [NaN, -1, Infinity, ...Array(100).fill(400)]) credit(s, n, d);
  expect(s.px).toBe(40000);
  target(s, 5);
  expect(s.awards[5]).toBe("Already passed");
  s.paused = true;
  credit(s, 20, d);
  s.paused = false;
  credit(s, 10, new Date(2026, 4, 1));
  expect(s.px).toBe(40010);
  expect(Object.keys(s.days)).toHaveLength(1);
});

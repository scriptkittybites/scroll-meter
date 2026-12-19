import { meters } from "./domain";

// The dial spans 0–2 meters/sec or 0–5 feet/sec of estimated page travel.
export function dialFraction(pxPerSecond: number, imperial: boolean) {
  if (!Number.isFinite(pxPerSecond) || pxPerSecond <= 0) return 0;
  return Math.min(1, meters(pxPerSecond) / (imperial ? 5 * 0.3048 : 2));
}

export function sampleRate(px: number, elapsedMs: number) {
  return elapsedMs > 0 && elapsedMs <= 400 ? (px * 1000) / elapsedMs : 0;
}

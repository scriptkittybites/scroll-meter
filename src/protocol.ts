import type { Command } from "./ledger";
import { validTarget } from "./domain";

// Wire compatibility is independent of the IndexedDB schema.
export const protocol = 1;
type Request = Command | { op: "register" };
export function validRequest(value: unknown): value is Request {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  if (r.protocol !== protocol) return false;
  switch (r.op) {
    case "units":
      return typeof r.miles === "boolean";
    case "travel":
      return (
        typeof r.generation === "string" &&
        r.generation.length === 36 &&
        typeof r.stream === "string" &&
        /^[0-9a-f]{36}$/.test(r.stream) &&
        typeof r.seq === "number" &&
        Number.isSafeInteger(r.seq) &&
        r.seq > 0 &&
        typeof r.px === "number" &&
        Number.isFinite(r.px) &&
        r.px > 0 &&
        r.px <= Number.MAX_SAFE_INTEGER
      );
    case "add":
    case "remove":
      return (
        typeof r.m === "number" && validTarget(r.m) && r.m >= 1 && r.m <= 1e8
      );
    case "edit":
      return (
        typeof r.from === "number" &&
        validTarget(r.from) &&
        typeof r.to === "number" &&
        validTarget(r.to) &&
        r.from !== r.to
      );
    case "hello":
    case "register":
    case "read":
    case "pause":
    case "clear":
    case "effects":
    case "defaults":
      return true;
    default:
      return false;
  }
}

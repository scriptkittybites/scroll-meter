import { openDB, type DBSchema } from "idb";
import {
  initial,
  credit,
  target,
  editTarget,
  restoreDefaults,
  upgradeMilestones,
  type State,
} from "./domain";
interface Database extends DBSchema {
  totals: { key: string; value: State };
  receipts: {
    key: string;
    value: { seq: number; expires: number };
    indexes: { expiry: number };
  };
}
const database = openDB<Database>("trail", 1, {
  upgrade(db) {
    db.createObjectStore("totals");
    db.createObjectStore("receipts").createIndex("expiry", "expires");
  },
});
export type Command =
  | { op: "units"; miles: boolean }
  | { op: "read" | "pause" | "clear" | "effects" | "hello" | "defaults" }
  | { op: "add" | "remove"; m: number }
  | { op: "edit"; from: number; to: number }
  | {
      op: "travel";
      generation: string;
      seq: number;
      px: number;
      stream: string;
    };
export async function transact(cmd: Command, documentId = "") {
  const db = await database;
  const tx = db.transaction(["totals", "receipts"], "readwrite");
  // Observe aborts even if a failed request rejects before the final await.
  void tx.done.catch(() => {});
  const totals = tx.objectStore("totals"),
    receipts = tx.objectStore("receipts");
  let state = await totals.get("current");
  if (!state) {
    state = initial();
    await totals.put(state, "current");
  } else if (state.version === 1) {
    upgradeMilestones(state);
    await totals.put(state, "current");
  }
  const now = new Date();
  let burst = false;
  let milestone = 0;
  switch (cmd.op) {
    case "units":
      state.miles = cmd.miles;
      break;
    case "travel": {
      if (
        state.paused ||
        state.generation !== cmd.generation ||
        !Number.isSafeInteger(cmd.seq) ||
        cmd.seq < 1 ||
        !Number.isFinite(cmd.px) ||
        cmd.px <= 0 ||
        typeof cmd.stream !== "string" ||
        cmd.stream.length !== 36
      )
        return { reset: true };
      const key = documentId + "/" + cmd.stream;
      const prev = await receipts.get(key);
      const seq = prev?.seq ?? 0;
      if (cmd.seq <= seq) return { burst: false };
      if (cmd.seq !== seq + 1) return { reset: true };
      burst = credit(state, cmd.px, now, (t) => {
        milestone = t;
      });
      await receipts.put({ seq: cmd.seq, expires: +now + 86400000 }, key);
      if (seq === 0) {
        for (const id of await receipts
          .index("expiry")
          .getAllKeys(IDBKeyRange.upperBound(+now)))
          await receipts.delete(id);
      }
      break;
    }
    case "pause":
      state.paused = !state.paused;
      state.generation = crypto.randomUUID();
      await receipts.clear();
      break;
    case "clear":
      state = initial();
      state.paused = true;
      await receipts.clear();
      break;
    case "effects":
      state.effects = !state.effects;
      break;
    case "add":
    case "remove":
      target(state, cmd.m, cmd.op === "remove");
      break;
    case "edit":
      editTarget(state, cmd.from, cmd.to);
      break;
    case "defaults":
      restoreDefaults(state);
      break;
    case "hello":
      return { generation: state.generation, paused: state.paused };
    case "read":
      return { state };
    default:
      throw Error("Unknown operation");
  }
  await totals.put(state, "current");
  await tx.done;
  return cmd.op === "travel"
    ? burst
      ? { burst, milestone, miles: !!state.miles }
      : { burst }
    : { state };
}

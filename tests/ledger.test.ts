import "fake-indexeddb/auto";
test("only the winning delivery carries the highest new milestone and units", async () => {
  await transact({ op: "units", miles: true });
  for (const m of [50, 100]) await transact({ op: "add", m });
  const batch = await sample();
  expect(await transact(batch, "caption")).toEqual({
    burst: true,
    milestone: 100,
    miles: true,
  });
  expect(await transact(batch, "caption")).toEqual({ burst: false });
});
import { distance, mile } from "../src/domain";
import { beforeEach, test, expect, vi } from "vitest";
import { transact } from "../src/ledger";
beforeEach(async () => {
  await transact({ op: "clear" });
  await transact({ op: "pause" });
});
async function sample() {
  const { state } = await transact({ op: "read" });
  return {
    op: "travel" as const,
    generation: state!.generation,
    seq: 1,
    stream: crypto.randomUUID(),
    px: 2000000,
  };
}
test("miles display preserves measured totals and resets to metric", async () => {
  expect(distance(1609.344, true)).toBe("1 mi");
  expect(distance(mile - 0.001, true)).toBe("0.999 mi");
  expect(distance(0.3048, true)).toBe("1 ft");
  await transact(await sample(), "units");
  const before = (await transact({ op: "read" })).state!;
  expect((await transact({ op: "units", miles: true })).state).toEqual({
    ...before,
    miles: true,
  });
  expect((await transact({ op: "clear" })).state?.miles).toBe(false);
});
test("aborted totals write rolls back receipt and permits one retry", async () => {
  const batch = { ...(await sample()), px: 4000000 };
  const original = IDBObjectStore.prototype.put;
  const mock = vi
    .spyOn(IDBObjectStore.prototype, "put")
    .mockImplementation(function (this: IDBObjectStore, value, key) {
      const result = original.call(this, value, key);
      if (this.name === "totals") this.transaction.abort();
      return result;
    });
  try {
    await expect(transact(batch, "a")).rejects.toBeDefined();
  } finally {
    mock.mockRestore();
  }
  expect((await transact({ op: "read" })).state?.px).toBe(0);
  expect((await transact(batch, "a")).burst).toBe(true);
  expect((await transact(batch, "a")).burst).toBe(false);
});
test("duplicate delivery, sequence gap and concurrent threshold", async () => {
  const batch = await sample();
  const [one, retry, two] = await Promise.all([
    transact(batch, "a"),
    transact(batch, "a"),
    transact(await sample(), "b"),
  ]);
  expect([one.burst, retry.burst, two.burst]).toEqual([true, false, false]);
  expect(Object.keys((await transact({ op: "read" })).state!.awards)).toEqual([
    "100",
    "1000",
  ]);
  expect((await transact({ ...batch, seq: 3 }, "a")).reset).toBe(true);
  expect((await transact({ op: "read" })).state?.px).toBe(4000000);
});
test("pause and clear invalidate old deliveries", async () => {
  const batch = await sample();
  await transact({ op: "pause" });
  await transact({ op: "pause" });
  expect((await transact(batch, "a")).reset).toBe(true);
  const late = await sample();
  await transact({ op: "clear" });
  await transact({ op: "pause" });
  expect((await transact(late, "a")).reset).toBe(true);
  expect((await transact({ op: "read" })).state?.px).toBe(0);
});
test("disabled celebrations do not prevent awards", async () => {
  await transact({ op: "effects" });
  const result = await transact({ ...(await sample()), px: 4000000 }, "x");
  expect(result.burst).toBe(false);
  expect((await transact({ op: "read" })).state?.awards[1000]).toBeTruthy();
});

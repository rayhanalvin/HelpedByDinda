import assert from "node:assert/strict";
import test from "node:test";
import { normalizeRateSessions, resolvePengajarRate } from "./pengajar-rates";

test("ignores non-positive and invalid session rates", () => {
  const normalized = normalizeRateSessions([
    { kelasGroup: "SMA_SMK", mode: "ONLINE", rate: 0 },
    { kelasGroup: "SMP", mode: "OFFLINE", rate: -1000 },
    { kelasGroup: "UTBK", mode: "ONLINE", rate: 125000 },
  ]);

  assert.equal(normalized.length, 1);
  assert.deepEqual(normalized[0], { kelasGroup: "UTBK", mode: "ONLINE", rate: 125000 });
});

test("prioritizes exact grade and mode, then returns a valid fallback", () => {
  const rates = normalizeRateSessions([
    { kelasGroup: "SMA_SMK", mode: "ONLINE", rate: 90000 },
    { kelasGroup: "SMA_SMK", mode: "OFFLINE", rate: 110000 },
  ]);

  assert.equal(resolvePengajarRate(rates, 80000, { kelasGroup: "SMA_SMK", mode: "ONLINE" }), 90000);
  assert.equal(resolvePengajarRate(rates, 80000, { kelasGroup: "SMA_SMK", mode: "OFFLINE" }), 110000);
  assert.equal(resolvePengajarRate([], 0, { kelasGroup: "SMA_SMK", mode: "ONLINE" }), 0);
});

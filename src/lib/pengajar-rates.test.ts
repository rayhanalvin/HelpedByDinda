import assert from "node:assert/strict";
import test from "node:test";
import { calculateSessionHonor, normalizeRateSessions, resolvePengajarRate } from "./pengajar-rates";

test("ignores non-positive and invalid session rates", () => {
  const normalized = normalizeRateSessions([
    { kelasGroup: "SMA_SMK", mode: "ONLINE", rate: 0 },
    { kelasGroup: "SMP", mode: "OFFLINE", rate: -1000 },
    { kelasGroup: "UTBK", mode: "ONLINE", rate: 125000 },
  ]);

  assert.equal(normalized.length, 1);
  assert.deepEqual(normalized[0], { kelasGroup: "UTBK", mode: "ONLINE", rate: 125000 });
});

test("calculates honor by rate per student per session", () => {
  assert.equal(calculateSessionHonor(90000, 8), 720000);
  assert.equal(calculateSessionHonor(90000, 1), 90000);
  assert.equal(calculateSessionHonor(0, 8), 0);
  assert.equal(calculateSessionHonor(90000, 0), 0);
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

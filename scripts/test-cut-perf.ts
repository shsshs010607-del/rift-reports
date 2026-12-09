/**
 * 컷 계산기 성능 점검 — 큰 대회(1024명·15라운드)에서 3,000회 시뮬레이션 시간.
 * 실행: node --experimental-strip-types scripts/test-cut-perf.ts
 */
import { runCutSimulation } from "../src/lib/sim/swiss-cut.ts";

const t0 = Date.now();
const r = runCutSimulation(
  {
    players: 1024,
    rounds: 15,
    cut: 64,
    wins: 8,
    losses: 4,
    draws: 0,
    winRate: 0.55,
    drawRate: 0.02,
    idRate: 0.5,
    iIdLast: false,
    myOmw: null,
  },
  3000,
);
console.log("ms", Date.now() - t0);
console.log("cutProb", r.cutProbability.toFixed(3));
console.log("cutPoints", r.cutPoints);
console.log("outcomes", r.outcomeTable.map((o) => `+${o.remainingPoints} (=${o.finalPoints}): ${(o.inRate * 100).toFixed(1)}%`));
console.log("tiebreak", r.tiebreak);

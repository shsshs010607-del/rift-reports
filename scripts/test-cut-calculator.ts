/**
 * 스위스 컷 계산기 엔진 점검 스크립트.
 * 실행: node --experimental-strip-types scripts/test-cut-calculator.ts
 */
import { runCutSimulation } from "../src/lib/sim/swiss-cut.ts";

const t0 = Date.now();
const r = runCutSimulation(
  {
    players: 538,
    rounds: 11,
    cut: 8,
    wins: 5,
    losses: 2,
    draws: 0,
    winRate: 0.55,
    drawRate: 0.02,
    idRate: 0.5,
    iIdLast: true,
  },
  3000,
);
console.log("ms", Date.now() - t0);
console.log("cutProb", r.cutProbability.toFixed(4), "expPts", r.expectedPoints.toFixed(2));
console.log("cutPoints", r.cutPoints);
console.log("safe", r.safePoints);
console.log("rank", r.myRank);
console.log("outcomes", r.outcomeTable);
console.log("record 9-2", r.recordCounts.find((x) => x.wins === 9));
console.log("record 8-3", r.recordCounts.find((x) => x.wins === 8));
console.log("tiebreak", r.tiebreak, "withDraws", r.withDraws);
console.log(
  "points>=21",
  r.pointsTable.filter((p) => p.points >= 21),
);

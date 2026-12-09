/**
 * 컷 계산기 진단용 — 순위·타이브레이커 분포를 들여다본다.
 * 실행: node --experimental-strip-types scripts/test-cut-diagnose.ts
 */
import { CutSimulation } from "../src/lib/sim/swiss-cut.ts";

const input = {
  players: 64,
  rounds: 6,
  cut: 8,
  wins: 3,
  losses: 1,
  draws: 0,
  winRate: 0.5,
  drawRate: 0,
  idRate: 0,
  iIdLast: false,
};

const sim = new CutSimulation(input, 2000);
sim.step(2000);
const r = sim.result();
console.log("cutPoints", r.cutPoints);
console.log("cutProb", r.cutProbability);
console.log("outcomes", r.outcomeTable);
console.log("records", r.recordCounts);
console.log("tiebreak", r.tiebreak);
console.log("points", r.pointsTable);

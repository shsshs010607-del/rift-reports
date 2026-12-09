/**
 * 컷 계산기 결과 화면 SSR 스모크 테스트 — 시뮬레이션 결과로 실제 렌더가 되는지 확인.
 * 실행: node --experimental-strip-types scripts/test-result-view.tsx (esbuild 번들 후)
 */
import { renderToString } from "react-dom/server";

import { ResultView } from "../src/components/sim/cut-calculator";
import { runCutSimulation, normalizeInput } from "../src/lib/sim/swiss-cut.ts";

const input = normalizeInput({
  players: 538,
  rounds: 11,
  cut: 8,
  wins: 5,
  losses: 2,
  draws: 0,
  winRate: 0.55,
  drawRate: 0.02,
  idRate: 0.5,
  iIdLast: false,
});

const result = runCutSimulation(input, 600);
const c = {
  kicker: "k",
  title: "t",
  lead: "l",
  inputs: "i",
  players: "p",
  playersHint: "",
  rounds: "r",
  roundsHint: "",
  suggested: "s",
  cut: "c",
  cutHint: "",
  cutCustom: "",
  myRecord: "",
  wins: "W",
  losses: "L",
  draws: "D",
  winRate: "",
  drawRate: "",
  idRate: "",
  idRateHint: "",
  iIdLast: "",
  myOmw: "",
  myOmwHint: "",
  myOmwPlaceholder: "",
  run: "",
  running: "",
  simulations: "",
  times: "",
  resultTitle: "",
  cutProbability: "Cut chance",
  cutProbabilityHint: "top {cut}",
  expectedPoints: "Expected",
  expectedRank: "Rank",
  medianRank: "{rank}/{p10}/{p90}",
  cutLine: "Cut line",
  cutLineHint: "{mode}/{p10}/{p90}",
  safeLine: "Safe",
  safeLineHint: "{pts}/{strict}",
  recordHint: "",
  outcomeTitle: "Outcome",
  outcomeLead: "{n}",
  outcomeEmpty: "",
  colResult: "",
  colFinal: "",
  colPoints: "",
  colChance: "",
  colOmw: "",
  recordTitle: "Records",
  recordLead: "",
  colRecord: "",
  colCount: "",
  pointsTitle: "Points",
  pointsLead: "",
  colInRate: "",
  colAvgPlayers: "",
  tieTitle: "Tiebreak",
  tieLead: "",
  tieBubble: "",
  tieIn: "",
  tieOut: "",
  tieLastIn: "",
  tieFirstOut: "",
  tieGap: "",
  tieNoData: "",
  tieExplain: "",
  withDraws: "",
  assumptions: "",
  assumptionsBody: "",
  rerun: "",
  note: "",
  qualVeryLow: "",
  qualLow: "",
  qualMid: "",
  qualHigh: "",
  qualVeryHigh: "",
  people: "",
  roundUnit: "",
  pct: "",
};

const html = renderToString(<ResultView c={c as any} lang="en" input={input} result={result} />);
console.log("rendered bytes", html.length);
for (const needle of ["Cut chance", "Cut line", "Outcome", "Tiebreak", "Records"]) {
  console.log(needle, html.includes(needle) ? "OK" : "MISSING");
}

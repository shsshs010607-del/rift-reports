/**
 * 결과 요약(한 문장) 점검 — 시나리오별로 buildPlan 문장이 계산과 맞는지 확인한다.
 * 실행: esbuild 번들 후 node
 *   node_modules/.bin/esbuild scripts/test-cut-summary.tsx --bundle --platform=node \
 *     --format=cjs --alias:@=./src --outfile=/tmp/tcs.cjs && node /tmp/tcs.cjs
 */
import { buildPlan } from "../src/components/sim/cut-calculator";
import { runCutSimulation, normalizeInput } from "../src/lib/sim/swiss-cut.ts";

const ko = {
  recBadge: "지금 {rec} · {pts}점 · 남은 {left}경기",
  recBadgeDone: "최종 {rec} · {pts}점 · 스위스 종료",
  actReach: "남은 {left}경기에서 {need} 최종 {final}, {pts}점 — 컷 확률 {rate}.",
  actAbove: "지금 {pts}점이면 이미 컷 라인을 넘었습니다.",
  actOut: "남은 {left}경기를 모두 이겨도 최대 {max}점입니다. 이번 컷 승점에는 닿기 어렵습니다.",
  actSafe: "지금 페이스면 컷이 거의 확정입니다.",
  actDone: "스위스가 끝났습니다. 최종 {final}, {pts}점.",
  hintLine: "컷 승점은 보통 {mode}점 (10~90% {p10}~{p90}점)",
  unitWin: "승",
  unitDraw: "무",
} as any;

const en = {
  ...ko,
  recBadge: "Now {rec} · {pts} pts · {left} to play",
  recBadgeDone: "Final {rec} · {pts} pts · Swiss complete",
  actReach: "Go {need} in your last {left} to finish on {pts} pts (final {final}) — {rate} to make the cut.",
  actAbove: "Your {pts} pts already sits above the cut line.",
  actOut: "Even winning out only reaches {max} pts. The cut line is out of reach this time.",
  actSafe: "At this pace the cut is all but locked in.",
  actDone: "Swiss is complete — final {final}, {pts} pts.",
  hintLine: "The cut line is usually {mode} pts (10–90%: {p10}–{p90})",
  unitWin: "W",
  unitDraw: "D",
} as any;

const cases = [
  { name: "매장 32 · 5R · Top 4, 3-0", players: 32, rounds: 5, cut: 4, wins: 3, losses: 0 },
  { name: "리저널 128 · 8R · Top 8, 3-1", players: 128, rounds: 8, cut: 8, wins: 3, losses: 1 },
  { name: "리저널 128 · 8R · Top 8, 1-3", players: 128, rounds: 8, cut: 8, wins: 1, losses: 3 },
  { name: "메이저 512 · 11R · Top 8, 8-1", players: 512, rounds: 11, cut: 8, wins: 8, losses: 1 },
  { name: "메이저 512 · 11R · Top 8, 6-5 (완료)", players: 512, rounds: 11, cut: 8, wins: 6, losses: 5 },
];

let failed = 0;
for (const cs of cases) {
  const input = normalizeInput({
    players: cs.players,
    rounds: cs.rounds,
    cut: cs.cut,
    wins: cs.wins,
    losses: cs.losses,
    draws: 0,
    winRate: 0.5,
    drawRate: 0.02,
    idRate: 0.5,
    iIdLast: true,
  });
  const r = runCutSimulation(input, 1200);
  for (const [lang, c] of [["ko", ko], ["en", en]] as const) {
    const plan = buildPlan(c, lang, input, r);
    const text = `${plan.badge} ${plan.line} ${plan.hint}`;
    const broken = /undefined|NaN|\{[a-z]+\}|\$\{/.test(text);
    if (lang === "ko") {
      console.log(`\n[${cs.name}] cutProb=${(r.cutProbability * 100).toFixed(1)}%`);
      console.log(" badge:", plan.badge);
      console.log(" line :", plan.line);
      console.log(" hint :", plan.hint);
    }
    if (broken) {
      console.log(` ✗ ${lang} 문장에 빈 값:`, text);
      failed++;
    }
  }
}

console.log(failed === 0 ? "\n요약 문장: OK" : `\n요약 문장: ${failed} FAIL`);
process.exit(failed === 0 ? 0 : 1);

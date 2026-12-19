"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Calculator,
  ChevronDown,
  Info,
  Minus,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  Users,
} from "lucide-react";

import { InfoGuide } from "@/components/seo/info-guide";
import { PAGE_GUIDES } from "@/content/guides";
import { CutSimulation, type CutCalcInput, type CutCalcResult } from "@/lib/sim/swiss-cut";
import { useLang } from "@/lib/i18n/use-lang";
import { cn } from "@/lib/utils";

/* ─────────────────────────── 문구 ─────────────────────────── */

const STR = {
  ko: {
    kicker: "스위스 토너먼트 도구",
    title: "스위스 컷 계산기",
    lead:
      "대회 규모를 고르고 내 전적만 넣으면 컷에 들 확률을 바로 계산합니다. 리프트바운드 공식 승점(승 3 · 무 1 · 패 0)과 OMW% 타이브레이커를 반영합니다.",
    inputs: "내 대회 설정",
    autoHint: "입력하면 바로 계산",
    presetTitle: "대회 규모",
    presetHint: "누르면 한 번에 세팅",
    presetStore: "매장",
    presetRegional: "리저널",
    presetMajor: "메이저",
    presetCustom: "직접 설정",
    players: "참가자 수",
    playersHint: "총 참가 인원",
    rounds: "스위스 라운드",
    roundsHint: "총 라운드 수",
    suggested: "추천",
    cut: "컷 인원",
    cutHint: "상위 몇 명까지",
    cutCustom: "직접 입력",
    myRecord: "내 현재 전적",
    wins: "승",
    losses: "패",
    draws: "무",
    advanced: "상세 설정",
    advancedHint: "승률 · 무승부 · ID · OMW%",
    advancedChanged: "조정됨",
    advancedSummary: "승률 {wr} · 무 {dr} · ID {id}",
    advancedReset: "기본값으로",
    winRate: "남은 라운드 매치 승률",
    drawRate: "무승부 확률",
    idRate: "최종 라운드 ID",
    idRateHint: "컷 안쪽 두 선수가 서로 ID 할 확률",
    iIdLast: "나는 최종 라운드에 ID 한다",
    myOmw: "내 OMW% (선택)",
    myOmwHint: "모르면 비워두세요. 같은 승점대 평균으로 추정합니다.",
    myOmwPlaceholder: "예: 64.6",
    run: "다시 계산",
    running: "계산 중",
    simulations: "시뮬레이션",
    times: "회",
    resultTitle: "결과",
    cutProbability: "컷 진출 확률",
    cutProbabilityHint: "입력한 조건에서 상위 {cut}명에 들 확률",
    expectedPoints: "예상 최종 승점",
    expectedRank: "예상 최종 순위",
    medianRank: "중간값 {rank}위 (10~90%: {p10}~{p90}위)",
    recBadge: "지금 {rec} · {pts}점 · 남은 {left}경기",
    recBadgeDone: "최종 {rec} · {pts}점 · 스위스 종료",
    actReach: "남은 {left}경기에서 {need} 최종 {final}, {pts}점. 컷 확률 {rate}.",
    actAbove: "지금 {pts}점이면 이미 컷 라인을 넘었습니다.",
    actOut: "남은 {left}경기를 모두 이겨도 최대 {max}점입니다. 이번 컷 승점에는 닿기 어렵습니다.",
    actSafe: "지금 페이스면 컷이 거의 확정입니다.",
    actDone: "스위스가 끝났습니다. 최종 {final}, {pts}점.",
    hintLine: "컷 승점은 보통 {mode}점 (10~90% {p10}~{p90}점)",
    unitWin: "승",
    unitDraw: "무",
    cutLine: "컷 승점 (버블)",
    cutLineHint: "컷 마지막 자리의 승점. 보통 {mode}점, 10~90% 구간 {p10}~{p90}점",
    safeLine: "사실상 확정 승점",
    safeLineHint: "{pts}점 이상이면 99% 이상 진출 (최대 관측 탈락 {strict}점)",
    recordHint: "무승부 없이 끝났을 때의 전적 기준",
    outcomeTitle: "남은 경기 승점별 컷 확률",
    outcomeLead: "남은 {n}경기에서 몇 점을 더 따면 컷에 드는지 보여줍니다.",
    outcomeEmpty: "남은 라운드가 없습니다. 이미 모든 라운드를 치렀습니다.",
    outcomeNeed: "기준선",
    colResult: "남은 성적",
    colRemPoints: "남은 승점",
    colFinalPoints: "최종 승점",
    colFinal: "최종 전적",
    colPoints: "승점",
    colChance: "컷 확률",
    colOmw: "평균 OMW",
    detailsTitle: "상세 분석",
    detailsHint: "전적별 예상 인원 · 승점별 진출 확률 · OMW% 타이브레이커",
    recordTitle: "전적별 예상 인원",
    recordLead: "각 전적에 몇 명이 몰리는지 (무승부 없는 전적 기준, 중간값과 10~90% 범위).",
    colRecord: "전적",
    colCount: "평균 인원 (범위)",
    pointsTitle: "승점별 진출 확률",
    pointsLead: "내가 이 승점으로 끝났을 때 컷에 들 확률과, 그 승점에 몰리는 평균 인원.",
    colInRate: "진출 확률",
    colAvgPlayers: "평균 인원",
    tieTitle: "OMW% 타이브레이커",
    tieLead:
      "승점이 같으면 OMW%(상대 평균 매치 승률) → GW%(게임 승률) → OGW% 순으로 순위를 가립니다. 계산기는 내 OMW 를 입력값 또는 같은 승점대 평균으로 추정합니다.",
    tieBubble: "컷 승점에 동점으로 걸린 시뮬레이션",
    tieIn: "그중 진출",
    tieOut: "그중 탈락",
    tieLastIn: "컷 마지막 진출자 평균 OMW",
    tieFirstOut: "첫 탈락자 평균 OMW",
    tieGap: "OMW 격차",
    tieNoData: "동점 버블 사례가 없어 OMW 영향이 거의 없습니다.",
    tieExplain:
      "같은 승점에서 OMW 가 높으면 유리합니다. 초반에 강한 상대를 만나 이기거나, 상위권과 붙어 접전을 하면 OMW 가 올라갑니다. 반대로 약한 상대만 만나면 같은 승점에서 밀릴 수 있습니다.",
    withDraws: "무승부가 낀 경우 컷 확률",
    assumptions: "계산 가정",
    assumptionsBody:
      "· 필드의 지난 라운드는 승률 50%로, 남은 라운드는 점수대별 스위스 페어링으로 돌립니다.\n· 최종 라운드에서 양쪽 모두 컷 승점 이상이면 ID 비율만큼 무승부로 처리합니다.\n· 순위는 승점 → OMW% → GW%(2-0/2-1 근사) 순이며, 드롭·부전승·덱 체크는 넣지 않습니다.\n· 결과는 무작위 시뮬레이션이라 ±1%p 안팎으로 흔들릴 수 있습니다.",
    rerun: "다시 계산",
    note: "상대 전적을 알면 상세 설정에서 ‘내 OMW%’를 넣어 정확도를 높이세요.",
    qualVeryLow: "매우 낮음",
    qualLow: "낮음",
    qualMid: "가능성 있음",
    qualHigh: "높음",
    qualVeryHigh: "매우 높음",
    people: "명",
    roundUnit: "R",
    pct: "%",
  },
  en: {
    kicker: "Swiss tournament tool",
    title: "Swiss Cut Calculator",
    lead:
      "Pick your event size and enter your record to see your chance of making the cut. Uses Riftbound scoring (win 3 · draw 1 · loss 0) and OMW% tiebreakers.",
    inputs: "Your event",
    autoHint: "Recalculates as you go",
    presetTitle: "Event size",
    presetHint: "One tap to set up",
    presetStore: "Store",
    presetRegional: "Regional",
    presetMajor: "Major",
    presetCustom: "Custom",
    players: "Players",
    playersHint: "Total entrants",
    rounds: "Swiss rounds",
    roundsHint: "Total rounds",
    suggested: "Suggest",
    cut: "Cut size",
    cutHint: "How many advance",
    cutCustom: "Custom",
    myRecord: "My record",
    wins: "W",
    losses: "L",
    draws: "D",
    advanced: "Advanced",
    advancedHint: "Win rate · draws · ID · OMW%",
    advancedChanged: "adjusted",
    advancedSummary: "WR {wr} · draw {dr} · ID {id}",
    advancedReset: "Reset",
    winRate: "My win rate in remaining rounds",
    drawRate: "Draw rate",
    idRate: "Final-round ID",
    idRateHint: "Chance two players inside the cut intentionally draw",
    iIdLast: "I take an ID in the final round",
    myOmw: "My OMW% (optional)",
    myOmwHint: "Leave blank if you do not know it. It is estimated from players on the same score.",
    myOmwPlaceholder: "e.g. 64.6",
    run: "Run again",
    running: "Calculating",
    simulations: "Simulations",
    times: "",
    resultTitle: "Result",
    cutProbability: "Chance to make the cut",
    cutProbabilityHint: "Chance of finishing top {cut} under these inputs",
    expectedPoints: "Expected final points",
    expectedRank: "Expected final rank",
    medianRank: "Median {rank} (10–90%: {p10}–{p90})",
    recBadge: "Now {rec} · {pts} pts · {left} to play",
    recBadgeDone: "Final {rec} · {pts} pts · Swiss complete",
    actReach: "Go {need} in your last {left} to finish on {pts} pts (final {final}). Cut chance {rate}.",
    actAbove: "Your {pts} pts already sits above the cut line.",
    actOut: "Even winning out only reaches {max} pts. The cut line is out of reach this time.",
    actSafe: "At this pace the cut is all but locked in.",
    actDone: "Swiss is complete. Final {final}, {pts} pts.",
    hintLine: "The cut line is usually {mode} pts (10–90%: {p10}–{p90})",
    unitWin: "W",
    unitDraw: "D",
    cutLine: "Cut line (bubble)",
    cutLineHint: "Points of the last advancing spot. Usually {mode}, 10-90% range {p10}-{p90}",
    safeLine: "Effectively safe points",
    safeLineHint: "{pts}+ points made the cut 99%+ of the time (highest missed: {strict})",
    recordHint: "Records without draws",
    outcomeTitle: "Cut chance by points gained",
    outcomeLead: "How many more points in your last {n} rounds gets you in.",
    outcomeEmpty: "No rounds remaining. The Swiss stage is already complete.",
    outcomeNeed: "Target",
    colResult: "Remaining",
    colRemPoints: "More pts",
    colFinalPoints: "Final pts",
    colFinal: "Final record",
    colPoints: "Points",
    colChance: "Cut chance",
    colOmw: "Avg OMW",
    detailsTitle: "Detailed breakdown",
    detailsHint: "Players per record · cut chance by points · OMW% tiebreaker",
    recordTitle: "How many finish at each record",
    recordLead: "Expected number of players at each record (no draws; median and 10–90% range).",
    colRecord: "Record",
    colCount: "Avg players (range)",
    pointsTitle: "Cut chance by final points",
    pointsLead: "Your chance to make the cut if you finish on each point total, and how many players land there.",
    colInRate: "In %",
    colAvgPlayers: "Avg players",
    tieTitle: "OMW% tiebreaker",
    tieLead:
      "Tied on points, standings go OMW% (opponents' average match win rate) → GW% (game win rate) → OGW%. The calculator estimates your OMW from your input or from players on the same score.",
    tieBubble: "Simulations where you tied at the cut line",
    tieIn: "Made it",
    tieOut: "Missed",
    tieLastIn: "Avg OMW of last player in",
    tieFirstOut: "Avg OMW of first player out",
    tieGap: "OMW gap",
    tieNoData: "No tied-bubble cases, so the tiebreaker rarely matters here.",
    tieExplain:
      "On equal points, a higher OMW wins. Beating strong opponents early or playing close matches against the top raises it; a soft schedule can leave you behind on the same score.",
    withDraws: "Cut chance when a draw occurs",
    assumptions: "Assumptions",
    assumptionsBody:
      "· Past rounds for the field are simulated at 50%, remaining rounds with score-group Swiss pairing.\n· In the final round, two players at or above the cut line draw with the ID rate.\n· Standings use points → OMW% → GW% (2-0/2-1 approximation); drops, byes and deck checks are ignored.\n· Results are random simulations and can wobble by about ±1%p.",
    rerun: "Run again",
    note: "If you know your opponents' records, add your OMW% in the advanced settings to sharpen the estimate.",
    qualVeryLow: "Very low",
    qualLow: "Low",
    qualMid: "Plausible",
    qualHigh: "High",
    qualVeryHigh: "Very high",
    people: "",
    roundUnit: "R",
    pct: "%",
  },
} as const;

type Copy = { readonly [K in keyof typeof STR.ko]: string };

/** 대회 규모 프리셋 — 한 번 누르면 참가자·라운드·컷이 함께 세팅된다. */
const EVENT_PRESETS = [
  { id: "store", players: 32, rounds: 5, cut: 4 },
  { id: "regional", players: 128, rounds: 8, cut: 8 },
  { id: "major", players: 512, rounds: 11, cut: 8 },
] as const;

const CUT_PRESETS = [4, 8, 16, 32];

function fmt(n: number, digits = 0): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits });
}

function pct(n: number, digits = 1): string {
  return `${(n * 100).toFixed(digits)}%`;
}

function suggestRounds(players: number): number {
  const base = Math.ceil(Math.log2(Math.max(2, players)));
  return Math.max(4, Math.min(15, players > 64 ? base + 1 : base));
}

function simulateCount(players: number): number {
  if (players <= 64) return 5000;
  if (players <= 256) return 4000;
  return 3000;
}

/** 문구 템플릿의 {key} 를 값으로 바꾼다. */
function fill(tpl: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce((acc, [k, v]) => acc.split(`{${k}}`).join(v), tpl);
}

function recLabel(w: number, l: number, d: number): string {
  return d > 0 ? `${w}-${l}-${d}` : `${w}-${l}`;
}

/**
 * 승점 → 같은 승점이 나오는 대표 전적. 예) 11라운드 27점 = 9-2, 25점 = 8-2-1.
 * (승 3 · 무 1 · 패 0, 총 라운드 수 고정)
 */
function pointsRecord(points: number, rounds: number): { w: number; l: number; d: number } {
  const w = Math.min(rounds, Math.floor(points / 3));
  const d = Math.max(0, Math.min(rounds - w, points - w * 3));
  const l = Math.max(0, rounds - w - d);
  return { w, l, d };
}

function quality(p: number, c: Copy): string {
  if (p < 0.05) return c.qualVeryLow;
  if (p < 0.15) return c.qualLow;
  if (p < 0.35) return c.qualMid;
  if (p < 0.6) return c.qualHigh;
  return c.qualVeryHigh;
}

const DEFAULTS: CutCalcInput = {
  players: 128,
  rounds: 8,
  cut: 8,
  wins: 3,
  losses: 1,
  draws: 0,
  winRate: 0.5,
  drawRate: 0.02,
  idRate: 0.5,
  iIdLast: true,
  myOmw: null,
};

/* ─────────────────────────── 컴포넌트 ─────────────────────────── */

export function CutCalculator() {
  const lang = useLang();
  const c: Copy = STR[lang];

  const [input, setInput] = useState<CutCalcInput>(DEFAULTS);
  const [result, setResult] = useState<CutCalcResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [omwText, setOmwText] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const runSeq = useRef(0);
  const startedAt = useRef(0);

  // URL 파라미터로 상태 복원 — 공유 링크용
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const num = (key: string, fallback: number) => {
      const v = Number(q.get(key));
      return Number.isFinite(v) && q.has(key) ? v : fallback;
    };
    if (!q.toString()) return;
    const next: CutCalcInput = {
      players: num("p", DEFAULTS.players),
      rounds: num("r", DEFAULTS.rounds),
      cut: num("c", DEFAULTS.cut),
      wins: num("w", DEFAULTS.wins),
      losses: num("l", DEFAULTS.losses),
      draws: num("d", DEFAULTS.draws),
      winRate: num("wr", DEFAULTS.winRate * 100) / 100,
      drawRate: num("dr", DEFAULTS.drawRate * 100) / 100,
      idRate: num("id", DEFAULTS.idRate * 100) / 100,
      iIdLast: q.get("iid") === "1",
      myOmw: q.has("omw") ? num("omw", 0) / 100 : null,
    };
    setInput(next);
    if (next.myOmw != null) setOmwText((next.myOmw * 100).toFixed(1));
  }, []);

  const patch = useCallback((p: Partial<CutCalcInput>) => {
    setInput((prev) => {
      const next = { ...prev, ...p };
      // 참가자 수를 바꾸면 라운드 추천값도 따라간다(사용자가 직접 만진 뒤에는 유지).
      if (p.players !== undefined && prev.rounds === suggestRounds(prev.players)) {
        next.rounds = suggestRounds(p.players);
      }
      // 현재 전적이 라운드 수를 넘지 않게
      const played = next.wins + next.losses + next.draws;
      if (played > next.rounds) {
        next.wins = Math.min(next.wins, next.rounds);
        next.losses = Math.min(next.losses, next.rounds - next.wins);
        next.draws = Math.min(next.draws, next.rounds - next.wins - next.losses);
      }
      next.cut = Math.max(1, Math.min(next.cut, next.players));
      return next;
    });
  }, []);

  // 계산 실행 — 25ms 단위로 잘라 UI 가 멈추지 않게 한다.
  const run = useCallback(async () => {
    const seq = ++runSeq.current;
    setRunning(true);
    setProgress(0);
    const total = simulateCount(input.players);
    const sim = new CutSimulation(input, total);
    startedAt.current = performance.now();
    while (sim.completed < total) {
      if (runSeq.current !== seq) return;
      const sliceStart = performance.now();
      while (sim.completed < total && performance.now() - sliceStart < 25) {
        sim.step(Math.min(40, total - sim.completed));
      }
      setProgress(sim.completed / total);
      await new Promise((r) => setTimeout(r, 0));
    }
    if (runSeq.current !== seq) return;
    setResult(sim.result());
    setRunning(false);
  }, [input]);

  // 입력이 멈추면 자동 계산(400ms 디바운스).
  useEffect(() => {
    const timer = setTimeout(() => void run(), result ? 500 : 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  // URL 공유 링크 갱신
  useEffect(() => {
    if (!result) return;
    const q = new URLSearchParams({
      p: String(input.players),
      r: String(input.rounds),
      c: String(input.cut),
      w: String(input.wins),
      l: String(input.losses),
      d: String(input.draws),
      wr: String(Math.round(input.winRate * 100)),
      dr: String(Math.round(input.drawRate * 100)),
      id: String(Math.round(input.idRate * 100)),
      iid: input.iIdLast ? "1" : "0",
    });
    if (input.myOmw != null) q.set("omw", input.myOmw * 100 > 100 ? "100" : (input.myOmw * 100).toFixed(1));
    const url = `${window.location.pathname}?${q.toString()}`;
    window.history.replaceState(null, "", url);
  }, [result, input]);

  const played = input.wins + input.losses + input.draws;
  const remaining = Math.max(0, input.rounds - played);
  const points = input.wins * 3 + input.draws;

  const activePreset = EVENT_PRESETS.find(
    (p) => p.players === input.players && p.rounds === input.rounds && p.cut === input.cut,
  )?.id;

  const advancedDirty =
    Math.abs(input.winRate - DEFAULTS.winRate) > 0.001 ||
    Math.abs(input.drawRate - (DEFAULTS.drawRate ?? 0)) > 0.001 ||
    Math.abs(input.idRate - DEFAULTS.idRate) > 0.001 ||
    input.iIdLast !== DEFAULTS.iIdLast ||
    input.myOmw != null;

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-[11px] font-semibold text-on-surface-variant">{c.kicker}</p>
        <h1 className="mt-1 font-display text-headline-md text-ink">{c.title}</h1>
        <p className="mt-1.5 max-w-3xl text-body-md leading-relaxed text-ink-soft">{c.lead}</p>
      </header>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:items-start">
        {/* ── 입력 ── */}
        <section className="surface flex flex-col gap-4 p-4 sm:p-5 xl:sticky xl:top-[76px] xl:max-h-[calc(100vh-92px)] xl:overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-1.5 text-title-md font-bold text-ink">
              <Calculator className="h-4 w-4 text-primary" />
              {c.inputs}
            </h2>
            <span className="text-[11px] font-medium text-ink-soft/80">{c.autoHint}</span>
          </div>

          {/* 대회 규모 프리셋 */}
          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
              <span className="text-label-md font-bold text-ink">{c.presetTitle}</span>
              <span className="text-[11px] text-ink-soft/80">{c.presetHint}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {EVENT_PRESETS.map((p) => {
                const label =
                  p.id === "store" ? c.presetStore : p.id === "regional" ? c.presetRegional : c.presetMajor;
                const on = activePreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => patch({ players: p.players, rounds: p.rounds, cut: p.cut })}
                    aria-pressed={on}
                    className={cn(
                      "rounded-xl border px-1 py-2 text-center transition",
                      on
                        ? "border-primary bg-primary/10 text-primary-strong"
                        : "border-line bg-card text-ink hover:border-primary/40 hover:bg-subcanvas/60",
                    )}
                  >
                    <span className="block text-body-sm font-bold leading-tight">{label}</span>
                    <span className="mt-0.5 block text-[10px] leading-tight text-ink-soft">
                      {lang === "ko"
                        ? `${p.players}명 · ${p.rounds}R · Top ${p.cut}`
                        : `${p.players} · ${p.rounds}R · Top ${p.cut}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <Field label={c.players} hint={c.playersHint}>
            <div className="flex items-center gap-2">
              <StepButton
                label={`${c.players} -1`}
                onClick={() => patch({ players: Math.max(2, input.players - 1) })}
              />
              <input
                type="number"
                min={2}
                max={4096}
                value={input.players}
                onChange={(e) => patch({ players: Number(e.target.value) || 2 })}
                className="w-full rounded-lg border border-line bg-surface-container-lowest px-3 py-2 text-center text-body-md font-bold text-ink outline-none focus:border-primary"
              />
              <StepButton
                label={`${c.players} +1`}
                onClick={() => patch({ players: Math.min(4096, input.players + 1) })}
              />
            </div>
          </Field>

          <Field label={c.rounds} hint={c.roundsHint}>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={1}
                max={20}
                value={input.rounds}
                onChange={(e) => patch({ rounds: Number(e.target.value) })}
                className="h-1.5 min-w-0 flex-1 accent-[var(--primary,#6366f1)]"
              />
              <input
                type="number"
                min={1}
                max={20}
                value={input.rounds}
                onChange={(e) => patch({ rounds: Number(e.target.value) || 1 })}
                className="w-14 min-w-0 shrink-0 rounded-lg border border-line bg-surface-container-lowest px-2 py-2 text-center text-body-md font-bold text-ink outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() => patch({ rounds: suggestRounds(input.players) })}
                className="shrink-0 rounded-lg border border-line px-2 py-2 text-label-sm font-bold text-ink-soft hover:border-primary/40 hover:text-ink"
              >
                {c.suggested}
              </button>
            </div>
          </Field>

          <Field label={c.cut} hint={c.cutHint}>
            <div className="flex flex-wrap items-center gap-1">
              {CUT_PRESETS.map((n) => (
                <Chip key={n} active={input.cut === n} onClick={() => patch({ cut: n })}>
                  Top {n}
                </Chip>
              ))}
              <input
                type="number"
                min={1}
                max={input.players}
                value={input.cut}
                onChange={(e) => patch({ cut: Number(e.target.value) || 1 })}
                aria-label={c.cutCustom}
                className="ml-auto w-16 min-w-0 rounded-lg border border-line bg-surface-container-lowest px-2 py-1.5 text-center text-body-sm font-bold text-ink outline-none focus:border-primary"
              />
            </div>
          </Field>

          <div className="border-t border-line/60 pt-3">
            <div className="mb-1 flex items-baseline justify-between gap-2">
              <span className="text-label-md font-bold text-ink">{c.myRecord}</span>
              <span className="text-[11px] font-bold text-primary-strong">
                {lang === "ko"
                  ? `${recLabel(input.wins, input.losses, input.draws)} · ${points}점 · 남은 ${remaining}라운드`
                  : `${recLabel(input.wins, input.losses, input.draws)} · ${points} pts · ${remaining} left`}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Stepper
                label={c.wins}
                value={input.wins}
                max={input.rounds - input.losses - input.draws}
                onChange={(v) => patch({ wins: v })}
              />
              <Stepper
                label={c.losses}
                value={input.losses}
                max={input.rounds - input.wins - input.draws}
                onChange={(v) => patch({ losses: v })}
              />
              <Stepper
                label={c.draws}
                value={input.draws}
                max={input.rounds - input.wins - input.losses}
                onChange={(v) => patch({ draws: v })}
              />
            </div>
          </div>

          {/* 상세 설정 — 기본은 접어둔다 */}
          <button
            type="button"
            onClick={() => setAdvanced((v) => !v)}
            aria-expanded={advanced}
            className={cn(
              "flex items-center justify-between gap-2 rounded-xl border border-dashed px-3 py-2.5 text-left transition",
              advanced
                ? "border-primary/50 bg-primary/[0.04] text-ink"
                : "border-line text-ink-soft hover:border-primary/40 hover:text-ink",
            )}
          >
            <span className="flex items-center gap-1.5 text-body-sm font-bold">
              <SlidersHorizontal className="h-4 w-4" />
              {c.advanced}
            </span>
            <span className="flex items-center gap-1.5">
              {advancedDirty ? (
                <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary-strong">
                  {c.advancedChanged}
                </span>
              ) : (
                <span className="text-[10px] text-ink-soft/80">
                  {fill(c.advancedSummary, {
                    wr: pct(input.winRate, 0),
                    dr: pct(input.drawRate, 0),
                    id: pct(input.idRate, 0),
                  })}
                </span>
              )}
              <ChevronDown className={cn("h-4 w-4 transition", advanced && "rotate-180")} />
            </span>
          </button>

          {advanced && (
            <div className="flex flex-col gap-3 rounded-xl bg-subcanvas/50 p-3">
              <Field label={`${c.winRate} · ${pct(input.winRate, 0)}`}>
                <input
                  type="range"
                  min={30}
                  max={80}
                  value={Math.round(input.winRate * 100)}
                  onChange={(e) => patch({ winRate: Number(e.target.value) / 100 })}
                  className="h-1.5 w-full accent-[var(--primary,#6366f1)]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-ink-soft">
                  {[40, 50, 55, 60, 65, 70].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => patch({ winRate: v / 100 })}
                      className={cn(
                        "rounded px-1 py-0.5 font-bold",
                        Math.round(input.winRate * 100) === v
                          ? "text-primary-strong"
                          : "text-ink-soft/70 hover:text-ink",
                      )}
                    >
                      {v}%
                    </button>
                  ))}
                </div>
              </Field>

              <div className="grid grid-cols-2 gap-2">
                <Field label={`${c.drawRate} · ${pct(input.drawRate, 0)}`}>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={Math.round(input.drawRate * 100)}
                    onChange={(e) => patch({ drawRate: Number(e.target.value) / 100 })}
                    className="h-1.5 w-full accent-[var(--primary,#6366f1)]"
                  />
                </Field>
                <Field label={`${c.idRate} · ${pct(input.idRate, 0)}`}>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(input.idRate * 100)}
                    onChange={(e) => patch({ idRate: Number(e.target.value) / 100 })}
                    className="h-1.5 w-full accent-[var(--primary,#6366f1)]"
                  />
                </Field>
              </div>
              <p className="-mt-1 text-[11px] leading-relaxed text-ink-soft/80">{c.idRateHint}</p>

              <label className="flex items-center gap-2 text-body-sm text-ink">
                <input
                  type="checkbox"
                  checked={input.iIdLast}
                  onChange={(e) => patch({ iIdLast: e.target.checked })}
                  className="h-4 w-4 accent-[var(--primary,#6366f1)]"
                />
                {c.iIdLast}
              </label>

              <Field label={c.myOmw} hint={c.myOmwHint}>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.1}
                    value={omwText}
                    placeholder={c.myOmwPlaceholder}
                    onChange={(e) => {
                      setOmwText(e.target.value);
                      const v = Number(e.target.value);
                      patch({
                        myOmw: e.target.value.trim() === "" || !Number.isFinite(v) ? null : v / 100,
                      });
                    }}
                    className="w-24 rounded-lg border border-line bg-surface-container-lowest px-3 py-2 text-body-md font-bold text-ink outline-none focus:border-primary"
                  />
                  <span className="text-body-sm text-ink-soft">%</span>
                  <button
                    type="button"
                    onClick={() => setInput((prev) => ({
                      ...prev,
                      winRate: DEFAULTS.winRate,
                      drawRate: DEFAULTS.drawRate ?? 0.02,
                      idRate: DEFAULTS.idRate,
                      iIdLast: DEFAULTS.iIdLast,
                      myOmw: null,
                    }))}
                    className="ml-auto text-[11px] font-bold text-ink-soft underline-offset-2 hover:text-ink hover:underline"
                  >
                    {c.advancedReset}
                  </button>
                </div>
              </Field>
            </div>
          )}

          <button
            type="button"
            onClick={() => void run()}
            disabled={running}
            className="btn-primary mt-1 justify-center disabled:opacity-60"
          >
            {running ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {running ? `${c.running} ${Math.round(progress * 100)}%` : c.run}
          </button>

          <p className="text-[11px] leading-relaxed text-ink-soft/80">
            {c.simulations} {fmt(simulateCount(input.players))}
            {lang === "ko" ? "회" : ""} · {c.note}
          </p>
        </section>

        {/* ── 결과 ── */}
        <section className="flex flex-col gap-5">
          {!result ? (
            <div className="surface grid place-items-center px-6 py-24 text-center">
              <RefreshCw className="mb-3 h-6 w-6 animate-spin text-primary/60" />
              <p className="text-body-md text-ink-soft">
                {c.running ? `${c.running}… ${Math.round(progress * 100)}%` : c.resultTitle}
              </p>
            </div>
          ) : (
            <ResultView c={c} lang={lang} input={input} result={result} />
          )}
        </section>
      </div>

      <InfoGuide doc={PAGE_GUIDES.cutCalculator[lang]} id="cut-calculator-guide" />
    </div>
  );
}

/* ─────────────────────────── 결과 뷰 ─────────────────────────── */

/** 결과를 한 문장으로 — 일반인이 1초 만에 읽는 요약. */
export function buildPlan(c: Copy, lang: "ko" | "en", input: CutCalcInput, result: CutCalcResult) {
  const points = input.wins * 3 + input.draws;
  const rec = recLabel(input.wins, input.losses, input.draws);
  const left = result.remainingRounds;
  const mode = result.cutPoints.mode;

  const badge =
    left === 0
      ? fill(c.recBadgeDone, { rec, pts: String(points) })
      : fill(c.recBadge, { rec, pts: String(points), left: String(left) });

  let line: string;
  if (left === 0) {
    line = fill(c.actDone, { final: rec, pts: String(points) });
  } else if (result.cutProbability >= 0.85) {
    line = c.actSafe;
  } else {
    // 컷 확률 50% 이상이 되는 가장 낮은 최종 승점 = 목표 승점
    const ok = result.pointsTable.filter((r) => r.count >= 5 && r.inRate >= 0.5);
    const target = ok.length ? ok.reduce((a, b) => (a.points <= b.points ? a : b)) : null;
    const deficit = target ? target.points - points : Infinity;
    if (!target || deficit > left * 3) {
      line = fill(c.actOut, { left: String(left), max: String(points + left * 3) });
    } else if (deficit <= 0) {
      line = fill(c.actAbove, { pts: String(points) });
    } else {
      // 남은 경기에서 필요한 최소 승수 — 모자라는 승점은 무승부로 채운다.
      const needW = Math.max(0, Math.ceil((deficit - left) / 2));
      const needD = Math.max(0, deficit - needW * 3);
      if (needW + needD > left) {
        line = fill(c.actOut, { left: String(left), max: String(points + left * 3) });
      } else {
        const needCore = needD > 0 ? `${needW}${c.unitWin} ${needD}${c.unitDraw}` : `${needW}${c.unitWin}`;
        const need = lang === "ko" ? `${needCore}${needD > 0 ? "면" : "이면"}` : needCore;
        const finalW = input.wins + needW;
        const finalD = input.draws + needD;
        const finalL = Math.max(0, input.rounds - finalW - finalD);
        line = fill(c.actReach, {
          left: String(left),
          need,
          final: recLabel(finalW, finalL, finalD),
          pts: String(target.points),
          rate: pct(target.inRate, 0),
        });
      }
    }
  }

  const hint =
    left === 0
      ? ""
      : fill(c.hintLine, {
          pts: String(points),
          mode: String(mode),
          p10: String(result.cutPoints.p10),
          p90: String(result.cutPoints.p90),
        });

  return { badge, line, hint };
}

export function ResultView({
  c,
  lang,
  input,
  result,
}: {
  c: Copy;
  lang: "ko" | "en";
  input: CutCalcInput;
  result: CutCalcResult;
}) {
  const p = result.cutProbability;
  const plan = buildPlan(c, lang, input, result);
  const tone =
    p >= 0.6
      ? "bg-emerald-50 border-emerald-200"
      : p >= 0.35
        ? "bg-primary-fixed/70 border-primary/25"
        : p >= 0.15
          ? "bg-amber-50 border-amber-200"
          : "bg-surface-container-low border-outline-variant";

  const records = result.recordCounts.filter((r) => r.points >= Math.max(0, result.cutPoints.p10 - 6));
  const draws = result.withDraws;
  const needRow = result.outcomeTable.find((r) => r.inRate >= 0.5);

  return (
    <>
      {/* 1초 요약 */}
      <div className={cn("rounded-lg border p-5 sm:p-6", tone)}>
        <p className="inline-flex items-center rounded-[3px] border border-outline-variant/70 bg-surface-container-lowest/70 px-2 py-0.5 text-[11px] font-bold text-on-surface-variant">
          {plan.badge}
        </p>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <p className="text-[12px] font-semibold text-on-surface-variant">{c.cutProbability}</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-[46px] font-black leading-none text-ink">{pct(p)}</span>
              <span className="rounded-[3px] bg-surface-container-lowest px-2 py-0.5 text-[11px] font-bold text-on-surface-variant ring-1 ring-outline-variant">
                {quality(p, c)}
              </span>
            </div>
            <p className="mt-1 text-label-sm text-ink-soft">
              {fill(c.cutProbabilityHint, { cut: String(result.cut) })}
            </p>
          </div>
          <div className="text-right">
            <p className="text-label-sm text-ink-soft">{c.expectedPoints}</p>
            <p className="font-display text-title-lg font-bold text-ink">{fmt(result.expectedPoints, 1)}</p>
            <p className="mt-1 text-label-sm text-ink-soft">
              {fill(c.medianRank, {
                rank: String(Math.round(result.myRank.median)),
                p10: String(Math.round(result.myRank.p10)),
                p90: String(Math.round(result.myRank.p90)),
              })}
            </p>
          </div>
        </div>

        <p className="mt-4 rounded-md bg-surface-container-lowest/80 px-3.5 py-3 text-[13px] font-semibold leading-relaxed text-on-surface ring-1 ring-outline-variant/70">
          {plan.line}
        </p>
        {plan.hint && <p className="mt-1.5 text-body-sm text-ink-soft">{plan.hint}</p>}

        <div className="mt-4 h-1.5 overflow-hidden rounded-[2px] bg-surface-container-lowest/80 ring-1 ring-outline-variant/60">
          <div
            className="h-full rounded-[2px] bg-primary"
            style={{ width: `${Math.max(1, Math.min(100, p * 100))}%` }}
          />
        </div>
      </div>

      {/* 핵심 숫자 */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat
          icon={<TrendingUp className="h-4 w-4" />}
          label={c.cutLine}
          value={`${fmt(result.cutPoints.median)}${lang === "ko" ? "점" : " pts"}`}
          hint={fill(c.cutLineHint, {
            mode: String(result.cutPoints.mode),
            p10: String(result.cutPoints.p10),
            p90: String(result.cutPoints.p90),
          })}
        />
        <Stat
          icon={<ShieldCheck className="h-4 w-4" />}
          label={c.safeLine}
          value={`${fmt(result.safePoints.nearCertain)}${lang === "ko" ? "점" : " pts"}`}
          hint={fill(c.safeLineHint, {
            pts: String(result.safePoints.nearCertain),
            strict: String(result.safePoints.strict),
          })}
        />
        <Stat
          icon={<Users className="h-4 w-4" />}
          label={c.recordTitle}
          value={
            lang === "ko"
              ? `${fmt(result.players)}명 · Top ${result.cut}`
              : `${fmt(result.players)} players · Top ${result.cut}`
          }
          hint={
            lang === "ko"
              ? `${result.playedRounds}라운드 치름 · ${result.remainingRounds}라운드 남음`
              : `${result.playedRounds} played · ${result.remainingRounds} left`
          }
        />
      </div>

      {/* 남은 성적별 — 바로 쓸 수 있는 표라 기본으로 펼침 */}
      <div className="surface p-5">
        <h2 className="text-title-md font-bold text-ink">{c.outcomeTitle}</h2>
        <p className="mt-0.5 text-body-sm text-ink-soft">
          {fill(c.outcomeLead, { n: String(result.remainingRounds) })}
        </p>
        {result.outcomeTable.length === 0 ? (
          <p className="mt-4 rounded-xl bg-subcanvas/60 px-4 py-6 text-center text-body-sm text-ink-soft">
            {c.outcomeEmpty}
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-body-sm">
              <thead>
                <tr className="border-b border-line text-label-sm text-ink-soft">
                  <th className="px-2 py-2 text-left font-bold">{c.colRemPoints}</th>
                  <th className="px-2 py-2 text-left font-bold">{c.colFinalPoints}</th>
                  <th className="hidden px-2 py-2 text-right font-bold sm:table-cell">{c.colOmw}</th>
                  <th className="w-[40%] px-2 py-2 text-left font-bold">{c.colChance}</th>
                </tr>
              </thead>
              <tbody>
                {[...result.outcomeTable].reverse().map((row) => (
                  <tr
                    key={row.remainingPoints}
                    className={cn(
                      "border-b border-line/40",
                      row.remainingPoints === needRow?.remainingPoints && "bg-primary/[0.05]",
                    )}
                  >
                    <td className="whitespace-nowrap px-2 py-2 font-bold text-ink">
                      +{row.remainingPoints}
                      {row.remainingPoints === needRow?.remainingPoints && (
                        <span className="ml-1.5 hidden rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary-strong sm:inline-block">
                          {c.outcomeNeed}
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2 text-ink-soft">
                      {row.finalPoints}
                      {lang === "ko" ? "점" : " pts"}
                    </td>
                    <td className="hidden px-2 py-2 text-right font-mono text-ink-soft sm:table-cell">{row.avgOmw.toFixed(1)}%</td>
                    <td className="px-2 py-2">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-subcanvas">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              row.inRate >= 0.5 ? "bg-emerald" : row.inRate > 0 ? "bg-primary" : "bg-line",
                            )}
                            style={{ width: `${Math.max(1, row.inRate * 100)}%` }}
                          />
                        </div>
                        <span
                          className={cn(
                            "w-12 shrink-0 text-right font-mono font-bold sm:w-14",
                            row.inRate >= 0.5
                              ? "text-emerald"
                              : row.inRate > 0
                                ? "text-primary-strong"
                                : "text-ink-soft",
                          )}
                        >
                          {pct(row.inRate)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {draws.count > 0 && (
          <p className="mt-3 text-label-sm text-ink-soft">
            {c.withDraws}: <b className="text-ink">{pct(draws.inRate)}</b>
          </p>
        )}
      </div>

      {/* 상세 분석 — 필요할 때 펼친다 */}
      <details className="surface group p-0 [&::-webkit-details-marker]:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4">
          <span className="min-w-0">
            <span className="block text-title-md font-bold text-ink">{c.detailsTitle}</span>
            <span className="mt-0.5 block text-body-sm text-ink-soft">{c.detailsHint}</span>
          </span>
          <ChevronDown className="h-5 w-5 shrink-0 text-ink-soft transition group-open:rotate-180" />
        </summary>

        <div className="flex flex-col gap-5 border-t border-line/60 px-5 pb-5 pt-4">
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <h3 className="text-title-sm font-bold text-ink">{c.recordTitle}</h3>
              <p className="mt-0.5 text-body-sm text-ink-soft">{c.recordLead}</p>
              {records.length === 0 ? (
                <p className="mt-4 text-body-sm text-ink-soft">—</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full border-collapse text-body-sm">
                    <thead>
                      <tr className="border-b border-line text-label-sm text-ink-soft">
                        <th className="px-2 py-2 text-left font-bold">{c.colRecord}</th>
                        <th className="px-2 py-2 text-right font-bold">{c.colPoints}</th>
                        <th className="px-2 py-2 text-right font-bold">{c.colCount}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((r) => {
                        const near = r.points >= result.cutPoints.p10 - 3;
                        return (
                          <tr
                            key={r.wins}
                            className={cn("border-b border-line/40", near && "bg-primary/[0.04]")}
                          >
                            <td className="px-2 py-1.5 font-bold text-ink">
                              {r.wins}-{r.losses}
                            </td>
                            <td className="px-2 py-1.5 text-right font-mono text-ink-soft">{r.points}</td>
                            <td className="px-2 py-1.5 text-right text-ink">
                              <span className="font-mono font-bold">{fmt(r.median)}</span>
                              <span className="ml-1 text-label-sm text-ink-soft">
                                ({fmt(r.p10)}–{fmt(r.p90)})
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-title-sm font-bold text-ink">{c.pointsTitle}</h3>
              <p className="mt-0.5 text-body-sm text-ink-soft">{c.pointsLead}</p>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-body-sm">
                  <thead>
                    <tr className="border-b border-line text-label-sm text-ink-soft">
                      <th className="px-2 py-2 text-left font-bold">{c.colPoints}</th>
                      <th className="px-2 py-2 text-right font-bold">{c.colInRate}</th>
                      <th className="px-2 py-2 text-right font-bold">{c.colAvgPlayers}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.pointsTable
                      .filter((row) => row.points >= Math.max(0, result.cutPoints.p10 - 6))
                      .map((row) => {
                        const rec = pointsRecord(row.points, input.rounds);
                        return (
                          <tr key={row.points} className="border-b border-line/40">
                            <td className="px-2 py-1.5 text-ink">
                              <b className="font-mono">{row.points}</b>
                              <span className="ml-1 text-label-sm text-ink-soft">
                                {rec.d > 0 ? `${rec.w}-${rec.l}-${rec.d}` : `${rec.w}-${rec.l}`}
                              </span>
                            </td>
                            <td
                              className={cn(
                                "px-2 py-1.5 text-right font-mono font-bold",
                                row.inRate >= 0.5
                                  ? "text-emerald"
                                  : row.inRate > 0
                                    ? "text-primary-strong"
                                    : "text-ink-soft",
                              )}
                            >
                              {pct(row.inRate, 0)}
                            </td>
                            <td className="px-2 py-1.5 text-right font-mono text-ink-soft">
                              {fmt(row.avgPlayers, 1)}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 타이브레이커 */}
          <div className="rounded-xl bg-subcanvas/50 p-4">
            <h3 className="flex items-center gap-1.5 text-title-sm font-bold text-ink">
              <Info className="h-4 w-4 text-primary" />
              {c.tieTitle}
            </h3>
            <p className="mt-1 text-body-sm leading-relaxed text-ink-soft">{c.tieLead}</p>

            {result.tiebreak.tieSimulations === 0 ? (
              <p className="mt-3 text-body-sm text-ink-soft">{c.tieNoData}</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-card p-3 ring-1 ring-line/60">
                  <p className="text-label-sm text-ink-soft">{c.tieBubble}</p>
                  <p className="mt-0.5 font-display text-title-lg font-bold text-ink">
                    {fmt(result.tiebreak.tieSimulations)}
                  </p>
                  <p className="text-label-sm text-ink-soft">
                    {c.tieIn} {fmt(result.tiebreak.in)} · {c.tieOut} {fmt(result.tiebreak.out)}
                  </p>
                </div>
                <div className="rounded-xl bg-card p-3 ring-1 ring-line/60">
                  <p className="text-label-sm text-ink-soft">{c.tieLastIn}</p>
                  <p className="mt-0.5 font-display text-title-lg font-bold text-emerald">
                    {result.tiebreak.avgOmwLastIn != null
                      ? `${result.tiebreak.avgOmwLastIn.toFixed(1)}%`
                      : "—"}
                  </p>
                  <p className="text-label-sm text-ink-soft">{c.tieFirstOut}</p>
                  <p className="font-mono text-body-md font-bold text-ink-soft">
                    {result.tiebreak.avgOmwFirstOut != null
                      ? `${result.tiebreak.avgOmwFirstOut.toFixed(1)}%`
                      : "—"}
                  </p>
                </div>
                <div className="rounded-xl bg-card p-3 ring-1 ring-line/60">
                  <p className="text-label-sm text-ink-soft">{c.tieGap}</p>
                  <p className="mt-0.5 font-display text-title-lg font-bold text-primary-strong">
                    {result.tiebreak.avgOmwLastIn != null && result.tiebreak.avgOmwFirstOut != null
                      ? `${(result.tiebreak.avgOmwLastIn - result.tiebreak.avgOmwFirstOut).toFixed(1)}%p`
                      : "—"}
                  </p>
                  <p className="mt-1 text-label-sm leading-snug text-ink-soft">
                    {lang === "ko" ? "이 정도 OMW 차이로 갈립니다" : "This is how tight the bubble is"}
                  </p>
                </div>
              </div>
            )}
            <p className="mt-3 rounded-xl border border-line/60 bg-card px-3.5 py-3 text-body-sm leading-relaxed text-ink-soft">
              {c.tieExplain}
            </p>
          </div>
        </div>
      </details>

      {/* 가정 */}
      <details className="rounded-2xl border border-line/70 bg-card px-4 py-3">
        <summary className="cursor-pointer text-label-md font-bold text-ink-soft">{c.assumptions}</summary>
        <p className="mt-2 whitespace-pre-line text-body-sm leading-relaxed text-ink-soft">
          {c.assumptionsBody}
        </p>
      </details>
    </>
  );
}

/* ─────────────────────────── 작은 부품 ─────────────────────────── */

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-label-md font-bold text-ink">{label}</span>
        {hint && <span className="text-right text-[11px] text-ink-soft/80">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full px-2 py-1 text-label-sm font-bold transition",
        active
          ? "bg-primary text-white"
          : "bg-subcanvas text-ink-soft hover:bg-surface-container hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function StepButton({ label, onClick, children }: { label: string; onClick: () => void; children?: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line text-ink-soft transition hover:border-primary/40 hover:bg-subcanvas hover:text-ink"
    >
      {children ?? <Plus className="h-4 w-4" />}
    </button>
  );
}

/** 승/패/무 — − 값 + 스테퍼. 손가락으로 바로 누를 수 있게 크게. */
function Stepper({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const cap = Math.max(0, max);
  return (
    <div className="rounded-xl border border-line bg-surface-container-lowest px-1 pb-1 pt-1.5">
      <p className="text-center text-[11px] font-bold text-ink-soft">{label}</p>
      <div className="mt-0.5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 1))}
          disabled={value <= 0}
          aria-label={`${label} -1`}
          className="grid h-7 w-7 place-items-center rounded-lg text-ink-soft transition hover:bg-subcanvas hover:text-ink disabled:opacity-30"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="font-display text-title-md font-bold text-ink">{value}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(cap, value + 1))}
          disabled={value >= cap}
          aria-label={`${label} +1`}
          className="grid h-7 w-7 place-items-center rounded-lg text-ink-soft transition hover:bg-subcanvas hover:text-ink disabled:opacity-30"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-line/70 bg-card p-4">
      <p className="flex items-center gap-1.5 text-label-sm font-bold text-ink-soft">
        <span className="text-primary">{icon}</span>
        {label}
      </p>
      <p className="mt-1 font-display text-title-lg font-bold text-ink">{value}</p>
      <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft/90">{hint}</p>
    </div>
  );
}

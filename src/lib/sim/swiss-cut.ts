/**
 * 스위스 토너먼트 컷(진출) 확률 계산기 — 몬테카를로 엔진.
 *
 * ─ 무엇을 계산하나
 *   참가자 N명이 스위스 R라운드를 치를 때, 상위 K명 컷에 내가 들 확률을 시뮬레이션한다.
 *   내 현재 전적(W-L-D)과 남은 라운드의 매치 승률, 최종 라운드 ID(Intentional Draw) 비율을 반영한다.
 *
 * ─ 모델 (화면에도 이대로 안내한다)
 *   1. 필드의 지난 라운드는 모두 승률 50%로 돌린다(내 전적은 입력값으로 고정).
 *   2. 남은 라운드는 점수대별 스위스 페어링(같은 승점끼리, 홀수면 아래로 내림)으로 붙인다.
 *   3. 최종 라운드에서 양쪽 모두 컷 승점 이상이면 ID 비율만큼 무승부로 처리한다.
 *   4. 순위는 승점 → OMW%(상대 평균 매치 승률) → GW%(게임 승률, 2-0/2-1 근사) 순.
 *   5. 드롭·부전승·덱 체크 등은 넣지 않는다.
 *
 * 승점은 리프트바운드 공식대로 매치 승 3점·무 1점·패 0점.
 */

export type CutCalcInput = {
  /** 총 참가자 수. */
  players: number;
  /** 총 스위스 라운드 수. */
  rounds: number;
  /** 컷 통과 인원(상위 K명). */
  cut: number;
  /** 내 현재 승. */
  wins: number;
  /** 내 현재 패. */
  losses: number;
  /** 내 현재 무. */
  draws: number;
  /** 남은 라운드에서 내 매치 승률(0~1). 무승부는 drawRate 로 따로. */
  winRate: number;
  /** 매치 무승부 확률(0~1). 필드 전체에 동일 적용. */
  drawRate: number;
  /** 최종 라운드에서 컷 안쪽 두 선수가 ID 할 확률(0~1). */
  idRate: number;
  /** 내가 최종 라운드에서 ID 를 한다고 가정. */
  iIdLast: boolean;
  /**
   * 내 OMW%(0~1, 선택). 비우면 같은 승점대 선수들의 평균 OMW 로 가정한다
   * (상대 전적을 모르는 상태에서의 추정).
   */
  myOmw?: number | null;
};

export type Percentiles = {
  p10: number;
  median: number;
  p90: number;
};

export type CutCalcResult = {
  simulations: number;
  playedRounds: number;
  remainingRounds: number;
  /** 참가자 수(유효값). */
  players: number;
  cut: number;
  /** 컷 승점(그 순위에서 커트된 승점) 분포. */
  cutPoints: Percentiles & { mode: number; min: number; max: number };
  /** 이 승점 이상이면 사실상 확정. */
  safePoints: { nearCertain: number; strict: number };
  /** 내 컷 진출 확률(0~1). */
  cutProbability: number;
  /** 내 최종 승점 기대값. */
  expectedPoints: number;
  /** 내 최종 순위 분포. */
  myRank: Percentiles & { top: number };
  /** 승점별 진출 확률 + 그 승점에 몰리는 평균 인원. */
  pointsTable: { points: number; inRate: number; avgPlayers: number; count: number }[];
  /** 남은 라운드에서 딴 승점별 컷 확률 (무승부·ID 포함). */
  outcomeTable: {
    /** 남은 라운드에서 추가한 승점. */
    remainingPoints: number;
    /** 그때 내 최종 승점. */
    finalPoints: number;
    inRate: number;
    avgOmw: number;
    count: number;
  }[];
  /** 최종 전적(무승부 0)별 인원 분포 — "9-2 는 몇 명쯤?" */
  recordCounts: {
    wins: number;
    losses: number;
    points: number;
    min: number;
    p10: number;
    median: number;
    p90: number;
    max: number;
  }[];
  /** 버블(컷 승점 동점)에서 타이브레이커가 갈라준 정도. */
  tiebreak: {
    /** 내 최종 승점이 컷 승점과 같았던 시뮬레이션 수. */
    tieSimulations: number;
    /** 그중 진출 / 탈락. */
    in: number;
    out: number;
    /** 그 순간 컷 마지막 진출자의 평균 OMW%, 첫 탈락자의 평균 OMW%. */
    avgOmwLastIn: number | null;
    avgOmwFirstOut: number | null;
  };
  /** 무승부가 하나라도 있을 때의 컷 확률(참고). */
  withDraws: { count: number; inRate: number };
};

const MAX_ROUNDS = 30;

/** 시드 고정 난수 — 같은 입력은 같은 결과(재현 가능). */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pct(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function normalizeInput(raw: CutCalcInput): CutCalcInput {
  const players = Math.max(2, Math.min(4096, Math.round(raw.players) || 2));
  const rounds = Math.max(1, Math.min(MAX_ROUNDS, Math.round(raw.rounds) || 1));
  const wins = Math.max(0, Math.min(rounds, Math.round(raw.wins) || 0));
  const draws = Math.max(0, Math.min(rounds - wins, Math.round(raw.draws) || 0));
  const losses = Math.max(0, Math.min(rounds - wins - draws, Math.round(raw.losses) || 0));
  const cut = Math.max(1, Math.min(players, Math.round(raw.cut) || 1));
  const winRate = Math.max(0, Math.min(1, raw.winRate));
  const drawRate = Math.max(0, Math.min(0.6, 1 - winRate, raw.drawRate));
  return {
    players,
    rounds,
    cut,
    wins,
    losses,
    draws,
    winRate,
    drawRate,
    idRate: Math.max(0, Math.min(1, raw.idRate)),
    iIdLast: Boolean(raw.iIdLast),
    myOmw:
      typeof raw.myOmw === "number" && Number.isFinite(raw.myOmw)
        ? Math.max(0, Math.min(1, raw.myOmw))
        : null,
  };
}

type SimState = {
  n: number;
  rounds: number;
  cut: number;
  pts: Int32Array;
  w: Int32Array;
  l: Int32Array;
  d: Int32Array;
  gw: Int32Array;
  gl: Int32Array;
  opp: Int32Array;
  oppCount: Int32Array;
  buckets: number[][];
  /** 남은 라운드에서 내 성적. */
  myRemW: number;
  myRemL: number;
  myRemD: number;
};

function createState(input: CutCalcInput): SimState {
  const n = input.players;
  const rounds = input.rounds;
  const maxPts = rounds * 3;
  return {
    n,
    rounds,
    cut: input.cut,
    pts: new Int32Array(n),
    w: new Int32Array(n),
    l: new Int32Array(n),
    d: new Int32Array(n),
    gw: new Int32Array(n),
    gl: new Int32Array(n),
    opp: new Int32Array(n * Math.max(1, rounds)).fill(-1),
    oppCount: new Int32Array(n),
    buckets: Array.from({ length: maxPts + 1 }, () => [] as number[]),
    myRemW: 0,
    myRemL: 0,
    myRemD: 0,
  };
}

function resetState(st: SimState, input: CutCalcInput) {
  st.pts.fill(0);
  st.w.fill(0);
  st.l.fill(0);
  st.d.fill(0);
  st.gw.fill(0);
  st.gl.fill(0);
  st.opp.fill(-1);
  st.oppCount.fill(0);
  st.myRemW = 0;
  st.myRemL = 0;
  st.myRemD = 0;
  void input;
}

/**
 * 이미 치른 라운드가 끝난 시점(r === P)에 내 전적을 입력값으로 덮어쓴다.
 * 지난 라운드는 필드와 같은 50%로 돌려 상대·타이브레이커 분포를 만들고,
 * 남은 라운드만 내 승률로 계산하기 위한 장치.
 */
function applyMyRecord(st: SimState, input: CutCalcInput) {
  st.w[0] = input.wins;
  st.l[0] = input.losses;
  st.d[0] = input.draws;
  st.pts[0] = input.wins * 3 + input.draws;
  st.gw[0] = input.wins * 2;
  st.gl[0] = input.losses * 2 + Math.round(input.wins * 0.4);
  st.myRemW = 0;
  st.myRemL = 0;
  st.myRemD = 0;
  // 지난 라운드 상대는 실제로 누구였는지 모른다 — OMW 추정은 같은 승점대 평균을 쓴다.
  st.oppCount[0] = 0;
}

/** 같은 승점 그룹 안에서 짝을 짓고, 홀수면 한 명을 아래 그룹으로 내린다. */
function pairAndPlay(
  st: SimState,
  input: CutCalcInput,
  roundIdx: number,
  lastRound: boolean,
  cutPtsBefore: number,
  rng: () => number,
) {
  for (const b of st.buckets) b.length = 0;
  for (let i = 0; i < st.n; i++) st.buckets[st.pts[i]].push(i);

  const maxPts = st.rounds * 3;
  let carry = -1;
  for (let p = maxPts; p >= 0; p--) {
    const arr = st.buckets[p];
    if (carry >= 0) {
      arr.push(carry);
      carry = -1;
    }
    if (arr.length === 0) continue;
    // 부분 셔플
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (rng() * (i + 1)) | 0;
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    let i = 0;
    for (; i + 1 < arr.length; i += 2) {
      playMatch(st, input, arr[i], arr[i + 1], roundIdx, lastRound, cutPtsBefore, rng);
    }
    if (i < arr.length) carry = arr[i];
  }
}

function playMatch(
  st: SimState,
  input: CutCalcInput,
  a: number,
  b: number,
  roundIdx: number,
  lastRound: boolean,
  cutPtsBefore: number,
  rng: () => number,
) {
  const mineIsA = a === 0;
  const isMine = mineIsA || b === 0;
  const bothSafe = st.pts[a] >= cutPtsBefore && st.pts[b] >= cutPtsBefore;

  // 최종 라운드 ID — 컷 안쪽 두 선수.
  const idDraw =
    lastRound && bothSafe && (isMine && input.iIdLast ? true : rng() < input.idRate);

  if (idDraw) {
    apply(st, a, b, 0, rng);
    if (isMine) st.myRemD++;
    return;
  }

  const r = rng();
  let myWin = false;
  if (isMine) {
    // 내 매치: 승률 winRate, 무 drawRate, 나머지 패.
    if (r < input.winRate) {
      myWin = true;
    } else if (r < input.winRate + input.drawRate) {
      apply(st, a, b, 0, rng);
      st.myRemD++;
      return;
    }
  } else if (r < input.drawRate) {
    // 필드: 승·패 50:50, 무 drawRate.
    apply(st, a, b, 0, rng);
    return;
  }

  const res = isMine ? (myWin === mineIsA ? 1 : 2) : rng() < 0.5 ? 1 : 2;
  apply(st, a, b, res, rng);
  if (isMine) {
    if (myWin) st.myRemW++;
    else st.myRemL++;
  }
}

/** res: 0 무승부, 1 a 승, 2 b 승. */
function apply(st: SimState, a: number, b: number, res: number, rng: () => number) {
  const ai = a * st.rounds + st.oppCount[a];
  const bi = b * st.rounds + st.oppCount[b];
  if (st.oppCount[a] < st.rounds) {
    st.opp[ai] = b;
    st.oppCount[a]++;
  }
  if (st.oppCount[b] < st.rounds) {
    st.opp[bi] = a;
    st.oppCount[b]++;
  }
  if (res === 0) {
    st.pts[a] += 1;
    st.pts[b] += 1;
    st.d[a]++;
    st.d[b]++;
    st.gw[a] += 1;
    st.gl[a] += 1;
    st.gw[b] += 1;
    st.gl[b] += 1;
    return;
  }
  const winner = res === 1 ? a : b;
  const loser = res === 1 ? b : a;
  st.pts[winner] += 3;
  st.w[winner]++;
  st.l[loser]++;
  const close = rng() < 0.45;
  st.gw[winner] += 2;
  st.gl[winner] += close ? 1 : 0;
  st.gw[loser] += close ? 1 : 0;
  st.gl[loser] += 2;
}

/** 상대 평균 매치 승률(OMW%). 경기 수가 0 이면 0. */
function omw(st: SimState, i: number): number {
  const k = st.oppCount[i];
  if (k === 0) return 0;
  let sum = 0;
  for (let o = 0; o < k; o++) {
    const j = st.opp[i * st.rounds + o];
    if (j < 0) continue;
    const games = st.w[j] + st.l[j] + st.d[j];
    sum += games > 0 ? st.w[j] / games : 0;
  }
  return sum / k;
}

function gwPct(st: SimState, i: number): number {
  const total = st.gw[i] + st.gl[i];
  return total > 0 ? st.gw[i] / total : 0;
}

/** idx 들을 승점 → OMW → GW 순으로 정렬(내림차순). */
function sortByStanding(
  st: SimState,
  idx: number[],
  rng: () => number,
  myOmw?: number,
): number[] {
  const tb = new Map<number, number>();
  for (const i of idx) {
    const o = i === 0 && myOmw !== undefined ? myOmw : omw(st, i);
    tb.set(i, o * 1e6 + gwPct(st, i) * 1e3 + rng());
  }
  return idx.sort((x, y) => {
    if (st.pts[y] !== st.pts[x]) return st.pts[y] - st.pts[x];
    return (tb.get(y) ?? 0) - (tb.get(x) ?? 0);
  });
}

export class CutSimulation {
  readonly input: CutCalcInput;
  readonly total: number;
  private state: SimState;
  private rng: () => number;
  private playedRounds: number;
  private done = 0;

  // 집계
  private myIn = 0;
  private ptsSum = 0;
  private ranks: number[] = [];
  private cutPts: number[] = [];
  private maxOut: number[] = [];
  private pointsAgg = new Map<number, { in: number; total: number }>();
  private ptsCountSum: Float64Array;
  private outcomeAgg = new Map<string, { in: number; total: number; omw: number }>();
  private recordAgg: number[][] = [];
  private tieSims = 0;
  private tieIn = 0;
  private tieOut = 0;
  private omwLastInSum = 0;
  private omwFirstOutSum = 0;
  private omwPairCount = 0;
  private withDrawsTotal = 0;
  private withDrawsIn = 0;
  private simIndex = 0;

  constructor(raw: CutCalcInput, total: number) {
    this.input = normalizeInput(raw);
    this.total = Math.max(1, Math.round(total));
    this.state = createState(this.input);
    this.rng = mulberry32(0x9e3779b9);
    this.ptsCountSum = new Float64Array(this.input.rounds * 3 + 1);
    this.playedRounds = Math.min(
      this.input.rounds,
      this.input.wins + this.input.losses + this.input.draws,
    );
  }

  get completed(): number {
    return this.done;
  }

  /** n 회 더 돌린다. */
  step(n: number): void {
    const limit = Math.min(this.total, this.done + n);
    while (this.done < limit) {
      this.runOne();
      this.done++;
    }
  }

  private runOne() {
    const input = this.input;
    const st = this.state;
    const rng = this.rng;
    resetState(st, input);

    const P = this.playedRounds;
    const R = input.rounds;
    const K = input.cut;
    const lastRound = R - 1;

    for (let r = 0; r < R; r++) {
      // 지난 라운드가 끝나면 내 전적을 입력값으로 고정한다.
      if (r === P) applyMyRecord(st, input);
      const isLast = r === lastRound;
      let cutPtsBefore = 0;
      if (isLast && input.idRate > 0) {
        // 라운드 시작 시점의 K위 승점 — 이 이상끼리 붙으면 ID 후보.
        const counts = new Int32Array(R * 3 + 1);
        for (let i = 0; i < st.n; i++) counts[st.pts[i]]++;
        let cum = 0;
        for (let p = R * 3; p >= 0; p--) {
          cum += counts[p];
          if (cum >= K) {
            cutPtsBefore = p;
            break;
          }
        }
      }
      pairAndPlay(st, input, r, isLast, cutPtsBefore, rng);
    }

    // 이미 모든 라운드를 치렀다면(남은 라운드 0) 필드 라운드를 돌린 뒤
    // 내 전적을 입력값으로 확정한다. (루프 안에서 같이 더하면 승점이 두 번 쌓인다.)
    if (P >= R) applyMyRecord(st, input);

    // ── 최종 순위 계산 ──
    const maxPts = R * 3;
    const counts = new Int32Array(maxPts + 1);
    for (let i = 0; i < st.n; i++) counts[st.pts[i]]++;
    for (let p = 0; p <= maxPts; p++) this.ptsCountSum[p] += counts[p];
    let cum = 0;
    let cutPoints = 0;
    for (let p = maxPts; p >= 0; p--) {
      cum += counts[p];
      if (cum >= K) {
        cutPoints = p;
        break;
      }
    }
    const myPts = st.pts[0];

    // 내 OMW — 입력값이 있으면 그대로, 없으면 같은 승점대 평균으로 추정한다.
    let myOmwValue = input.myOmw ?? undefined;
    if (myOmwValue === undefined) {
      let sum = 0;
      let cnt = 0;
      for (let i = 1; i < st.n; i++) {
        if (st.pts[i] === myPts) {
          sum += omw(st, i);
          cnt++;
        }
      }
      myOmwValue = cnt > 0 ? sum / cnt : omw(st, 0);
    }

    // 컷 경계(승점 ≥ cutPoints) 선수만 정렬 — OMW 계산을 아낀다.
    const near: number[] = [];
    for (let i = 0; i < st.n; i++) if (st.pts[i] >= cutPoints) near.push(i);
    const ordered = sortByStanding(st, near, rng, myOmwValue);
    let myRank: number;
    const myPos = ordered.indexOf(0);
    if (myPos >= 0) {
      myRank = myPos + 1;
    } else {
      // 컷 승점보다 낮은 경우 — 내 승점 동점자들만 정렬해 순위를 구한다.
      let above = 0;
      const tied: number[] = [];
      for (let i = 0; i < st.n; i++) {
        if (st.pts[i] > myPts) above++;
        else if (st.pts[i] === myPts) tied.push(i);
      }
      const tiedOrdered = sortByStanding(st, tied, rng, myOmwValue);
      myRank = above + tiedOrdered.indexOf(0) + 1;
    }
    const inCut = myRank <= K;

    // 최고 탈락 승점 — "이 승점이면 확정" 계산용.
    const firstOutPts = ordered.length > K ? st.pts[ordered[K]] : 0;
    this.maxOut.push(firstOutPts);

    this.myIn += inCut ? 1 : 0;
    this.ptsSum += myPts;
    this.ranks.push(myRank);
    this.cutPts.push(cutPoints);

    const pa = this.pointsAgg.get(myPts) ?? { in: 0, total: 0 };
    pa.total++;
    if (inCut) pa.in++;
    this.pointsAgg.set(myPts, pa);

    const key = String(st.myRemW * 3 + st.myRemD);
    const oa = this.outcomeAgg.get(key) ?? { in: 0, total: 0, omw: 0 };
    oa.total++;
    if (inCut) oa.in++;
    oa.omw += omw(st, 0);
    this.outcomeAgg.set(key, oa);

    for (let i = 0; i < st.n; i++) {
      if (st.d[i] === 0) {
        const row = this.recordAgg[st.w[i]] ?? new Array(this.total).fill(0);
        row[this.simIndex]++;
        this.recordAgg[st.w[i]] = row;
      }
    }

    // 무승부가 낀 내 시뮬레이션
    if (st.myRemD > 0) {
      this.withDrawsTotal++;
      if (inCut) this.withDrawsIn++;
    }

    // ── 버블(동점)에서 타이브레이커 ──
    if (myPts === cutPoints) {
      this.tieSims++;
      if (inCut) this.tieIn++;
      else this.tieOut++;
      // 컷 경계선의 마지막 진출자 / 첫 탈락자 OMW
      const tied = near.filter((i) => st.pts[i] === cutPoints);
      let above = 0;
      for (let i = 0; i < st.n; i++) if (st.pts[i] > cutPoints) above++;
      const tiedOrdered = sortByStanding(st, tied, rng, myOmwValue);
      const lastInIdx = K - above - 1;
      if (lastInIdx >= 0 && lastInIdx < tiedOrdered.length) {
        this.omwLastInSum += omw(st, tiedOrdered[lastInIdx]);
        if (lastInIdx + 1 < tiedOrdered.length) {
          this.omwFirstOutSum += omw(st, tiedOrdered[lastInIdx + 1]);
          this.omwPairCount++;
        }
      }
    }

    this.simIndex++;
  }

  result(): CutCalcResult {
    const input = this.input;
    const n = this.done || 1;
    const cutSorted = [...this.cutPts].sort((a, b) => a - b);
    const rankSorted = [...this.ranks].sort((a, b) => a - b);
    const modeMap = new Map<number, number>();
    for (const p of this.cutPts) modeMap.set(p, (modeMap.get(p) ?? 0) + 1);
    let mode = 0;
    let modeCount = -1;
    for (const [p, c] of modeMap) {
      if (c > modeCount) {
        mode = p;
        modeCount = c;
      }
    }

    const maxOutSorted = [...this.maxOut].sort((a, b) => a - b);
    const nearCertain = Math.min(input.rounds * 3, Math.ceil(pct(maxOutSorted, 0.99)) + 1);

    const pointsTable = [...this.pointsAgg.entries()]
      .map(([points, v]) => ({
        points,
        inRate: v.total > 0 ? v.in / v.total : 0,
        avgPlayers: 0,
        count: v.total,
      }))
      .sort((a, b) => a.points - b.points);

    // 승점별 평균 인원(필드 히스토그램).
    for (const row of pointsTable) row.avgPlayers = round1(this.ptsCountSum[row.points] / n);

    const remaining = Math.max(0, input.rounds - this.playedRounds);
    const outcomeTable: CutCalcResult["outcomeTable"] = [];
    // 남은 라운드에서 딴 승점(0~3×남은 라운드) 기준. 무승부·ID 경로도 그대로 포함된다.
    const myPointsSoFar = input.wins * 3 + input.draws;
    for (let remPts = 0; remPts <= remaining * 3; remPts++) {
      const v = this.outcomeAgg.get(String(remPts));
      if (!v) continue;
      outcomeTable.push({
        remainingPoints: remPts,
        finalPoints: myPointsSoFar + remPts,
        inRate: v.total > 0 ? v.in / v.total : 0,
        avgOmw: v.total > 0 ? (v.omw / v.total) * 100 : 0,
        count: v.total,
      });
    }

    const recordCounts: CutCalcResult["recordCounts"] = [];
    for (let w = 0; w <= input.rounds; w++) {
      const row = this.recordAgg[w];
      if (!row) continue;
      const sorted = row.slice(0, n).sort((a, b) => a - b);
      const median = pct(sorted, 0.5);
      if (median < 0.5) continue;
      recordCounts.push({
        wins: w,
        losses: input.rounds - w,
        points: w * 3,
        min: sorted[0] ?? 0,
        p10: pct(sorted, 0.1),
        median,
        p90: pct(sorted, 0.9),
        max: sorted[sorted.length - 1] ?? 0,
      });
    }

    return {
      simulations: n,
      playedRounds: this.playedRounds,
      remainingRounds: remaining,
      players: input.players,
      cut: input.cut,
      cutPoints: {
        p10: pct(cutSorted, 0.1),
        median: pct(cutSorted, 0.5),
        p90: pct(cutSorted, 0.9),
        mode,
        min: cutSorted[0] ?? 0,
        max: cutSorted[cutSorted.length - 1] ?? 0,
      },
      safePoints: {
        nearCertain,
        strict: Math.min(input.rounds * 3, (maxOutSorted[maxOutSorted.length - 1] ?? 0) + 1),
      },
      cutProbability: this.myIn / n,
      expectedPoints: this.ptsSum / n,
      myRank: {
        p10: pct(rankSorted, 0.1),
        median: pct(rankSorted, 0.5),
        p90: pct(rankSorted, 0.9),
        top: rankSorted[0] ?? 0,
      },
      pointsTable,
      outcomeTable,
      recordCounts,
      tiebreak: {
        tieSimulations: this.tieSims,
        in: this.tieIn,
        out: this.tieOut,
        avgOmwLastIn: this.omwPairCount > 0 ? (this.omwLastInSum / this.omwPairCount) * 100 : null,
        avgOmwFirstOut: this.omwPairCount > 0 ? (this.omwFirstOutSum / this.omwPairCount) * 100 : null,
      },
      withDraws: {
        count: this.withDrawsTotal,
        inRate: this.withDrawsTotal > 0 ? this.withDrawsIn / this.withDrawsTotal : 0,
      },
    };
  }
}

/** 한 번에 계산(테스트·문서용). */
export function runCutSimulation(raw: CutCalcInput, simulations = 3000): CutCalcResult {
  const sim = new CutSimulation(raw, simulations);
  sim.step(simulations);
  return sim.result();
}

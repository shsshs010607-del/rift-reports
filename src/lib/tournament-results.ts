/**
 * 대회 상세의 평문 description 을 표·대진표로 구조화한다.
 *
 * 대회 후기는 지금까지 이런 한 덩어리 글로만 저장돼 있다:
 *
 *   2026년 12월 5일과 6일 … (인트로 문단)
 *
 *   ■ 최종 순위 (동점은 OMW% 순)
 *   1. 문학충 9-1-1 · 28점 · 70.8%
 *   …
 *   ■ 8강
 *   문학충 (카이사) 2 : 0 곰돌이커여워 (애니)
 *   …
 *   ■ 결승
 *   노란코코넛 2 : 1 천상노래
 *
 * DB 스키마를 바꾸지 않고(2단계에서 standings jsonb 를 넣을 예정), 이 형식을 읽어
 * 표·대진표로 그린다. 형식이 다른 글은 그대로 평문으로 보여준다(파싱 실패 = null).
 */

export type StandingRow = {
  rank: number;
  name: string;
  record: string;
  points: string;
  omw: string;
};

export type BracketMatch = {
  a: string;
  aDeck: string | null;
  aScore: number;
  b: string;
  bDeck: string | null;
  bScore: number;
};

export type BracketSection = { stage: string; matches: BracketMatch[] };

export type ParsedResults = {
  intro: string | null;
  outro: string | null;
  standings: StandingRow[];
  brackets: BracketSection[];
};

const STANDING_RE = /^(\d{1,3})\.\s+(.+?)\s+(\d+-\d+-\d+)\s*·\s*(\d+)점\s*·\s*([\d.]+)%/;
const MATCH_RE = /^(.+?)\s*(?:\(([^()]*)\))?\s+(\d+)\s*:\s*(\d+)\s+(.+?)\s*(?:\(([^()]*)\))?$/;

function parseStanding(line: string): StandingRow | null {
  const m = line.match(STANDING_RE);
  if (!m) return null;
  return {
    rank: Number(m[1]),
    name: m[2].trim(),
    record: m[3],
    points: m[4],
    omw: m[5],
  };
}

function parseMatch(line: string): BracketMatch | null {
  const m = line.match(MATCH_RE);
  if (!m) return null;
  return {
    a: m[1].trim(),
    aDeck: m[2]?.trim() || null,
    aScore: Number(m[3]),
    b: m[5].trim(),
    bDeck: m[6]?.trim() || null,
    bScore: Number(m[4]),
  };
}

export function parseTournamentResults(description: string | null | undefined): ParsedResults {
  const empty: ParsedResults = { intro: null, outro: null, standings: [], brackets: [] };
  if (!description) return empty;

  const lines = description.replace(/\r\n/g, "\n").split("\n");
  const sectionStarts: number[] = [];
  lines.forEach((l, i) => {
    if (l.trim().startsWith("■")) sectionStarts.push(i);
  });
  if (sectionStarts.length === 0) return empty;

  const intro = lines
    .slice(0, sectionStarts[0])
    .join("\n")
    .trim();

  const standings: StandingRow[] = [];
  const brackets: BracketSection[] = [];

  for (let s = 0; s < sectionStarts.length; s++) {
    const start = sectionStarts[s];
    const end = s + 1 < sectionStarts.length ? sectionStarts[s + 1] : lines.length;
    const title = lines[start].replace(/^■\s*/, "").trim();
    const body = lines.slice(start + 1, end);

    if (/순위|스탠딩|standings/i.test(title)) {
      for (const line of body) {
        const row = parseStanding(line.trim());
        if (row) standings.push(row);
      }
      continue;
    }

    const matches: BracketMatch[] = [];
    for (const line of body) {
      const m = parseMatch(line.trim());
      if (m) matches.push(m);
    }
    if (matches.length > 0) brackets.push({ stage: title, matches });
  }

  const lastStart = sectionStarts[sectionStarts.length - 1];
  // 마지막 섹션 뒤에 붙은 안내 문단 — 섹션 본문에 안 들어간 줄만 모은다.
  const lastSectionBody = lines.slice(lastStart + 1);
  const outroLines: string[] = [];
  for (let i = lastSectionBody.length - 1; i >= 0; i--) {
    const l = lastSectionBody[i].trim();
    if (!l) {
      if (outroLines.length) outroLines.unshift("");
      continue;
    }
    if (parseMatch(l) || parseStanding(l)) break;
    outroLines.unshift(lines[lastStart + 1 + i]);
  }
  const outro = outroLines.join("\n").trim() || null;

  return {
    intro: intro || null,
    outro,
    standings,
    brackets,
  };
}

/** 구조화된 결과가 하나라도 있는가 — 없으면 기존 평문 렌더로 폴백. */
export function hasStructuredResults(p: ParsedResults): boolean {
  return p.standings.length > 0 || p.brackets.length > 0;
}

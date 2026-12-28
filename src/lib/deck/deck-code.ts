import type { Deck, DeckEntry } from "@/lib/types/deck";
import { EMPTY_DECK } from "@/lib/types/deck";
import { CARD_SET_CODES } from "@/lib/types/card";

/**
 * 덱 ↔ URL 문자열 인코딩.
 * 형식(JSON): { n: 이름, l: 레전드id, c: 챔피언id, e: [[id, qty], ...] }  →  base64url
 * 서버/클라이언트 공용 (Buffer 없이 atob/btoa).
 */

interface Packed {
  n: string;
  l: string | null;
  c: string | null;
  e: [string, number][];
  /** 사이드덱 (없으면 생략 — 예전 코드 호환). */
  s?: [string, number][];
}

function unpackEntries(list: unknown): DeckEntry[] {
  const seen = new Set<string>();
  const out: DeckEntry[] = [];
  if (!Array.isArray(list)) return out;
  for (const pair of list) {
    if (!Array.isArray(pair)) continue;
    const [id, qty] = pair;
    if (typeof id !== "string" || !id || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, qty: Math.max(1, Math.min(99, Math.floor(Number(qty) || 0))) });
  }
  return out;
}

function toBase64Url(s: string): string {
  return btoa(unescape(encodeURIComponent(s)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4);
  return decodeURIComponent(escape(atob(b64)));
}

export function isDeckEmpty(deck: Deck): boolean {
  return (
    !deck.legendId && !deck.championId && deck.entries.length === 0 && (deck.side ?? []).length === 0
  );
}

export function encodeDeck(deck: Deck): string {
  if (isDeckEmpty(deck) && deck.name === EMPTY_DECK.name) return "";
  const side = (deck.side ?? []).filter((x) => x.qty > 0).map((x): [string, number] => [x.id, x.qty]);
  const packed: Packed = {
    n: deck.name.slice(0, 60),
    l: deck.legendId,
    c: deck.championId,
    e: deck.entries.filter((x) => x.qty > 0).map((x) => [x.id, x.qty]),
    ...(side.length ? { s: side } : {}),
  };
  return toBase64Url(JSON.stringify(packed));
}

export function decodeDeck(param: string | null | undefined): Deck | null {
  if (!param) return null;
  try {
    const p = JSON.parse(fromBase64Url(param)) as Partial<Packed>;
    if (!Array.isArray(p.e)) return null;
    return {
      name: typeof p.n === "string" && p.n.trim() ? p.n.slice(0, 60) : EMPTY_DECK.name,
      legendId: typeof p.l === "string" && p.l ? p.l : null,
      championId: typeof p.c === "string" && p.c ? p.c : null,
      entries: unpackEntries(p.e),
      side: unpackEntries(p.s),
    };
  } catch {
    return null;
  }
}

// ────────────────────────────────────────────────────────────────────────────
//  짧은 덱 코드  (rr1.<레전드>.<챔피언>.<카드ref>q<수량>-...)
//  카드 ref = 세트 1글자(A=CARD_SET_CODES[0], B=[1]...) + 수집번호.  이름은 안 담음.
// ────────────────────────────────────────────────────────────────────────────

const CODE_PREFIX = "rr1";
const SET_LETTER = new Map<string, string>(
  CARD_SET_CODES.map((c, i) => [c, String.fromCharCode(65 + i)]),
);

type RefCard = {
  id: string;
  setCode: string;
  collectorNumber: string | null;
  /** 토큰 카드인지 판별용 (supertype === "token"). */
  supertype?: string | null;
};

export interface DeckRefMaps {
  refById: Map<string, string>;
  idByRef: Map<string, string>;
}

/** 카드 목록 → { id↔ref } 양방향 맵. */
export function buildDeckRefMaps(cards: RefCard[]): DeckRefMaps {
  const refById = new Map<string, string>();
  const idByRef = new Map<string, string>();
  // 같은 ref(세트 글자+수집번호)를 두 카드가 쓰는 경우가 있다 — 4~5탄(VEN·RAD)은 기본 룬(RAD-R01…)과
  // SP 카드(VEN-SP1…)가 수집번호 1~6을 일반 카드와 같이 쓴다.
  // 입력 순서대로 "먼저 잡힌 쪽"을 쓰면 브라우저 캐시 순서와 /api/cards/data 순서가 달라
  // 인코딩한 ref 가 디코딩에서 다른 카드로 풀릴 수 있으므로, id 사전순으로 먼저 오는 카드 하나만
  // 그 ref 를 갖게 한다(양쪽 순서가 같아져 짧은 코드가 항상 같은 카드로 복원된다).
  // ref 를 못 받은 카드는 짧은 코드를 만들지 않으므로(Null) 호출부가 기본(base64) 코드로 넘어간다.
  const sorted = [...cards].sort((a, b) => a.id.localeCompare(b.id, "en"));
  for (const c of sorted) {
    // 토큰은 덱에 넣을 수 없고, 같은 수집번호의 실제 카드와 ref 가 겹친다
    // (예: SFD-003 토큰 '골드' ↔ SFD-003 '광기의 피'). 먼저 잡히면 덱 코드가
    // 엉뚱한 카드로 풀리므로 맵에서 뺀다.
    if (c.supertype === "token") continue;
    const num = (c.collectorNumber ?? "").replace(/\D+/g, "");
    const letter = SET_LETTER.get(c.setCode);
    if (!num || !letter) continue;
    const ref = `${letter}${num}`;
    if (idByRef.has(ref)) continue;
    refById.set(c.id, ref);
    idByRef.set(ref, c.id);
  }
  return { refById, idByRef };
}

/** 짧은 덱 코드. 참조를 못 만드는 카드가 있으면 null (호출부에서 base64 폴백). */
export function encodeDeckCode(deck: Deck, refById: Map<string, string>): string | null {
  const refOf = (id: string | null): string | null =>
    id === null ? "_" : refById.get(id) ?? null;
  const l = refOf(deck.legendId);
  const c = refOf(deck.championId);
  if (l === null || c === null) return null;

  const pack = (list: DeckEntry[]): string[] | null => {
    const parts: string[] = [];
    for (const e of list) {
      if (e.qty <= 0) continue;
      const r = refById.get(e.id);
      if (!r) return null;
      parts.push(`${r}q${e.qty}`);
    }
    return parts;
  };
  const main = pack(deck.entries);
  const side = pack(deck.side ?? []);
  if (main === null || side === null) return null;
  // 사이드덱은 선택적 5번째 구간 — 없으면 예전 형식 그대로.
  const segs = [CODE_PREFIX, l, c, main.join("-")];
  if (side.length) segs.push(side.join("-"));
  return segs.join(".");
}

export function isDeckCode(s: string | null | undefined): boolean {
  return typeof s === "string" && s.startsWith(CODE_PREFIX + ".");
}

/**
 * 덱 코드를 카드 id 없이 "ref + 수량"으로만 풀어준다.
 * 서버가 넘긴 ref→이름 표와 함께 쓰면, 카드 전체 목록을 내려받지 않고도
 * 목록 화면에서 덱 구성을 보여줄 수 있다(/decks 미리보기).
 */
export function parseDeckCodeRefs(code: string | null | undefined): {
  legendRef: string | null;
  championRef: string | null;
  main: { ref: string; qty: number }[];
  side: { ref: string; qty: number }[];
} | null {
  if (!isDeckCode(code)) return null;
  const [, l, c, list = "", sideList = ""] = code!.trim().split(".");
  const unpack = (s: string) =>
    s
      .split("-")
      .map((tok) => tok.match(/^([A-Z]\d+)q(\d+)$/))
      .filter((m): m is RegExpMatchArray => Boolean(m))
      .map((m) => ({ ref: m[1], qty: Math.max(1, Math.min(99, Number(m[2]) || 1)) }));
  return {
    legendRef: l && l !== "_" ? l : null,
    championRef: c && c !== "_" ? c : null,
    main: unpack(list),
    side: unpack(sideList),
  };
}

export function decodeDeckCode(
  code: string | null | undefined,
  idByRef: Map<string, string>,
): Deck | null {
  if (!isDeckCode(code)) return null;
  const [, l, c, list = "", sideList = ""] = code!.trim().split(".");
  const idOf = (ref?: string) => (!ref || ref === "_" ? null : idByRef.get(ref) ?? null);

  const unpack = (s: string): DeckEntry[] => {
    const seen = new Set<string>();
    const out: DeckEntry[] = [];
    for (const tok of s.split("-").filter(Boolean)) {
      const m = tok.match(/^([A-Z]\d+)q(\d+)$/);
      if (!m) continue;
      const id = idByRef.get(m[1]);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      out.push({ id, qty: Math.max(1, Math.min(99, Math.floor(Number(m[2])) || 1)) });
    }
    return out;
  };
  return {
    name: EMPTY_DECK.name,
    legendId: idOf(l),
    championId: idOf(c),
    entries: unpack(list),
    side: unpack(sideList),
  };
}

/** 덱의 모든 카드 id (레전드·챔피언·entries·사이드덱) — 서버에서 한 번에 해석할 때. */export function deckCardIds(deck: Deck): string[] {
  const ids = new Set<string>();
  if (deck.legendId) ids.add(deck.legendId);
  if (deck.championId) ids.add(deck.championId);
  for (const e of deck.entries) ids.add(e.id);
  for (const e of deck.side ?? []) ids.add(e.id);
  return [...ids];
}

import type { Card, CardSearchQuery } from "@/lib/types/card";
import type { PriceMode } from "@/lib/cards/prices";
import {
  CARD_DOMAIN_FILTER_SLUGS,
  CARD_DOMAIN_SLUGS,
  CARD_RARITY_SLUGS,
  CARD_SET_CODES,
  CARD_TYPE_SLUGS,
} from "@/lib/types/card";

/**
 * 카드 목록 검색 로직 (순수 함수).
 *
 * ─ 왜 서버 밖으로 뺐나
 *   `/cards` 는 Vercel ISR 로 캐시되도록 정적 페이지다. 정적 페이지는 쿼리스트링을
 *   읽지 않으므로(?q=·필터·정렬·페이지) 그 조건에 맞는 목록은 브라우저에서 계산한다.
 *   서버(cardService / /api/cards)와 브라우저(/cards 필터 목록)가 **같은 규칙**으로
 *   걸러야 결과가 어긋나지 않으므로, 조건 해석·필터·패싯·정렬을 여기 한 곳에 둔다.
 *   `server-only` 를 붙이지 말 것 — 클라이언트 번들에서도 쓴다.
 */

/** 한/영 무시하고 부분일치 검사. */
function includesLoose(haystack: string | undefined | null, needle: string): boolean {
  if (!haystack) return false;
  return haystack.toLowerCase().includes(needle.toLowerCase());
}

const toArray = <T,>(v: T | T[] | undefined): T[] =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];

/** 카드 하나가 자유 텍스트 질의에 걸리는지. 카드명 + 룰 텍스트(한/영 모두) 대상. */
export function matchesCardText(card: Card, q: string): boolean {
  const { en, ko } = card.localization;
  return (
    includesLoose(en.name, q) ||
    includesLoose(en.text, q) ||
    includesLoose(ko?.name, q) ||
    includesLoose(ko?.text, q) ||
    includesLoose(card.subtypes.join(" "), q)
  );
}

/**
 * 메모리 상의 카드 배열에 질의를 적용한다.
 * 서버 어댑터(OpenSourceCardService 등)와 브라우저 필터 목록이 공용으로 쓴다.
 */
export function applyCardQuery(cards: Card[], query: CardSearchQuery): Card[] {
  const q = query.q?.trim();
  const domains = toArray(query.domain);
  const types = toArray(query.type);
  const rarities = toArray(query.rarity);
  const costs = toArray(query.cost);
  const sets = toArray(query.setCode).map((s) => s.toLowerCase());

  let result = cards.filter((card) => {
    if (q && !matchesCardText(card, q)) return false;
    if (domains.length > 0) {
      const colorless = card.domains.length === 0;
      const ok =
        (colorless && (domains.includes("neutral") || query.colorlessOk)) ||
        card.domains.some((d) => domains.includes(d));
      if (!ok) return false;
    }
    if (types.length > 0 && !types.includes(card.type)) return false;
    if (rarities.length > 0 && !rarities.includes(card.rarity)) return false;
    if (costs.length > 0 && (card.cost == null || !costs.includes(card.cost))) return false;
    if (sets.length > 0 && !sets.includes(card.setCode.toLowerCase())) return false;
    return true;
  });

  // 세트 → 수집번호 순 안정 정렬
  result.sort(
    (a, b) =>
      a.setCode.localeCompare(b.setCode, "en") ||
      (Number(a.collectorNumber) || 0) - (Number(b.collectorNumber) || 0) ||
      a.name.localeCompare(b.name, "en"),
  );

  const offset = Math.max(0, query.offset ?? 0);
  const end = typeof query.limit === "number" ? offset + Math.max(0, query.limit) : undefined;
  if (offset > 0 || end !== undefined) result = result.slice(offset, end);

  return result;
}

// ════════════════════════════════════════════════════════════════════
//  패싯(분포) 집계 — 필터 UI 의 그래프/개수 배지용
// ════════════════════════════════════════════════════════════════════

/** 코스트 히스토그램 상한(필터 칩과 동일: 0~7 정확히 일치). */
export const FACET_COST_MAX = 7;

export interface CardFacets {
  /** 현재 질의(모든 필터 적용)에 맞는 카드 수. */
  total: number;
  /** 각 차원은 "그 차원의 필터만 뺀" 결과 기준 개수 — 누르면 몇 장이 남는지. */
  domain: Record<string, number>;
  type: Record<string, number>;
  rarity: Record<string, number>;
  setCode: Record<string, number>;
  /** "0"~"7" (필터 칩과 동일하게 정확히 일치하는 카드 수). */
  cost: Record<string, number>;
}

/**
 * 필터 패널의 분포 그래프/개수용 집계.
 * 각 차원은 자기 필터를 제외한 질의 결과에서 센다(스마트 패싯).
 */
export function computeCardFacets(all: Card[], query: CardSearchQuery): CardFacets {
  const base: CardSearchQuery = { ...query, limit: undefined, offset: undefined };
  const poolWithout = (k: keyof CardSearchQuery) => applyCardQuery(all, { ...base, [k]: undefined });

  const domainPool = poolWithout("domain");
  const domain: Record<string, number> = {};
  for (const d of CARD_DOMAIN_SLUGS) {
    domain[d] = domainPool.reduce((n, c) => n + (c.domains.includes(d) ? 1 : 0), 0);
  }
  domain.neutral = domainPool.reduce((n, c) => n + (c.domains.length === 0 ? 1 : 0), 0);

  const typePool = poolWithout("type");
  const type: Record<string, number> = {};
  for (const t of CARD_TYPE_SLUGS) {
    type[t] = typePool.reduce((n, c) => n + (c.type === t ? 1 : 0), 0);
  }

  const rarityPool = poolWithout("rarity");
  const rarity: Record<string, number> = {};
  for (const r of CARD_RARITY_SLUGS) {
    rarity[r] = rarityPool.reduce((n, c) => n + (c.rarity === r ? 1 : 0), 0);
  }

  const setPool = poolWithout("setCode");
  const setCode: Record<string, number> = {};
  for (const s of CARD_SET_CODES) {
    setCode[s] = setPool.reduce((n, c) => n + (c.setCode.toUpperCase() === s ? 1 : 0), 0);
  }

  const costPool = poolWithout("cost");
  const cost: Record<string, number> = {};
  for (let i = 0; i <= FACET_COST_MAX; i++) cost[String(i)] = 0;
  for (const c of costPool) {
    if (c.cost != null && c.cost >= 0 && c.cost <= FACET_COST_MAX) cost[String(c.cost)] += 1;
  }

  return { total: applyCardQuery(all, base).length, domain, type, rarity, setCode, cost };
}

// ════════════════════════════════════════════════════════════════════
//  정렬
// ════════════════════════════════════════════════════════════════════

export type CardSortKey = "number" | "cost" | "name" | "power" | "price";

export const CARD_SORT_KEYS: readonly CardSortKey[] = ["number", "cost", "name", "power", "price"];

const collator = new Intl.Collator("ko-KR", { numeric: true, sensitivity: "base" });

/** 수집번호 "OGN-066/298" → 66 (정렬용). 숫자 없으면 큰 값으로 밀어냄. */
function numberKey(c: Card): number {
  const m = /(\d+)/.exec(c.collectorNumber ?? "");
  return m ? Number(m[1]) : Number.MAX_SAFE_INTEGER;
}

/**
 * 기본 정렬(코스트 → 수집번호)을 포함한 카드 정렬.
 * `sort === "price"` 일 때는 `priceOf`(카드 → 선택한 시세 모드의 가격, 없으면 null)를 쓴다.
 * 가격이 없는 카드(미등록)는 오름·내림 상관없이 뒤로 보낸다.
 */
export function sortCards(
  cards: Card[],
  sort: CardSortKey,
  dir: "asc" | "desc",
  priceOf?: (card: Card) => number | null,
): Card[] {
  const sign = dir === "asc" ? 1 : -1;
  const nullLast = (v: number | null) => (v == null ? Number.MAX_SAFE_INTEGER : v);
  const cmp: Record<Exclude<CardSortKey, "price">, (a: Card, b: Card) => number> = {
    number: (a, b) => numberKey(a) - numberKey(b),
    cost: (a, b) => nullLast(a.cost) - nullLast(b.cost) || numberKey(a) - numberKey(b),
    power: (a, b) => nullLast(a.power) - nullLast(b.power) || numberKey(a) - numberKey(b),
    name: (a, b) => collator.compare(a.name, b.name),
  };
  if (sort === "price") {
    const priced: { card: Card; price: number }[] = [];
    const unpriced: Card[] = [];
    for (const card of cards) {
      const price = priceOf?.(card) ?? null;
      if (price != null && Number.isFinite(price)) priced.push({ card, price });
      else unpriced.push(card);
    }
    priced.sort((a, b) => sign * (a.price - b.price) || numberKey(a.card) - numberKey(b.card));
    return [...priced.map((x) => x.card), ...unpriced];
  }
  return [...cards].sort((a, b) => sign * cmp[sort](a, b));
}

// ════════════════════════════════════════════════════════════════════
//  URL 쿼리스트링 ↔ 목록 상태
// ════════════════════════════════════════════════════════════════════

/** 목록 한 페이지에 보여줄 카드 수. */
export const CARDS_PER_PAGE = 36;

export interface CardView {
  query: CardSearchQuery;
  page: number;
  sort: CardSortKey;
  dir: "asc" | "desc";
  /** 가격 보기 모드 — "kr" 한글판(국내 샵 시세) | "en" 영문판(TCGplayer 해외 시세). 없으면 사이트 언어 기본값. */
  price?: PriceMode;
}

/** "a,b" 또는 ?k=a&k=b 형태의 값을 허용 목록으로 걸러 배열로. 비었으면 undefined. */
function pickMany<T extends readonly string[]>(
  sp: URLSearchParams,
  key: string,
  allowed: T,
  normalize: (v: string) => string = (v) => v,
): T[number][] | undefined {
  const raw = sp.getAll(key).flatMap((v) => v.split(","));
  const out = [
    ...new Set(
      raw.map((v) => normalize(v.trim())).filter((v) => (allowed as readonly string[]).includes(v)),
    ),
  ];
  return out.length > 0 ? (out as T[number][]) : undefined;
}

/**
 * `/cards?q=&domain=&page=…` 쿼리스트링 → 목록 상태.
 * 알 수 없는 값은 조용히 무시한다(주소를 손으로 고쳐도 목록이 깨지지 않게).
 */
export function parseCardView(sp: URLSearchParams): CardView {
  const q = sp.get("q")?.trim() || undefined;

  const cost = [
    ...new Set(
      sp
        .getAll("cost")
        .flatMap((v) => v.split(","))
        .map((v) => v.trim())
        .filter((v) => v !== "" && Number.isFinite(Number(v)))
        .map(Number),
    ),
  ];

  const pageRaw = Number(sp.get("page"));
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;

  const sortRaw = sp.get("sort") ?? "";
  const sort = (CARD_SORT_KEYS as readonly string[]).includes(sortRaw)
    ? (sortRaw as CardSortKey)
    : "cost";
  const dir = sp.get("dir") === "desc" ? "desc" : "asc";
  const priceRaw = sp.get("price");
  const price: PriceMode | undefined = priceRaw === "kr" || priceRaw === "en" ? priceRaw : undefined;

  return {
    query: {
      q,
      domain: pickMany(sp, "domain", CARD_DOMAIN_FILTER_SLUGS),
      type: pickMany(sp, "type", CARD_TYPE_SLUGS),
      rarity: pickMany(sp, "rarity", CARD_RARITY_SLUGS),
      cost: cost.length > 0 ? cost : undefined,
      setCode: pickMany(sp, "setCode", CARD_SET_CODES, (v) => v.toUpperCase()),
    },
    page,
    sort,
    dir,
    ...(price ? { price } : {}),
  };
}

/** 그 사이트 언어의 기본 가격 보기 — 한국 사이트 기본은 한글판(국내 샵 시세), 영문판(/en)은 영문판(해외 시세). */
export function defaultPriceMode(lang: "ko" | "en"): PriceMode {
  return lang === "en" ? "en" : "kr";
}

/** 목록 상태 → `/cards?...` 주소 (기본값은 주소에서 생략). */
export function cardViewHref(view: CardView, lang: "ko" | "en" = "ko"): string {
  const sp = new URLSearchParams();
  const { query, page, sort, dir, price } = view;
  if (query.q) sp.set("q", query.q);
  for (const k of ["domain", "type", "rarity", "cost", "setCode"] as const) {
    const v = query[k];
    if (Array.isArray(v) && v.length > 0) sp.set(k, v.join(","));
  }
  if (sort !== "cost") sp.set("sort", sort);
  if (dir !== "asc") sp.set("dir", dir);
  if (price && price !== defaultPriceMode(lang)) sp.set("price", price);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  const base = lang === "en" ? "/en/cards" : "/cards";
  return qs ? `${base}?${qs}` : base;
}

import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  type Card,
  type CardDataSource,
  type CardDomain,
  type CardLocalizedText,
  type CardPrinting,
  type CardRarity,
  type CardSearchQuery,
  type CardSupertype,
  type CardType,
  CARD_DOMAIN_SLUGS,
  CARD_RARITY_SLUGS,
  CARD_SET_CODES,
  CARD_TYPE_SLUGS,
} from "@/lib/types/card";
import { CARD_DOMAINS } from "@/lib/constants";
import { isBanned, BAN_TAG } from "@/lib/cards/banned";
import { applyCardQuery, computeCardFacets, type CardFacets } from "@/lib/cards/query";
import { getRiotContent } from "@/lib/riot/content";
import type { RiotCard as RiotApiCard } from "@/lib/riot/normalize";

/** 카드 DB 에 담을 세트 화이트리스트 (constants.CARD_SETS). 그 외 세트 카드는 로드 시 제외. */
const SUPPORTED_SETS = new Set<string>(CARD_SET_CODES);

/**
 * 카드 데이터 접근 계층 (어댑터 패턴).
 *
 * ┌─ ICardService ............ 상위(페이지/라우트)가 의존하는 유일한 추상 (SOLID: DIP)
 * ├─ OpenSourceCardService ... 현재 사용. playriftbound.com 공식 카드 갤러리 + 로컬 JSON 스냅샷 폴백
 * ├─ OfficialRiotCardService . 라이엇 공식 콘텐츠 API(riftbound-content-v1). 전 세트 원문은 /cards/official
 * └─ getCardService() ........ NEXT_PUBLIC_DATA_SOURCE 로 구현체를 선택하는 팩토리
 *
 * 소스를 바꿔도 상위 코드는 그대로 — 환경변수 한 줄(NEXT_PUBLIC_DATA_SOURCE=official-riot)만 바꾼다.
 */

const DEFAULT_REVALIDATE = 60 * 60 * 24; // 24h

// ════════════════════════════════════════════════════════════════════
//  에러 타입
// ════════════════════════════════════════════════════════════════════

/**
 * 카드 서비스 계층에서 발생한 오류.
 * 상위에서 `instanceof CardServiceError` 로 잡아 빈 상태/에러 UI 를 판단한다.
 */
export class CardServiceError extends Error {
  constructor(
    message: string,
    /** 원인 오류(네트워크 예외, 파싱 실패 등). */
    readonly cause?: unknown,
  ) {
    super(message);
    this.name = "CardServiceError";
  }
}

// ════════════════════════════════════════════════════════════════════
//  인터페이스
// ════════════════════════════════════════════════════════════════════

export interface ICardService {
  /** 전체 카드 목록. (내부적으로 캐시 가능) */
  getAllCards(): Promise<Card[]>;
  /** id 로 단건 조회. 없으면 null. */
  getCardById(id: string): Promise<Card | null>;
  /** 질의 조건으로 필터링된 목록. */
  searchCards(query: CardSearchQuery): Promise<Card[]>;
}

// ════════════════════════════════════════════════════════════════════
//  공통 검색 로직 — 브라우저(정적 /cards 필터)와 같은 규칙을 쓰도록 lib/cards/query 로 이동
// ════════════════════════════════════════════════════════════════════

export {
  applyCardQuery,
  computeCardFacets,
  matchesCardText,
  FACET_COST_MAX,
  type CardFacets,
} from "@/lib/cards/query";

/** 필터 패널의 분포 집계 (서버 어댑터 기준). 클라이언트는 computeCardFacets 를 직접 쓴다. */
export async function getCardFacets(query: CardSearchQuery): Promise<CardFacets> {
  const all = await getCardService().getAllCards();
  return computeCardFacets(all, { ...query, limit: undefined, offset: undefined });
}

// ════════════════════════════════════════════════════════════════════
//  정규화 헬퍼 (원본 어휘 → 앱 슬러그)
// ════════════════════════════════════════════════════════════════════

function normalizeType(type: string | undefined, supertype: string | undefined): CardType {
  const s = (type ?? "").toLowerCase();
  // 레전드는 챔피언 태그가 붙어 있어도 레전드다 (레전드는 위력이 없음).
  if (s.includes("legend")) return "legend";
  if ((supertype ?? "").toLowerCase() === "champion") return "champion";
  return CARD_TYPE_SLUGS.find((slug) => s.includes(slug)) ?? "unit";
}

function normalizeSupertype(supertype: string | undefined): CardSupertype {
  const s = (supertype ?? "").toLowerCase();
  if (s === "champion") return "champion";
  if (s === "signature") return "signature";
  if (s === "token") return "token";
  return null;
}

function normalizeRarity(rarity: string | undefined): CardRarity {
  const s = (rarity ?? "").toLowerCase().trim();
  return CARD_RARITY_SLUGS.find((slug) => s === slug) ?? (s || "common");
}

/** "Fury" / "red" / "R" / "fury" 등 다양한 표기를 영역 슬러그로. "Colorless" 는 매칭 안 됨(무색). */
const DOMAIN_LOOKUP: Map<string, CardDomain> = (() => {
  const m = new Map<string, CardDomain>();
  for (const d of CARD_DOMAINS) {
    m.set(d.slug, d.slug);
    m.set(d.en.toLowerCase(), d.slug);
    m.set(d.short.toLowerCase(), d.slug);
  }
  const colorAlias: Record<string, CardDomain> = {
    red: "fury",
    green: "calm",
    blue: "mind",
    orange: "body",
    purple: "chaos",
    yellow: "order",
  };
  for (const [k, v] of Object.entries(colorAlias)) m.set(k, v);
  return m;
})();

function normalizeDomains(domains: string[] | undefined): CardDomain[] {
  const out = new Set<CardDomain>();
  for (const c of domains ?? []) {
    const slug = DOMAIN_LOOKUP.get(String(c).toLowerCase());
    if (slug) out.add(slug);
  }
  return [...out];
}

// ════════════════════════════════════════════════════════════════════
//  OpenSourceCardService — playriftbound.com 공식 카드 갤러리 (현재 사용)
// ════════════════════════════════════════════════════════════════════
//
//  https://playriftbound.com/{locale}/card-gallery/  (Riot 공식 사이트, Next.js SSR)
//   - 인증 불필요. 별도 REST API 없이 페이지 HTML의 `__NEXT_DATA__` 에 전체 카드가 내려온다
//     (`prefetchAll:true`) — locale 당 GET 1회로 지원 세트(1~5탄: OGN·OGS·SFD·UNL·VEN·RAD) 전량 획득.
//   - **`ko-kr` 로케일이 실제로 한글 카드명·룰텍스트·카드 이미지를 준다** (1~2탄 OGN·OGS·SFD 만 공식 한글화됨).
//     3~5탄은 ko-kr 갤러리도 영문 그대로라 `HANGUL_RE` 로 걸러 ko 없이 영문으로 폴백한다.
//     `en-us` 로 canonical 영문을 같은 id 로 함께 받아 매칭한다.
//   - 이미지는 Riot 공식 CDN(cmsassets.rgpub.io) URL, 한글 로케일은 실제 한글 인쇄 이미지(고해상도).

export interface OpenSourceCardServiceConfig {
  /** 카드 갤러리 베이스 URL. 기본: `https://playriftbound.com`. */
  endpoint?: string;
  /** 엔드포인트 실패 시 읽을 로컬 JSON 스냅샷의 절대 경로. */
  localFallbackPath?: string;
  /** Next.js fetch 재검증 주기(초). 기본 24시간. */
  revalidateSeconds?: number;
}

/** 아이콘 등 `{id, label}` 형태 참조값. */
interface PbRef {
  id: string;
  label?: string;
}

/**
 * playriftbound.com `card-gallery` 블레이드의 카드 1건(`__NEXT_DATA__` 임베드).
 * 필드명이 바뀌거나 다른 소스로 갈아탈 때 수정 지점은 이 타입 + `mapPlayriftboundCard` 딱 두 곳.
 */
interface PbRawCard {
  id: string;
  collectorNumber?: number;
  name: string;
  subtitle?: string;
  set?: { value?: { id?: string } };
  cardType?: { type?: PbRef[]; superType?: PbRef[] };
  publicCode?: string;
  rarity?: { value?: { id?: string } };
  domain?: { values?: PbRef[] };
  cardImage?: { url?: string };
  orientation?: string;
  illustrator?: { values?: { label?: string }[] };
  text?: { richText?: { body?: string } };
  energy?: { value?: { id?: number } };
  might?: { value?: { id?: number } };
  tags?: { tags?: string[] };
}

interface PbGalleryData {
  cards: PbRawCard[];
  /** 세트 코드 → 정규 최대 수집번호. 이보다 큰 수집번호 = 오버넘버드. */
  setMax: Record<string, number>;
}

/** 로컬 폴백 스냅샷 형태 (locale 별 원본 그대로 저장). */
interface PbSnapshot {
  en: PbRawCard[];
  ko: PbRawCard[];
  setMax: Record<string, number>;
}

/**
 * playriftbound 레전드 카드는 `name` 에 칭호(예: "Daughter of the Void")만 오고 챔피언 본명은
 * 안 준다 — 대신 `tags` 에 챔피언 영문명이 있다(스타터 레전드도 동일, `superType`에 champion
 * 이 섞여 있어도 마찬가지). 기존 Riftcodex 관례("챔피언 - 칭호", 스타터는 "(Starter)" 접미사)와
 * 맞춰 재구성해야 `tier-list.ts` 의 하드코딩된 `legendEn` 매칭이 깨지지 않는다.
 * 한글 챔피언명은 태그가 로케일 불문 영문 고정이라 별도로 챔피언 유닛 카드에서 찾아야 함
 * (→ `buildChampionKoMap`).
 */
function isLegendType(raw: PbRawCard): boolean {
  return (raw.cardType?.type ?? []).some((t) => t.id === "legend");
}

/** 챔피언 유닛 카드의 영문 이름 집합 — 레전드 태그에서 챔피언 본명을 고르는 데 쓴다. */
function buildChampionNameSet(enCards: PbRawCard[]): Set<string> {
  const names = new Set<string>();
  for (const c of enCards) {
    const isChampionUnit =
      (c.cardType?.type ?? []).some((t) => t.id === "unit") &&
      (c.cardType?.superType ?? []).some((t) => t.id === "champion");
    const n = c.name?.trim();
    if (isChampionUnit && n) names.add(n.toLowerCase());
  }
  return names;
}

/**
 * 레전드 태그에서 챔피언 본명을 고른다.
 * 1·2탄은 tags[0] 이 챔피언이었지만 3탄 이후는 종족·지역이 먼저 오는 카드가 있다
 * (Kennen: ["Yordle","Kennen"], Ziggs: ["Yordle","Ziggs"], Nasus: ["Dog","Shurima","Nasus"]).
 * 챔피언 유닛 이름과 일치하는 태그를 우선하고, 없으면 예전처럼 tags[0].
 */
function pickChampionTag(raw: PbRawCard, championNames: Set<string>): string | undefined {
  const tags = raw.tags?.tags ?? [];
  return tags.find((t) => championNames.has(String(t).trim().toLowerCase())) ?? tags[0];
}

/** 챔피언 영문 태그(예: "Kai'Sa") → 그 챔피언 유닛 카드의 한글명(예: "카이사"). */
function buildChampionKoMap(enCards: PbRawCard[], koById: Map<string, PbRawCard>): Map<string, string> {
  const map = new Map<string, string>();
  for (const c of enCards) {
    const isChampionUnit =
      (c.cardType?.type ?? []).some((t) => t.id === "unit") &&
      (c.cardType?.superType ?? []).some((t) => t.id === "champion");
    const nameEn = c.name?.trim();
    if (!isChampionUnit || !nameEn || map.has(nameEn)) continue;
    const nameKo = koById.get(c.id)?.name?.trim();
    if (nameKo && HANGUL_RE.test(nameKo)) map.set(nameEn, nameKo);
  }
  return map;
}

const PB_NEXT_DATA_RE = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/;
/** 한글 포함 여부 — 아직 번역 안 된 세트는 ko-kr 로케일도 영문 그대로라 이걸로 걸러낸다. */
const HANGUL_RE = /[가-힣]/;

/** richText(HTML) → 심볼 코드(`:rb_*:`)는 보존한 평문. */
function stripHtml(html: string | undefined | null): string {
  if (!html) return "";
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p[^>]*>/gi, "\n\n")
    // 3탄 이후 카드에 있는 목록(<ul><li>…</li></ul>) — 항목마다 줄을 바꿔 한 줄로 붙지 않게 한다.
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<\/li>/gi, "")
    .replace(/<\/ul>\s*<p[^>]*>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    // 3탄 이후 카드에 있는 "[Empowered][&gt;]" 같은 화살표 — 라이엇 공식 API 원문([Empowered][>])과 같은 모양으로.
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

/** 카드 1건의 `__NEXT_DATA__` 페이지에서 `card-gallery` 블레이드를 뽑아 카드+세트 정보를 반환. */
function parsePbGalleryHtml(html: string, supportedSets: Set<string>): PbGalleryData {
  const match = PB_NEXT_DATA_RE.exec(html);
  if (!match) throw new CardServiceError("카드 갤러리 __NEXT_DATA__ 를 찾지 못함");

  let data: unknown;
  try {
    data = JSON.parse(match[1]);
  } catch (err) {
    throw new CardServiceError("카드 갤러리 __NEXT_DATA__ JSON 파싱 실패", err);
  }

  const blades = (data as { props?: { pageProps?: { page?: { blades?: unknown[] } } } })?.props?.pageProps?.page
    ?.blades;
  const gallery = Array.isArray(blades)
    ? (blades.find((b) => (b as { fragmentId?: string }).fragmentId === "card-gallery") as
        | {
            cards?: { items?: PbRawCard[] };
            sets?: { items?: { id?: string; collectorNumberMax?: number }[] };
          }
        | undefined)
    : undefined;

  const cards = (gallery?.cards?.items ?? []).filter((c) =>
    supportedSets.has(String(c.set?.value?.id ?? "").toUpperCase()),
  );
  const setMax: Record<string, number> = {};
  for (const s of gallery?.sets?.items ?? []) {
    if (s.id) setMax[String(s.id).toUpperCase()] = Number(s.collectorNumberMax) || 0;
  }
  return { cards, setMax };
}

async function fetchPbGallery(
  base: string,
  locale: "ko-kr" | "en-us",
  revalidateSeconds: number,
): Promise<PbGalleryData> {
  const url = `${base}/${locale}/card-gallery/`;
  let res: Response;
  try {
    res = await fetch(url, {
      next: { revalidate: revalidateSeconds, tags: ["cards"] },
      signal: AbortSignal.timeout(15_000),
    });
  } catch (err) {
    throw new CardServiceError(`카드 갤러리 네트워크 오류: ${url}`, err);
  }
  if (!res.ok) throw new CardServiceError(`카드 갤러리 ${res.status} ${res.statusText}: ${url}`);

  const html = await res.text();
  return parsePbGalleryHtml(html, SUPPORTED_SETS);
}

// ── 카드명 — 100% 라이엇 공식 한글 갤러리(ko-kr) 값만 쓴다 ──────────────
//
//  예전에는 리프트나루 번역(data/cards-ko.json)으로 야스오·징크스 6장을 덮어썼는데,
//  공식 ko 갤러리가 같은 카드를 다른 이름(예: "야스오 - 회한")으로 주면서 한 카드가 두 이름으로
//  보이는 문제가 있었다. 이제 공식 값만 쓰고, 공식 한글이 없는 카드(시그니처 변형 등)는
//  영문으로 폴백한다.

/** 이형(Alternate Art / Signature / Overnumbered …) 접미사를 뗀 소문자 이름 = 묶음 키. */
function baseNameKey(name: string): string {
  return name
    .replace(/\s*\([^)]*\)\s*$/, "")
    .trim()
    .toLowerCase();
}

/** 룰 텍스트의 심볼 코드(:rb_xxx:)를 읽기 쉬운 형태로. 로케일별 어휘. */
const RUNE_WORDS: Record<"ko" | "en", Record<string, string>> = {
  ko: { fury: "분노", calm: "평정", mind: "정신", body: "신체", chaos: "혼돈", order: "질서", rainbow: "무지개" },
  en: { fury: "Fury", calm: "Calm", mind: "Mind", body: "Body", chaos: "Chaos", order: "Order", rainbow: "Any" },
};
const SYMBOL_WORDS: Record<"ko" | "en", Record<string, string>> = {
  ko: { rb_exhaust: "[탈진]", rb_might: "위력", rb_power: "힘", rb_recycle: "[재활용]" },
  en: { rb_exhaust: "[Exhaust]", rb_might: "Might", rb_power: "Power", rb_recycle: "[Recycle]" },
};
function humanizeSymbols(text: string, locale: "ko" | "en" = "ko"): string {
  const runes = RUNE_WORDS[locale];
  const words = SYMBOL_WORDS[locale];
  const runeLabel = locale === "ko" ? (c: string) => `[${c} 룬]` : (c: string) => `[${c} Rune]`;
  return text
    .replace(/:rb_energy_(\d+):/g, "($1)") // 에너지 비용
    .replace(/:rb_rune_(\w+):/g, (_m, c: string) => runeLabel(runes[c] ?? c))
    .replace(/:(rb_\w+):/g, (_m, code: string) => words[code] ?? `[${code.replace(/^rb_/, "")}]`);
}

function cleanText(plain: string | undefined | null, locale: "ko" | "en" = "en"): string {
  const t = (plain ?? "").trim();
  if (t === "") return "";
  return humanizeSymbols(t, locale);
}

function fullNameOf(name: string, subtitle: string | undefined): string {
  return subtitle ? `${name} - ${subtitle}` : name;
}

/** 이 인쇄판이 어떤 트리트먼트인지 (playriftbound 는 명시 플래그가 없어 규칙으로 판정). */
function treatmentOfPb(raw: PbRawCard, setMax: number | undefined): CardPrinting["treatment"] {
  const superIds = (raw.cardType?.superType ?? []).map((t) => t.id);
  if (superIds.includes("signature")) return "signature";

  // 수집번호 뒤 "*" = 시그니처(Signature) 인쇄판 (예: SFD-227*/221).
  // 오버넘버드 숫자(222~251)에도 붙으므로 오버넘버드 판정보다 먼저 본다.
  const suffix = /^[A-Z]+-\d+([a-z]|\*)\//.exec(raw.publicCode ?? "")?.[1];
  if (suffix === "*") return "signature";

  const num = raw.collectorNumber ?? null;
  if (setMax != null && num != null && num > setMax) return "overnumbered";

  if (suffix) return "alt_art";

  if ((raw.rarity?.value?.id ?? "") === "showcase") return "showcase";
  return "base";
}

function toPrintingPb(raw: PbRawCard, treatment: CardPrinting["treatment"]): CardPrinting {
  return {
    id: raw.id,
    treatment,
    rarity: raw.rarity?.value?.id || "common",
    collectorNumber: raw.collectorNumber != null ? String(raw.collectorNumber) : null,
    imageUrl: raw.cardImage?.url ?? null,
    isBase: treatment === "base",
  };
}

/**
 * playriftbound 카드(인쇄판 1건, en/ko 로케일 쌍) → 앱 도메인 모델.
 * 이 단계에서는 인쇄판 하나만 담긴다. `groupCards()` 가 같은 카드의 인쇄판들을 묶는다.
 *
 * ─ 이미지 정책 ─
 *   `localization.ko.imageUrl` 은 **실제 한글 인쇄 카드 이미지**(playriftbound ko-kr, 고해상도).
 *   대표 `imageUrl`/`localization.en.imageUrl` 은 영문 이미지. `<LocalizedCard>` 는 한글 이미지가
 *   있으면 그걸 그대로 보여주고, 없을 때만 영문 이미지 위에 텍스트를 얹는 기존 오버레이로 폴백한다.
 */
function mapPlayriftboundCard(
  enRaw: PbRawCard,
  koRaw: PbRawCard | undefined,
  setMax: number | undefined,
  championKoByEn: Map<string, string>,
  championNames: Set<string>,
): Card {
  const legend = isLegendType(enRaw);
  const championTag = legend ? pickChampionTag(enRaw, championNames) : enRaw.tags?.tags?.[0];

  let nameEn = enRaw.name?.trim() || enRaw.id;
  let subtitleEn = enRaw.subtitle;
  if (legend && championTag && nameEn) {
    subtitleEn = subtitleEn ? `${nameEn} (${subtitleEn})` : nameEn;
    nameEn = championTag;
  }
  const fullEn = fullNameOf(nameEn, subtitleEn);

  const textEn = cleanText(stripHtml(enRaw.text?.richText?.body), "en");
  const imageEn = enRaw.cardImage?.url ?? null;
  const imageKo = koRaw?.cardImage?.url ?? imageEn;
  const en = { name: fullEn, text: textEn, imageUrl: imageEn };

  let koLoc: CardLocalizedText | undefined;
  if (koRaw) {
    let nameKo = koRaw.name?.trim();
    let subtitleKo = koRaw.subtitle;
    const championKo = championTag ? championKoByEn.get(championTag) : undefined;
    // 아직 한글화 안 된 세트(3~5탄)는 ko-kr 갤러리도 영문 그대로다. 챔피언 한글명은 1·2탄
    // 카드에서 가져온 것이라 그대로 끼워 넣으면 "에코 - Boy Who Shattered Time" 처럼 섞인다.
    // ko 이름·부제에 한글이 있을 때(한글화된 세트)만 챔피언 한글명으로 바꿔 준다.
    const koLocalized = HANGUL_RE.test(`${nameKo ?? ""} ${subtitleKo ?? ""}`);
    if (legend && championKo && nameKo && koLocalized) {
      subtitleKo = subtitleKo ? `${nameKo} (${subtitleKo})` : nameKo;
      nameKo = championKo;
    }
    const fullKo = nameKo ? fullNameOf(nameKo, subtitleKo) : undefined;
    const textKo = cleanText(stripHtml(koRaw.text?.richText?.body), "ko");
    // 아직 공식 한글화가 안 된 세트는 ko-kr 로케일도 이름·텍스트가 영문 그대로 내려온다
    // (UI 라벨만 한글). 그런 경우 ko 를 채우지 않아야 en 으로 자연히 폴백된다.
    if (fullKo && HANGUL_RE.test(fullKo)) koLoc = { name: fullKo, text: textKo || textEn, imageUrl: imageKo };
  }

  const typeIds = enRaw.cardType?.type ?? [];
  const superIds = enRaw.cardType?.superType ?? [];
  const treatment = treatmentOfPb(enRaw, setMax);

  return {
    id: enRaw.id,
    setCode: String(enRaw.set?.value?.id ?? "UNKNOWN").toUpperCase(),
    collectorNumber: enRaw.collectorNumber != null ? String(enRaw.collectorNumber) : null,
    name: koLoc?.name ?? en.name,
    text: koLoc?.text ?? en.text,
    cost: enRaw.energy?.value?.id ?? null,
    power: enRaw.might?.value?.id ?? null,
    toughness: null,
    type: normalizeType(typeIds[0]?.id, superIds[0]?.id),
    supertype: normalizeSupertype(superIds[0]?.id),
    orientation: enRaw.orientation === "landscape" ? "landscape" : "portrait",
    subtypes: isBanned(enRaw.id) ? [BAN_TAG, ...(enRaw.tags?.tags ?? [])] : (enRaw.tags?.tags ?? []),
    domains: normalizeDomains((enRaw.domain?.values ?? []).map((d) => d.id)),
    rarity: normalizeRarity(enRaw.rarity?.value?.id),
    imageUrl: imageEn,
    artist: enRaw.illustrator?.values?.[0]?.label ?? null,
    localization: { en, ...(koLoc ? { ko: koLoc } : {}) },
    source: "opensource",
    printings: [toPrintingPb(enRaw, treatment)],
  };
}

const TREATMENT_ORDER: Record<CardPrinting["treatment"], number> = {
  base: 0,
  alt_art: 1,
  showcase: 2,
  signature: 3,
  overnumbered: 4,
  promo: 5,
};

/**
 * 같은 카드의 여러 인쇄판(기본 + 얼터아트/시그니처/오버넘버드/프로모)을 하나로 묶는다.
 * 대표(기본) 카드를 반환하고, 모든 인쇄판을 `printings` 에 담는다.
 */
function groupCards(cards: Card[]): Card[] {
  const groups = new Map<string, Card[]>();
  for (const c of cards) {
    const key = `${c.setCode}::${baseNameKey(c.localization.en.name)}`;
    const arr = groups.get(key);
    if (arr) arr.push(c);
    else groups.set(key, [c]);
  }

  const out: Card[] = [];
  for (const members of groups.values()) {
    const printings = members
      .flatMap((m) => m.printings)
      .sort(
        (a, b) =>
          TREATMENT_ORDER[a.treatment] - TREATMENT_ORDER[b.treatment] ||
          (Number(a.collectorNumber) || 0) - (Number(b.collectorNumber) || 0),
      );

    // 대표 = 기본 인쇄판을 가진 멤버 → 한글이 있는 멤버 → 첫 멤버.
    // (시그니처·오버넘버드만 있는 묶음은 공식 한글이 한쪽에만 있을 수 있어 한글을 우선한다.)
    const base =
      members.find((m) => m.printings.some((p) => p.isBase)) ??
      [...members].sort(
        (a, b) =>
          Number(!a.localization.ko) - Number(!b.localization.ko) ||
          (Number(a.collectorNumber) || 0) - (Number(b.collectorNumber) || 0),
      )[0];

    // 진짜 "base" 트리트먼트가 없는 카드(시그니처 단독 인쇄 등) — 대표로 고른 인쇄판을 표시용 기본으로 취급
    if (!printings.some((p) => p.isBase)) {
      const rep = printings.find((p) => p.id === base.printings[0]?.id);
      if (rep) rep.isBase = true;
    }

    // 대표에 한글이 없으면 같은 카드의 다른 인쇄판 한글을 빌려 온다(제목·룰텍스트).
    // 빌려 올 때는 표시용 대표 name·text 도 함께 바꿔야 한글 로케일에서 영문이 섞이지 않는다.
    const koSibling = base.localization.ko ? undefined : members.map((m) => m.localization.ko).find(Boolean);
    const koUsed = base.localization.ko ?? koSibling;
    out.push({
      ...base,
      name: koUsed?.name ?? base.name,
      text: koUsed?.text ?? base.text,
      ...(koSibling ? { localization: { ...base.localization, ko: koSibling } } : {}),
      printings,
    });
  }
  return out;
}

export class OpenSourceCardService implements ICardService {
  private readonly config: Required<Pick<OpenSourceCardServiceConfig, "revalidateSeconds">> &
    OpenSourceCardServiceConfig;

  /** getAllCards 결과 메모이즈 (요청마다 fetch/파일읽기 반복 방지). */
  private cache: Promise<Card[]> | null = null;

  constructor(config: OpenSourceCardServiceConfig = {}) {
    this.config = {
      revalidateSeconds: DEFAULT_REVALIDATE,
      ...config,
    };
  }

  async getAllCards(): Promise<Card[]> {
    if (!this.cache) {
      this.cache = this.load().catch((err) => {
        this.cache = null; // 실패는 캐시하지 않음 → 다음 요청에서 재시도
        throw err;
      });
    }
    return this.cache;
  }

  async getCardById(id: string): Promise<Card | null> {
    const all = await this.getAllCards();
    // 대표 id 또는 변형 인쇄판 id 로도 찾을 수 있게
    return (
      all.find((c) => c.id === id) ??
      all.find((c) => c.printings.some((p) => p.id === id)) ??
      null
    );
  }

  async searchCards(query: CardSearchQuery): Promise<Card[]> {
    const all = await this.getAllCards();
    return applyCardQuery(all, query);
  }

  // ── 내부: 원격 → (실패 시) 로컬 순으로 로드 ──────────────────

  private async load(): Promise<Card[]> {
    const errors: unknown[] = [];

    if (this.config.endpoint) {
      try {
        const cards = await this.fetchAllRemote(this.config.endpoint);
        if (cards.length > 0) return cards;
        errors.push(new Error("원격 응답에 카드가 없음"));
      } catch (err) {
        errors.push(err);
        console.warn("[cardService] playriftbound 로드 실패, 로컬 스냅샷으로 폴백:", err);
      }
    }

    if (this.config.localFallbackPath) {
      try {
        return await this.readLocal(this.config.localFallbackPath);
      } catch (err) {
        errors.push(err);
      }
    }

    throw new CardServiceError(
      "카드 데이터를 어느 소스에서도 불러오지 못했습니다 (endpoint/localFallbackPath 확인).",
      errors,
    );
  }

  /** en-us + ko-kr 갤러리를 각 1회 받아 id 로 합친다 (playriftbound 는 SSR 로 전 카드가 한 페이지에 옴). */
  private async fetchAllRemote(base: string): Promise<Card[]> {
    const [en, koGallery] = await Promise.all([
      fetchPbGallery(base, "en-us", this.config.revalidateSeconds),
      fetchPbGallery(base, "ko-kr", this.config.revalidateSeconds),
    ]);

    const koById = new Map(koGallery.cards.map((c) => [c.id, c]));
    const championKo = buildChampionKoMap(en.cards, koById);
    const championNames = buildChampionNameSet(en.cards);
    const mapped = en.cards.map((raw) =>
      mapPlayriftboundCard(
        raw,
        koById.get(raw.id),
        en.setMax[String(raw.set?.value?.id ?? "").toUpperCase()],
        championKo,
        championNames,
      ),
    );

    return groupCards(mapped.filter((c) => SUPPORTED_SETS.has(c.setCode)));
  }

  private async readLocal(filePath: string): Promise<Card[]> {
    let text: string;
    try {
      text = await readFile(filePath, "utf8");
    } catch (err) {
      throw new CardServiceError(`로컬 카드 스냅샷 읽기 실패: ${filePath}`, err);
    }

    try {
      const snapshot = JSON.parse(text) as Partial<PbSnapshot>;
      const koById = new Map((snapshot.ko ?? []).map((c) => [c.id, c]));
      const setMax = snapshot.setMax ?? {};
      const championKo = buildChampionKoMap(snapshot.en ?? [], koById);
      const championNames = buildChampionNameSet(snapshot.en ?? []);
      const mapped = (snapshot.en ?? []).map((raw) =>
        mapPlayriftboundCard(
          raw,
          koById.get(raw.id),
          setMax[String(raw.set?.value?.id ?? "").toUpperCase()],
          championKo,
          championNames,
        ),
      );
      return groupCards(mapped.filter((c) => SUPPORTED_SETS.has(c.setCode)));
    } catch (err) {
      throw new CardServiceError(`로컬 카드 스냅샷 파싱 실패: ${filePath}`, err);
    }
  }
}

// ════════════════════════════════════════════════════════════════════
//  OfficialRiotCardService — 라이엇 공식 콘텐츠 API (riftbound-content-v1)
// ════════════════════════════════════════════════════════════════════

export interface OfficialRiotCardServiceConfig {
  /** Riot API 키 (서버 전용, RIOT_API_KEY). 비우면 스냅샷만 쓴다. */
  apiKey?: string;
  /** 콘텐츠 엔드포인트 베이스. 기본값은 아메리카 라우팅. */
  baseUrl?: string;
  /** 응답 로케일. 지금 베타는 "en" 만 200 을 준다. 한글화가 열리면 "ko_KR". */
  locale?: string;
  revalidateSeconds?: number;
}

/**
 * 라이엇 공식 콘텐츠 API 어댑터.
 *
 * ─ 범위
 *   한국어 카드 DB 의 기본 소스는 여전히 `OpenSourceCardService`(playriftbound ko-kr)다.
 *   이 어댑터는 공식 API 를 **카드 DB 스코프(CARD_SETS) 안에서** 같은 `Card` 모델로 바꿔 주는
 *   구현체로, `NEXT_PUBLIC_DATA_SOURCE=official-riot` 로 바꾸면 그대로 동작한다.
 *   공식 API 가 영문만 주므로 이 모드는 한국어 이름 없이 영문으로 뜬다(전체 세트 원문은
 *   `/cards/official` 화면과 `/api/riot/content` 라우트가 따로 보여준다).
 *
 * ─ 이미지
 *   라이엇 API 의 `media.url` 은 기준 호스트가 문서화되지 않아(2026-12 기준) 쓰지 않고,
 *   스냅샷을 만들 때 publicCode 로 맞춰 둔 공식 갤러리(cmsassets.rgpub.io) URL 을 쓴다.
 */
export class OfficialRiotCardService implements ICardService {
  private cache: Promise<Card[]> | null = null;

  constructor(private readonly config: OfficialRiotCardServiceConfig = {}) {}

  async getAllCards(): Promise<Card[]> {
    if (!this.cache) {
      this.cache = this.load().catch((err) => {
        this.cache = null; // 실패는 캐시하지 않음
        throw err;
      });
    }
    return this.cache;
  }

  async getCardById(id: string): Promise<Card | null> {
    const all = await this.getAllCards();
    return (
      all.find((c) => c.id === id) ??
      all.find((c) => c.printings.some((p) => p.id === id)) ??
      null
    );
  }

  async searchCards(query: CardSearchQuery): Promise<Card[]> {
    return applyCardQuery(await this.getAllCards(), query);
  }

  private async load(): Promise<Card[]> {
    const { content } = await getRiotContent();
    const mapped = content.sets
      .filter((s) => SUPPORTED_SETS.has(s.code))
      .flatMap((set) => set.cards.map(mapRiotCard));

    if (mapped.length === 0) {
      throw new CardServiceError(
        "공식 API·스냅샷 모두에서 카드를 받지 못했습니다 (RIOT_API_KEY 와 data/riot-content.json 확인).",
      );
    }
    return groupCards(mapped);
  }
}

/** 공식 API recordType → 인쇄판 트리트먼트. */
function treatmentOfRiot(card: RiotApiCard): CardPrinting["treatment"] {
  const rec = card.recordTypes.join(" ").toLowerCase();
  if (rec.includes("signature")) return "signature";
  if (rec.includes("overnumber")) return "overnumbered";
  if (rec.includes("alt")) return "alt_art";
  if (card.rarity === "showcase") return "showcase";
  return "base";
}

/** 공식 API 카드 1건 → 앱 도메인 모델(인쇄판 1개). 언어는 영문 하나뿐이다. */
function mapRiotCard(card: RiotApiCard): Card {
  const treatment = treatmentOfRiot(card);
  const en = {
    name: card.fullName,
    text: card.text,
    ...(card.flavor ? { flavor: card.flavor } : {}),
    imageUrl: card.imageUrl,
  };

  return {
    id: card.publicCode,
    setCode: card.setCode,
    collectorNumber: card.collectorNumber != null ? String(card.collectorNumber) : null,
    name: en.name,
    text: en.text,
    cost: card.cost,
    power: card.might,
    toughness: null,
    type: normalizeType(card.types[0], card.superTypes[0]),
    supertype: normalizeSupertype(
      card.superTypes.find((s) => s === "champion" || s === "signature" || s === "token") ??
        card.superTypes[0],
    ),
    orientation: card.orientation,
    subtypes: card.tags,
    domains: normalizeDomains(card.domains),
    rarity: normalizeRarity(card.rarity),
    imageUrl: card.imageUrl,
    artist: null,
    localization: { en },
    source: "official-riot",
    printings: [
      {
        id: card.id,
        treatment,
        rarity: card.rarity || "common",
        collectorNumber: card.collectorNumber != null ? String(card.collectorNumber) : null,
        imageUrl: card.imageUrl,
        isBase: treatment === "base",
      },
    ],
  };
}

// ════════════════════════════════════════════════════════════════════
//  팩토리 — 환경변수로 구현체 선택
// ════════════════════════════════════════════════════════════════════

let singleton: { source: CardDataSource; service: ICardService } | null = null;

/** NEXT_PUBLIC_DATA_SOURCE 값을 안전하게 파싱 (기본: opensource). */
export function resolveDataSource(): CardDataSource {
  const raw = process.env.NEXT_PUBLIC_DATA_SOURCE?.trim();
  return raw === "official-riot" ? "official-riot" : "opensource";
}

/** 지정한 소스의 서비스 인스턴스를 새로 만든다(테스트/특수 목적). */
export function createCardService(source: CardDataSource = resolveDataSource()): ICardService {
  switch (source) {
    case "official-riot":
      return new OfficialRiotCardService({
        apiKey: process.env.RIOT_API_KEY,
        locale: process.env.RIOT_CONTENT_LOCALE,
      });
    case "opensource":
    default:
      return new OpenSourceCardService({
        endpoint: process.env.OPENSOURCE_CARDS_ENDPOINT ?? "https://playriftbound.com",
        localFallbackPath: path.join(process.cwd(), "data", "cards.json"),
      });
  }
}

/**
 * 앱 전역에서 쓰는 카드 서비스.
 * 소스가 그대로면 인스턴스를 재사용해 in-memory 캐시를 살린다.
 */
export function getCardService(): ICardService {
  const source = resolveDataSource();
  if (!singleton || singleton.source !== source) {
    singleton = { source, service: createCardService(source) };
  }
  return singleton.service;
}

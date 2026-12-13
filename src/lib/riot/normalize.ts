/**
 * 라이엇 공식 콘텐츠 API 응답 → 앱 모델 정규화 (순수 함수).
 *
 * `server-only` 를 붙이지 않는다 — 동기화 스크립트(`scripts/sync-riot-content.ts`)와
 * 테스트가 이 파일을 그대로 import 해서 같은 규칙을 쓴다.
 */

/** 원본 DTO — 라이엇 문서 기준 + 실제 응답(2026-12, v1.5.21) 필드. */
export interface RiotRawCard {
  id: string;
  collectorNumber?: number;
  setId?: string;
  name?: string;
  subtitle?: string;
  description?: string;
  cardTypeIds?: string[];
  superTypeIds?: string[];
  recordType?: string[];
  domainIds?: string[];
  colors?: string[];
  rarityId?: string;
  stats?: { energy?: number; might?: number; mightBonus?: number; cost?: string; power?: string };
  flavorText?: string;
  tagIds?: string[];
  illustratorIds?: string[];
  orientation?: string;
  publicCode?: string;
  newUntil?: string;
  altText?: string;
  watcherText?: string;
  media?: { type?: string; url?: string; name?: string }[];
  availableInProductIds?: string[];
}

export interface RiotRawSet {
  id: string;
  name?: string;
  longName?: string;
  size?: number;
  cards?: RiotRawCard[];
}

export interface RiotRawContent {
  game?: string;
  version?: string;
  lastUpdated?: string;
  sets?: RiotRawSet[];
}

// ── 앱 모델 ────────────────────────────────────────────────────────

/** 카드 한 장 — 화면·API 가 그대로 쓰는 얇은 모델. */
export interface RiotCard {
  /** 라이엇 원본 id (`UNL-149a/219`). */
  id: string;
  /** 표기용 카드 번호 (`UNL-149a/219`). */
  publicCode: string;
  setCode: string;
  collectorNumber: number | null;
  name: string;
  subtitle: string;
  /** `name - subtitle` (부제 없으면 이름만). */
  fullName: string;
  /** cardTypeIds → ["unit"] 등. 원본이 비어 있으면 빈 배열(추측해서 채우지 않는다). */
  types: string[];
  superTypes: string[];
  recordTypes: string[];
  rarity: string;
  /** domainIds — "colorless" 는 무색이라 뺀다. */
  domains: string[];
  cost: number | null;
  might: number | null;
  /** mightBonus(장비·버프로 붙는 위력). */
  mightBonus: number | null;
  /** "C"·"CC" 같은 힘 표기 원문. */
  power: string | null;
  text: string;
  flavor: string;
  tags: string[];
  orientation: "portrait" | "landscape";
  /** 기본 인쇄판이 아니면 true (Alt Art·Overnumber·Signature·Special Alt). */
  isAlt: boolean;
  /** 카드 이미지 — playriftbound 공식 갤러리(cmsassets.rgpub.io)에서 publicCode 로 맞춘 값. 없으면 null. */
  imageUrl: string | null;
}

export interface RiotSet {
  code: string;
  /** 세트 짧은 이름 (`Unleashed`). */
  name: string;
  /** 세트 정식 이름 (`Origins`). */
  longName: string;
  /** 정규 수록 장수(변형 제외 기준, 라이엇 표기). */
  size: number;
  /** API 수록 카드 행 수(변형 포함). */
  cardCount: number;
  /** 기본 인쇄판 수. */
  baseCount: number;
  cards: RiotCard[];
}

export interface RiotContent {
  game: string;
  version: string;
  lastUpdated: string;
  locale: string;
  sets: RiotSet[];
}

export type RiotContentSource = "live" | "snapshot" | "empty";

export interface RiotContentResult {
  content: RiotContent;
  source: RiotContentSource;
  /** 라이브 호출 실패 사유(키 누락·HTTP 오류 등). 화면에는 "스냅샷" 배지만 보여준다. */
  warning?: string;
  /** 이 결과를 만든 시각(ISO). */
  fetchedAt: string;
}

// ── 정규화 ─────────────────────────────────────────────────────────

export function toRiotCard(raw: RiotRawCard, images: Record<string, string> = {}): RiotCard {
  const name = (raw.name ?? "").trim() || raw.id;
  const subtitle = (raw.subtitle ?? "").trim();
  const recordTypes = raw.recordType ?? [];
  const publicCode = raw.publicCode ?? raw.id;

  return {
    id: raw.id,
    publicCode,
    setCode: (raw.setId ?? publicCode.split("-")[0] ?? "").toUpperCase(),
    collectorNumber: typeof raw.collectorNumber === "number" ? raw.collectorNumber : null,
    name,
    subtitle,
    fullName: subtitle ? `${name} - ${subtitle}` : name,
    types: raw.cardTypeIds ?? [],
    superTypes: raw.superTypeIds ?? [],
    recordTypes,
    rarity: (raw.rarityId ?? "").trim(),
    domains: (raw.domainIds ?? []).filter((d) => d && d !== "colorless"),
    cost: raw.stats?.energy ?? null,
    might: raw.stats?.might ?? null,
    mightBonus: raw.stats?.mightBonus ?? null,
    power: raw.stats?.power?.trim() ? raw.stats.power.trim() : null,
    text: (raw.description ?? "").trim(),
    flavor: (raw.flavorText ?? "").trim(),
    tags: raw.tagIds ?? [],
    orientation: raw.orientation === "landscape" ? "landscape" : "portrait",
    isAlt: recordTypes.some((t) => t !== "Base"),
    imageUrl: images[publicCode] ?? null,
  };
}

export function toRiotSet(raw: RiotRawSet, images: Record<string, string> = {}): RiotSet {
  const code = String(raw.id ?? "").toUpperCase();
  const cards = (raw.cards ?? []).map((c) => toRiotCard({ ...c, setId: c.setId ?? code }, images));
  return {
    code,
    name: (raw.name ?? code).trim() || code,
    longName: (raw.longName ?? raw.name ?? code).trim() || code,
    size: Number(raw.size) || cards.length,
    cardCount: cards.length,
    baseCount: cards.filter((c) => !c.isAlt).length,
    cards,
  };
}

export function toRiotContent(
  raw: RiotRawContent,
  locale: string,
  images: Record<string, string> = {},
): RiotContent {
  return {
    game: raw.game ?? "riftbound",
    version: (raw.version ?? "").trim(),
    lastUpdated: (raw.lastUpdated ?? "").trim(),
    locale,
    sets: (raw.sets ?? []).map((s) => toRiotSet(s, images)),
  };
}

/** 화면·API 공용 요약(카드 목록 제외). */
export function summarizeRiotContent(content: RiotContent) {
  return {
    game: content.game,
    version: content.version,
    lastUpdated: content.lastUpdated,
    locale: content.locale,
    setCount: content.sets.length,
    cardCount: content.sets.reduce((n, s) => n + s.cardCount, 0),
    baseCount: content.sets.reduce((n, s) => n + s.baseCount, 0),
    sets: content.sets.map((s) => ({
      code: s.code,
      name: s.name,
      longName: s.longName,
      size: s.size,
      cardCount: s.cardCount,
      baseCount: s.baseCount,
    })),
  };
}

/**
 * 카드 정렬 — 기본 인쇄판 먼저, 같은 카드 안에서는 수집번호 순.
 * (변형 인쇄판은 목록 뒤쪽에 모아 둔다: 원문 확인용 목록이라 기본판이 먼저 보여야 한다.)
 */
export function sortRiotCards(cards: RiotCard[]): RiotCard[] {
  return [...cards].sort(
    (a, b) =>
      Number(a.isAlt) - Number(b.isAlt) ||
      (a.collectorNumber ?? 0) - (b.collectorNumber ?? 0) ||
      a.id.localeCompare(b.id, "en"),
  );
}

import type {
  MarketCardLanguage,
  MarketCondition,
  MarketGrade,
  MarketListingStatus,
  MarketListingType,
  MarketTradeMethod,
} from "@/lib/types/database";

/**
 * /market 개인 간(P2P) 카드 거래 게시판 공용 상수·표시 도우미.
 * 서버(API 라우트)와 브라우저 컴포넌트가 함께 쓴다. server-only 모듈을 import 하지 말 것.
 */

export const MARKET_DISCLAIMER =
  "riba.gg는 결제·배송·에스크로를 중개하지 않으며, 모든 거래·분쟁 책임은 당사자에게 있습니다.";

/** 감정 슬랩 등급 — DB CHECK(market_listings_grade_check)·zod enum 과 같은 목록. */
export const MARKET_GRADES = [
  "PSA 10",
  "PSA 9",
  "PSA 8",
  "BGS 10",
  "BGS 9.5",
  "BGS 9",
  "CGC 10",
  "CGC 9.5",
  "SGC 10",
  "SGC 9.5",
] as const satisfies readonly MarketGrade[];

/** 신고 탭의 신고 유형 — 관리자 확인용 분류. */
export const MARKET_REPORT_CATEGORIES: readonly {
  value: "fraud" | "fake" | "impersonation" | "other";
  label: string;
}[] = [
  { value: "fraud", label: "사기 의심" },
  { value: "fake", label: "허위 매물" },
  { value: "impersonation", label: "사칭·피싱 링크" },
  { value: "other", label: "기타" },
];

/** 신고 탭 상단에 남기는 짧은 경고 문구. */
export const MARKET_REPORT_NOTICE = "신고 내용은 관리자 확인용이며 공개되지 않습니다.";

/** 30만원 이상 고가 매물에 붙이는 짧은 주의 한 줄. */
export const MARKET_HIGH_PRICE_KRW = 300_000;

/** 매물 유효기간(일). DB 기본값 now() + interval '30 days' 와 맞춘다. */
export const MARKET_EXPIRY_DAYS = 30;

/** 한 계정이 동시에 올릴 수 있는 거래가능·예약중 매물 수. */
export const MARKET_MAX_ACTIVE_PER_USER = 30;

export const MARKET_TYPES: readonly { value: MarketListingType; label: string }[] = [
  { value: "sell", label: "팝니다" },
  { value: "buy", label: "삽니다" },
];

export const MARKET_CONDITIONS: readonly { value: MarketCondition; label: string; desc: string }[] = [
  { value: "M", label: "M", desc: "민트 · 개봉 안 함" },
  { value: "NM", label: "NM", desc: "거의 새것" },
  { value: "LP", label: "LP", desc: "약간 사용감" },
  { value: "MP", label: "MP", desc: "사용감 있음" },
  { value: "HP", label: "HP", desc: "많이 사용됨" },
];

export const MARKET_LANGUAGES: readonly { value: MarketCardLanguage; label: string }[] = [
  { value: "ko", label: "한글판" },
  { value: "en", label: "영문판" },
  { value: "other", label: "기타 언어" },
];

export const MARKET_TRADE_METHODS: readonly { value: MarketTradeMethod; label: string }[] = [
  { value: "both", label: "직거래·택배" },
  { value: "shipping", label: "택배만" },
  { value: "direct", label: "직거래만" },
];

export const MARKET_STATUSES: readonly { value: MarketListingStatus; label: string }[] = [
  { value: "active", label: "거래가능" },
  { value: "reserved", label: "예약중" },
  { value: "sold", label: "거래완료" },
  { value: "hidden", label: "숨김" },
];

export const MARKET_REPORT_REASONS = ["허위 매물", "사기 의심", "연락처 문제", "기타"] as const;

const CONDITION_LABEL = new Map(MARKET_CONDITIONS.map((c) => [c.value, c.desc]));
const LANGUAGE_LABEL = new Map(MARKET_LANGUAGES.map((l) => [l.value, l.label]));
const TRADE_LABEL = new Map(MARKET_TRADE_METHODS.map((t) => [t.value, t.label]));
const STATUS_LABEL = new Map(MARKET_STATUSES.map((s) => [s.value, s.label]));
const TYPE_LABEL = new Map(MARKET_TYPES.map((t) => [t.value, t.label]));

export function marketConditionLabel(v: MarketCondition): string {
  return CONDITION_LABEL.get(v) ?? v;
}
export function marketConditionShort(v: MarketCondition): string {
  if (v === "M") return "M";
  if (v === "NM") return "NM";
  if (v === "LP") return "LP";
  if (v === "MP") return "MP";
  return "HP";
}
export function marketLanguageLabel(v: MarketCardLanguage): string {
  return LANGUAGE_LABEL.get(v) ?? v;
}
export function marketTradeLabel(v: MarketTradeMethod): string {
  return TRADE_LABEL.get(v) ?? v;
}
export function marketStatusLabel(v: MarketListingStatus): string {
  return STATUS_LABEL.get(v) ?? v;
}
export function marketTypeLabel(v: MarketListingType): string {
  return TYPE_LABEL.get(v) ?? v;
}

/** 가격 표시. 0원은 나눔. */
export function formatMarketPrice(krw: number): string {
  if (!Number.isFinite(krw) || krw <= 0) return "나눔";
  return `${Math.round(krw).toLocaleString("ko-KR")}원`;
}

/** 카드 DB 표시용 코드: 세트-수집번호 3자리 (예: OGN-001). */
export function marketCardCode(setCode: string | null | undefined, collectorNumber: string | null | undefined): string {
  if (!setCode || !collectorNumber) return "";
  const n = String(collectorNumber).replace(/\D+/g, "");
  return n ? `${setCode}-${n.padStart(3, "0")}` : "";
}

/**
 * 연락처 링크 검증·정규화. https:// 주소만 허용하고 자격 증명(아이디·비밀번호)이 붙은
 * 주소, IP·localhost, 공백이 든 주소는 거절한다. (XSS·피싱 링크 차단)
 */
export function normalizeContactLink(raw: string): string | null {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!s || s.length > 350) return null;
  if (/\s/.test(s)) return null;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  if (u.username || u.password) return null;
  const host = u.hostname.toLowerCase();
  if (!host.includes(".")) return null;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return null;
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return null;
  return u.toString();
}

/** 오픈카톡 링크인지 (입력 안내용). */
export function isOpenKakaoLink(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === "open.kakao.com";
  } catch {
    return false;
  }
}

/**
 * 자유 검색어 정리: 카드 이름·코드에 쓸 수 있는 글자(유니코드 글자·숫자·공백·.·-)만 남긴다.
 * PostgREST or() 필터를 깨뜨리는 문자(쉼표·괄호·따옴표·%·\)와
 * Supabase 앞단 WAF 가 SQL 인젝션 패턴으로 막는 문자(' = 등)를 같이 없앤다.
 */
export function sanitizeMarketQuery(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/[^\p{L}\p{N}\s.\-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

/**
 * 목록 응답의 한 매물. API 와 화면이 같은 모양을 쓴다.
 * 내부 필드(user_id·report_count)는 응답에 넣지 않고, 보는 사람이 작성자인지만 is_owner 로 내려준다.
 */
export type MarketListingItem = {
  id: string;
  author_name: string;
  type: MarketListingType;
  card_id: string;
  card_name_ko: string;
  card_name_en: string;
  card_code: string;
  card_image_url: string | null;
  language: MarketCardLanguage;
  is_foil: boolean;
  condition: MarketCondition;
  price_krw: number;
  quantity: number;
  trade_method: MarketTradeMethod;
  region: string | null;
  contact_link: string;
  note: string | null;
  grade: MarketGrade | null;
  status: MarketListingStatus;
  is_owner: boolean;
  expires_at: string;
  created_at: string;
  updated_at: string;
};

export type MarketListResponse = {
  items: MarketListingItem[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  /** DB 테이블이 아직 없을 때 false. 화면은 준비 중 안내를 띄운다. */
  ready: boolean;
};

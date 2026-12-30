/**
 * /decks 유저 덱 레시피 공개 업로드 — 서버(API)와 브라우저 컴포넌트가 함께 쓰는 상수·타입.
 * server-only 모듈을 import 하지 말 것.
 */

/** 한 계정이 살려 둘 수 있는 활성 유저 덱 수 (BEFORE INSERT 트리거의 30개 상한과 맞춘다). */
export const COMMUNITY_DECK_MAX_PER_USER = 30;

/** 서로 다른 신고자 이 수에 도달하면 자동 숨김(hidden). */
export const COMMUNITY_DECK_HIDE_THRESHOLD = 3;

export const COMMUNITY_DECK_TITLE_MAX = 60;
export const COMMUNITY_DECK_DESC_MAX = 1000;

/** 신고 사유 — 화면의 고정 목록만 받는다. */
export const COMMUNITY_REPORT_REASONS = ["규정 위반", "도배·광고", "불쾌한 내용", "기타"] as const;

export const COMMUNITY_DECK_LIMIT_MESSAGE = `덱이 너무 많습니다. 최대 ${COMMUNITY_DECK_MAX_PER_USER}개까지 올릴 수 있습니다. 사용하지 않는 덱을 지우고 다시 시도해 주세요.`;

export const COMMUNITY_DECK_NOT_READY_MESSAGE = "유저 덱 게시판이 아직 준비 중입니다. 잠시 후 다시 시도해 주세요.";

/**
 * 자유 검색어 정리: 제목·작성자·메모에 쓸 수 있는 글자(유니코드 글자·숫자·공백·.·-)만 남긴다.
 * PostgREST or() 필터를 깨뜨리는 문자(쉼표·괄호·따옴표·%·\\)와
 * Supabase 앞단 WAF 가 SQL 인젝션 패턴으로 막는 문자(' = 등)를 같이 없앤다.
 */
export function sanitizeCommunityQuery(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/[^\p{L}\p{N}\s.\-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

/** 카드 ref(A299) → 미리보기·복사용 이름(en/ko)과 타입. 서버가 덱에 쓰인 카드만 골라 내려준다. */
export type CommunityCardInfo = { n: string; en?: string; ko?: string; t: string };

/** 전설 ref → 이름·아트·영역 (서버가 카드 DB에서 만드는 전설 색인). */
export type CommunityLegendInfo = {
  n: string;
  en: string;
  ko: string;
  img: string | null;
  domains: string[];
};

/** 유저 덱 1개 — API 응답·화면 공용. user_id·report_count 는 절대 밖으로 나가지 않는다. */
export type CommunityDeckItem = {
  id: string;
  author_name: string;
  title: string;
  description: string | null;
  deck_code: string;
  legend_code: string;
  legend_name: string | null;
  domains: string[];
  main_count: number;
  side_count: number;
  has_banned: boolean;
  like_count: number;
  status: "active" | "hidden";
  created_at: string;
  updated_at: string;
  is_owner: boolean;
  is_liked: boolean;
};

export type CommunityDeckLegendFacet = { code: string; count: number };

export type CommunityDeckListResponse = {
  items: CommunityDeckItem[];
  /** 응답에 들어 있는 덱들이 쓰는 카드 ref → 이름·타입 */
  cards: Record<string, CommunityCardInfo>;
  /** 활성 덱의 전설별 개수 (필터 칩) */
  legendFacets: CommunityDeckLegendFacet[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  /** DB 테이블이 아직 없을 때 false. 화면은 준비 중 안내를 띄운다. */
  ready: boolean;
};

export type CommunityDeckSort = "latest" | "likes";

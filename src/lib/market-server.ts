import "server-only";

import { z } from "zod";

import { MARKET_REPORT_REASONS, MARKET_STATUSES, normalizeContactLink, sanitizeMarketQuery, type MarketListingItem } from "@/lib/market";
import type {
  Database,
  MarketCardLanguage,
  MarketCondition,
  MarketListingStatus,
  MarketListingType,
  MarketTradeMethod,
} from "@/lib/types/database";

/**
 * /market API 서버 전용 스키마·파서.
 * 입력 검증은 여기서 한 번만 하고, API 라우트는 결과를 그대로 쓴다.
 */

const listingType = z.enum(["sell", "buy"], {
  errorMap: () => ({ message: "거래 종류는 팝니다 또는 삽니다만 고를 수 있습니다." }),
});
const cardLanguage = z.enum(["ko", "en", "other"], {
  errorMap: () => ({ message: "언어 값이 올바르지 않습니다." }),
});
const condition = z.enum(["M", "NM", "LP", "MP", "HP"], {
  errorMap: () => ({ message: "카드 상태는 M, NM, LP, MP, HP 중 하나여야 합니다." }),
});
const tradeMethod = z.enum(["both", "shipping", "direct"], {
  errorMap: () => ({ message: "거래 방식이 올바르지 않습니다." }),
});
const editableStatus = z.enum(["active", "reserved", "sold"], {
  errorMap: () => ({ message: "상태는 거래가능, 예약중, 판매완료 중 하나만 고를 수 있습니다." }),
});

const priceKrw = z
  .number({ invalid_type_error: "가격은 숫자로 입력해 주세요." })
  .int("가격은 원 단위 정수로 입력해 주세요.")
  .min(0, "가격은 0원 이상이어야 합니다.")
  .max(100_000_000, "가격은 1억원 이하로 입력해 주세요.");

const quantity = z
  .number({ invalid_type_error: "수량은 숫자로 입력해 주세요." })
  .int("수량은 정수로 입력해 주세요.")
  .min(1, "수량은 1장 이상이어야 합니다.")
  .max(999, "수량은 999장 이하로 입력해 주세요.");

const contactLink = z
  .string({ invalid_type_error: "연락 링크를 입력해 주세요." })
  .trim()
  .min(1, "연락 링크를 입력해 주세요.")
  .max(350, "연락 링크가 너무 깁니다.")
  .refine((v) => normalizeContactLink(v) !== null, {
    message: "연락 링크는 https:// 로 시작하는 주소만 올릴 수 있습니다. (예: 오픈카톡 링크)",
  });

const region = z
  .string()
  .trim()
  .max(40, "직거래 지역은 40자까지 쓸 수 있습니다.")
  .optional()
  .nullable();
const note = z
  .string()
  .trim()
  .max(120, "메모는 120자까지 쓸 수 있습니다.")
  .optional()
  .nullable();

export const marketCreateSchema = z.object({
  type: listingType,
  cardId: z.string().trim().min(1, "카드를 선택해 주세요.").max(80),
  language: cardLanguage,
  isFoil: z.boolean().optional().default(false),
  condition,
  priceKrw,
  quantity,
  tradeMethod,
  region,
  contactLink,
  note,
});

export const marketUpdateSchema = z
  .object({
    status: editableStatus.optional(),
    language: cardLanguage.optional(),
    isFoil: z.boolean().optional(),
    condition: condition.optional(),
    priceKrw: priceKrw.optional(),
    quantity: quantity.optional(),
    tradeMethod: tradeMethod.optional(),
    region,
    contactLink: contactLink.optional(),
    note,
  })
  .refine((v) => Object.keys(v).length > 0, { message: "변경할 내용이 없습니다." });

/** 신고 사유 — 화면의 고정 목록만 받는다. */
export const marketReportSchema = z.object({
  reason: z
    .enum(MARKET_REPORT_REASONS, {
      errorMap: () => ({ message: "신고 사유가 올바르지 않습니다." }),
    })
    .optional(),
});

/** DB BEFORE INSERT 트리거가 올려 보내는 30개 상한 초과 오류. */
export function isMarketLimitError(error: unknown): boolean {
  if (!error) return false;
  const e = error as { code?: string; message?: string };
  return /market_listings_limit_reached/i.test(e.message ?? "");
}

export type MarketCreateInput = z.infer<typeof marketCreateSchema>;
export type MarketUpdateInput = z.infer<typeof marketUpdateSchema>;

/** zod 오류 중 첫 번째 메시지를 사용자에게 보여 줄 한 줄로. */
export function firstZodMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "입력값을 확인해 주세요.";
}

/** 테이블이 아직 없거나 스키마 캐시에 없을 때(마이그레이션 미적용)를 구분한다. */
export function isMissingMarketTable(error: unknown): boolean {
  if (!error) return false;
  const e = error as { code?: string; message?: string };
  if (e.code === "42P01" || e.code === "PGRST205") return true;
  return /market_(listings|reports).*(does not exist|schema cache)|Could not find the table/i.test(e.message ?? "");
}

export type MarketSort = "latest" | "price_asc" | "price_desc";

export type MarketListParams = {
  type?: MarketListingType;
  q: string;
  language?: MarketCardLanguage;
  foil?: boolean;
  status: MarketListingStatus | "all";
  sort: MarketSort;
  page: number;
  limit: number;
};

const VALID_STATUSES = new Set<string>(MARKET_STATUSES.map((s) => s.value));

/** /api/market GET 의 searchParams 를 검증·정규화한다. 잘못된 값은 기본값으로 돌린다. */
export function parseMarketListParams(sp: URLSearchParams): MarketListParams {
  const get = (k: string) => (sp.get(k) ?? "").trim();

  const typeRaw = get("type");
  const type = typeRaw === "sell" || typeRaw === "buy" ? (typeRaw as MarketListingType) : undefined;

  const languageRaw = get("language");
  const language =
    languageRaw === "ko" || languageRaw === "en" || languageRaw === "other"
      ? (languageRaw as MarketCardLanguage)
      : undefined;

  const foilRaw = get("foil").toLowerCase();
  const foil = foilRaw === "1" || foilRaw === "true" ? true : foilRaw === "0" || foilRaw === "false" ? false : undefined;

  const statusRaw = get("status");
  let status: MarketListingStatus | "all" = "active";
  if (statusRaw === "all") status = "all";
  else if (statusRaw && VALID_STATUSES.has(statusRaw) && statusRaw !== "hidden") {
    status = statusRaw as MarketListingStatus;
  }

  const sortRaw = get("sort");
  const sort: MarketSort = sortRaw === "price_asc" || sortRaw === "price_desc" ? sortRaw : "latest";

  const pageNum = Number.parseInt(get("page"), 10);
  const page = Number.isFinite(pageNum) && pageNum > 0 ? Math.min(pageNum, 500) : 1;

  const limitNum = Number.parseInt(get("limit"), 10);
  const limit = Number.isFinite(limitNum) && limitNum > 0 ? Math.min(limitNum, 48) : 24;

  return {
    type,
    q: sanitizeMarketQuery(sp.get("q")),
    language,
    foil,
    status,
    sort,
    page,
    limit,
  };
}

export type MarketConditionValue = MarketCondition;
export type MarketTradeMethodValue = MarketTradeMethod;

export type MarketListingRow = Database["public"]["Tables"]["market_listings"]["Row"];

/**
 * DB 행을 API 응답·화면용 매물로 바꾼다.
 * 내부 필드(user_id·report_count)는 밖으로 내보내지 않고, 보는 사람의 id 와 비교한 is_owner 만 남긴다.
 */
export function toMarketItem(row: MarketListingRow, viewerId: string | null): MarketListingItem {
  const { user_id, report_count: _reportCount, ...rest } = row;
  void _reportCount;
  return { ...rest, is_owner: viewerId !== null && user_id === viewerId };
}

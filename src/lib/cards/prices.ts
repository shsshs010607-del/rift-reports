import krShopRaw from "../../../data/kr-shop-prices.json";
import type { Card } from "@/lib/types/card";
import { printingKey } from "@/lib/cards/print-key";

/**
 * 카드 시세 — 한글판(국내 샵) / 영문판(해외) 분리 보기용 공용 모듈.
 *
 * · 한글판 = 국내 샵(킨들샵 · TCGRIFT)이 파는 한글판 싱글 판매가(원) + 재고.
 *   `data/kr-shop-prices.json` (scripts/sync-kr-prices.mjs 가 갱신) — 정적 JSON 이라 여기서 바로 읽는다.
 * · 영문판 = TCGplayer(JustTCG) 시세(USD). 서버가 DB 시세표에서 인쇄판 키별로 만들어 내려준다
 *   (`OverseasPrices`).
 *
 * 두 시세는 원천이 다르다. 국내 시세가 없는 인쇄판에 해외가를 국내가인 척 채워 넣지 않는다.
 */

export type PriceMode = "kr" | "en";

/** 국내 샵 판매가 한 줄 — [판매가(원), 재고 수량]. 재고 0 = 품절. */
export type KrPriceTuple = [price: number, qty: number];

/** 인쇄판 하나의 국내 샵 판매가 — 재질별. 스페셜 포일 = 쇼케이스·시그니처·오버넘버드 판. */
export type KrPrintPrices = {
  normal?: KrPriceTuple;
  foil?: KrPriceTuple;
  special?: KrPriceTuple;
};

type KrShopFile = {
  asOf: string | null;
  capturedAt: string;
  prints: Record<string, KrPrintPrices>;
};

const KR_SHOP = krShopRaw as unknown as KrShopFile;

/** 국내 샵 이름·출처 표기 */
export const KR_SHOP_NAME = "킨들샵";
/** 해외 시세 출처 표기 */
export const OVERSEAS_SOURCE_NAME = "TCGplayer";

/** 국내 샵 시세 기준일 — "2026.12.30" */
export const KR_PRICE_AS_OF = KR_SHOP.asOf ? KR_SHOP.asOf.replace(/-/g, ".") : null;

/** "2026-12-28" → "2026.12.28" */
export function dotDate(isoDate: string | null | undefined): string | null {
  return isoDate ? isoDate.replace(/-/g, ".") : null;
}

/** 영문판(해외) 시세 — 서버가 JustTCG 시세표에서 만들어 내려준다. */
export type OverseasPrices = {
  /** 참고 환산용 원/달러 */
  usdKrw: number;
  /** 해외 시세 기준일 (YYYY.12.28, KST) */
  asOf: string | null;
  /** 인쇄판 키 → TCGplayer 시세(USD) */
  usd: Record<string, number>;
};

export const EMPTY_OVERSEAS: OverseasPrices = { usdKrw: 0, asOf: null, usd: {} };

/** 인쇄판 키의 국내 샵 판매가(재질별). 없으면 undefined = 국내 미등록. */
export function krPricesFor(key: string | null | undefined): KrPrintPrices | undefined {
  return key ? KR_SHOP.prints[key] : undefined;
}

/**
 * 목록 타일에 보여줄 대표 국내가 — 살 수 있는 옵션(재고 > 0)을 일반 → 포일 → 스페셜 포일 순으로 고르고,
 * 다 품절이면 품절인 채로 같은 순서의 첫 옵션.
 */
export function primaryKrPrice(prices: KrPrintPrices | undefined): KrPriceTuple | null {
  if (!prices) return null;
  const options = [prices.normal, prices.foil, prices.special].filter(Boolean) as KrPriceTuple[];
  return options.find((t) => t[1] > 0) ?? options[0] ?? null;
}

/** 인쇄판 키의 해외 시세(USD). 없으면 null = 해외 미등록. */
export function usdPriceFor(overseas: OverseasPrices | null | undefined, key: string | null | undefined): number | null {
  if (!overseas || !key) return null;
  const v = overseas.usd[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

/** 카드 대표(기본) 인쇄판 키 — 목록 타일과 가격순 정렬이 보는 시세의 기준. */
export function cardPrintKey(card: Pick<Card, "setCode" | "printings">): string | null {
  const base = card.printings.find((p) => p.isBase) ?? card.printings[0];
  return base ? printingKey(card.setCode, base.id) : null;
}

/**
 * 선택한 가격 모드에서 카드 한 장의 대표 시세 숫자 — 한글판이면 원, 영문판이면 USD. 없으면 null(미등록).
 * 가격순 정렬이 두 모드에서 같은 척도를 쓰도록 여기서 한 곳에 둔다.
 */
export function cardPriceValue(
  card: Card,
  overseas: OverseasPrices | null | undefined,
  mode: PriceMode,
): number | null {
  const key = cardPrintKey(card);
  if (mode === "kr") return primaryKrPrice(krPricesFor(key))?.[0] ?? null;
  return usdPriceFor(overseas, key);
}

/** 재질 라벨 — 모달 판매 정보 표 */
export const KR_FINISH_LABELS: Record<keyof KrPrintPrices, string> = {
  normal: "일반",
  foil: "포일",
  special: "스페셜 포일",
};

export const KR_FINISH_LABELS_EN: Record<keyof KrPrintPrices, string> = {
  normal: "Normal",
  foil: "Foil",
  special: "Special foil",
};

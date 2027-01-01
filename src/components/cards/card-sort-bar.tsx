"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { defaultPriceMode, type CardSortKey } from "@/lib/cards/query";
import {
  KR_PRICE_AS_OF,
  KR_SHOP_NAME,
  OVERSEAS_SOURCE_NAME,
  type OverseasPrices,
  type PriceMode,
} from "@/lib/cards/prices";
import { useLang } from "@/lib/i18n/use-lang";

export type { CardSortKey };

const SORTS: { key: CardSortKey; label: string; labelEn: string }[] = [
  { key: "cost", label: "코스트", labelEn: "Cost" },
  { key: "number", label: "수집번호", labelEn: "Number" },
  { key: "power", label: "위력", labelEn: "Might" },
  { key: "name", label: "이름", labelEn: "Name" },
  { key: "price", label: "가격", labelEn: "Price" },
];

const PRICE_MODES: { key: PriceMode; label: string; labelEn: string }[] = [
  { key: "kr", label: "한글판", labelEn: "Korean" },
  { key: "en", label: "영문판", labelEn: "English" },
];

/**
 * 카드 목록 정렬 — 기준 드롭다운 + 오름/내림차순 토글. URL ?sort=&dir= 로 반영.
 * 오른쪽에 가격 보기 전환(한글판 · 국내 샵 시세 / 영문판 · 해외 TCGplayer 시세)을 붙인다. URL ?price= 로 반영.
 *
 * 현재 정렬 상태는 `search`(쿼리스트링)로 받는다. useSearchParams 를 쓰면 정적 /cards 의
 * 프리렌더에서 이 바가 통째로 폴백이 되므로, 페이지·필터 목록이 아는 값을 그대로 넘긴다.
 */
export function CardSortBar({
  search = "",
  priceMode,
  overseas,
}: {
  search?: string;
  /** 지금 보고 있는 가격 — 안 넘기면 ?price= 와 사이트 언어에서 해석한다. */
  priceMode?: PriceMode;
  overseas?: OverseasPrices;
}) {
  const router = useRouter();
  const lang = useLang();
  const en = lang === "en";
  const base = en ? "/en/cards" : "/cards";
  const [pending, start] = useTransition();
  const params = new URLSearchParams(search);

  const sort = (params.get("sort") as CardSortKey) || "cost";
  const dir = params.get("dir") === "desc" ? "desc" : "asc";
  const defaultMode = defaultPriceMode(lang);
  const paramMode = params.get("price");
  const mode: PriceMode =
    priceMode ?? (paramMode === "kr" || paramMode === "en" ? paramMode : defaultMode);

  const push = (nextSort: CardSortKey, nextDir: "asc" | "desc") => {
    const next = new URLSearchParams(search);
    next.delete("page");
    if (nextSort === "cost") next.delete("sort");
    else next.set("sort", nextSort);
    if (nextDir === "asc") next.delete("dir");
    else next.set("dir", nextDir);
    const qs = next.toString();
    start(() => router.push(qs ? `${base}?${qs}` : base, { scroll: false }));
  };

  const pushPriceMode = (nextMode: PriceMode) => {
    if (nextMode === mode) return;
    const next = new URLSearchParams(search);
    next.delete("page");
    if (nextMode === defaultMode) next.delete("price");
    else next.set("price", nextMode);
    const qs = next.toString();
    start(() => router.push(qs ? `${base}?${qs}` : base, { scroll: false }));
  };

  const usdAsOf = overseas?.asOf ?? null;
  const usdKrw = overseas?.usdKrw ?? 0;
  const sourceLine =
    mode === "kr"
      ? en
        ? `Korean print · ${KR_SHOP_NAME} (KR shop) sale price${KR_PRICE_AS_OF ? ` · as of ${KR_PRICE_AS_OF}` : ""}`
        : `한글판 · 국내 샵 ${KR_SHOP_NAME} 판매가${KR_PRICE_AS_OF ? ` · ${KR_PRICE_AS_OF} 기준` : ""}`
      : en
        ? `English print · ${OVERSEAS_SOURCE_NAME} market price (USD)${usdAsOf ? ` · as of ${usdAsOf}` : ""}${
            usdKrw > 0 ? ` · $1 = ₩${usdKrw.toLocaleString("ko-KR")}` : ""
          }`
        : `영문판 · 해외 ${OVERSEAS_SOURCE_NAME} 시세(USD)${usdAsOf ? ` · ${usdAsOf} 기준` : ""}${
            usdKrw > 0 ? ` · $1 = ₩${usdKrw.toLocaleString("ko-KR")}` : ""
          }`;

  return (
    <div aria-busy={pending} className={cn("mb-2.5 transition-opacity", pending && "opacity-60")}>
      <div className="flex flex-wrap items-center gap-1.5">
        <select
          value={sort}
          onChange={(e) => push(e.target.value as CardSortKey, dir)}
          aria-label={en ? "Sort" : "정렬"}
          className="h-8 rounded-md border border-line bg-card px-2 text-body-sm text-ink focus:border-primary focus:outline-none"
        >
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>
              {en ? `${s.labelEn}` : `${s.label}순`}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => push(sort, dir === "asc" ? "desc" : "asc")}
          aria-label={
            en ? (dir === "asc" ? "Ascending" : "Descending") : dir === "asc" ? "오름차순" : "내림차순"
          }
          className="inline-flex h-8 items-center gap-1 rounded-md border border-line bg-card px-2 text-body-sm font-semibold text-ink-soft transition hover:text-ink"
        >
          {dir === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />}
          {en ? (dir === "asc" ? "Asc" : "Desc") : dir === "asc" ? "오름차순" : "내림차순"}
        </button>

        {/* 가격 보기 — 한글판(국내 샵 시세) / 영문판(해외 TCGplayer 시세) */}
        <div className="ml-auto inline-flex items-center gap-1.5">
          <span className="text-[11.5px] text-ink-soft">{en ? "Price" : "가격"}</span>
          <span
            role="group"
            aria-label={en ? "Price view" : "가격 보기"}
            className="inline-flex h-8 items-center rounded-md border border-line bg-surface-container p-0.5"
          >
            {PRICE_MODES.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => pushPriceMode(m.key)}
                aria-pressed={mode === m.key}
                className={cn(
                  "h-7 rounded-[3px] px-2.5 text-body-sm font-semibold transition",
                  mode === m.key
                    ? "bg-surface-container-lowest font-bold text-ink shadow-xs"
                    : "text-ink-soft hover:text-ink",
                )}
              >
                {en ? m.labelEn : m.label}
              </button>
            ))}
          </span>
        </div>
      </div>
      <p className="mt-1.5 text-[11px] text-ink-soft/80">{sourceLine}</p>
    </div>
  );
}

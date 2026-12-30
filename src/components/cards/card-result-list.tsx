import type { Card } from "@/lib/types/card";

import { Pagination } from "@/components/community/pagination";
import { CardGrid } from "@/components/cards/card-grid";
import type { OverseasPrices, PriceMode } from "@/lib/cards/prices";

/**
 * 카드 목록 결과(개수 · 그리드 · 페이지네이션) — 표시 전용.
 *
 * 서버(정적 `/cards` 기본 목록)와 브라우저(필터 목록)가 같은 마크업을 쓰도록 분리했다.
 * 데이터를 어디서 가져오는지는 부르는 쪽이 정한다.
 */
export function CardResultList({
  cards,
  total,
  page,
  perPage,
  hrefFor,
  overseas,
  priceMode = "kr",
  lang = "ko",
}: {
  /** 현재 페이지에 그릴 카드 */
  cards: Card[];
  /** 조건에 맞는 전체 카드 수 */
  total: number;
  page: number;
  perPage: number;
  hrefFor: (page: number) => string;
  /** 영문판(해외 TCGplayer) 시세 — 인쇄판 키 → USD. 한글판(국내 샵) 시세는 카드 모듈이 직접 읽는다. */
  overseas?: OverseasPrices;
  /** 지금 보여줄 가격 — "kr" 한글판(국내) | "en" 영문판(해외) */
  priceMode?: PriceMode;
  lang?: "ko" | "en";
}) {
  const en = lang === "en";
  if (total === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-line bg-subcanvas/40 p-10 text-center">
        <p className="font-display text-title-md text-ink">
          {en ? "No cards found" : "검색 결과가 없습니다"}
        </p>
        <p className="mt-1 text-body-sm text-ink-soft">
          {en ? "Try a different search or clear the filters." : "조건을 바꾸거나 필터를 지워 보세요."}
        </p>
      </div>
    );
  }

  const pages = Math.ceil(total / perPage);

  return (
    <>
      <p className="mb-3 text-body-sm text-ink-soft">
        {en ? `${total.toLocaleString("en-US")} cards` : `총 ${total.toLocaleString("ko-KR")}장`}
        {pages > 1 && (en ? ` · page ${page}/${pages}` : ` · ${page}/${pages} 페이지`)}
      </p>
      <CardGrid cards={cards} overseas={overseas} priceMode={priceMode} lang={lang} />
      <Pagination page={page} total={total} perPage={perPage} hrefFor={hrefFor} />
    </>
  );
}

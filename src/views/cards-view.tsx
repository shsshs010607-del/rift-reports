import { Suspense } from "react";
import Link from "next/link";

import { PageHeading } from "@/components/ui/page-heading";
import { AdSenseUnit } from "@/components/ads/adsense-unit";
import { CardSearchBox } from "@/components/cards/card-search-box";
import { CardResultList } from "@/components/cards/card-result-list";
import { CardFilterBar } from "@/components/cards/card-filter-bar";
import { CardSortBar } from "@/components/cards/card-sort-bar";
import { CardsQueryView } from "@/components/cards/cards-query-view";
import { RelatedReportLinks } from "@/components/reports/related-report-links";
import { CARDS_PAGE_REPORTS } from "@/lib/reports/related";
import { CoupangInline } from "@/components/partner/coupang-pick";
import { getCardService } from "@/lib/services/cardService";
import { getPriceIndex } from "@/lib/prices";
import { getUsdKrw } from "@/lib/fx";
import type { Card, CardSearchQuery } from "@/lib/types/card";
import {
  CARDS_PER_PAGE,
  cardViewHref,
  computeCardFacets,
  sortCards,
  type CardView,
} from "@/lib/cards/query";
import { localePath, pick, type Lang } from "@/lib/i18n";

/**
 * 카드 정보 (Card DB) — 한국어/영어 공용 뷰.
 *
 * 카드 데이터는 서비스 어댑터(@/lib/services/cardService)를 통해 가져온다.
 * 영어판은 영문 카드명·룰 텍스트(localization.en)로 그린다.
 */

/** 기본(필터 없음) 목록 상태 — 첫 페이지, 코스트 정렬. */
const BASE_VIEW: CardView = { query: {}, page: 1, sort: "cost", dir: "asc" };

/** 카드 번호("OGN-039") → 원화 시세. 시세 조회가 실패해도 목록은 그대로 보여준다. */
async function priceByNumberSafe(): Promise<Record<string, number>> {
  try {
    const [priceIndex, fx] = await Promise.all([getPriceIndex(), getUsdKrw(3600)]);
    const out: Record<string, number> = {};
    for (const [num, p] of priceIndex) out[num] = Math.round(p.usd * fx.usdKrw);
    return out;
  } catch {
    return {};
  }
}

export async function CardsView({ lang }: { lang: Lang }) {
  let all: Card[] = [];
  try {
    all = await getCardService().searchCards({} as CardSearchQuery);
  } catch (err) {
    console.error("[CardsPage]", err);
  }

  const sorted = sortCards(all, BASE_VIEW.sort, BASE_VIEW.dir);
  const pageItems = sorted.slice(0, CARDS_PER_PAGE);
  const facets = all.length > 0 ? computeCardFacets(all, BASE_VIEW.query) : null;
  const priceByNumber = await priceByNumberSafe();

  return (
    /* .cards-shell / [data-cards-base] / [data-cards-query] 는 globals.css 의 표시 전환 규칙과 짝이다. */
    <div className="cards-shell">
      <PageHeading
        title={pick(lang, "카드 정보 (Card DB)", "Card database")}
        description={pick(
          lang,
          "카드명·효과 텍스트 검색 + 영역 / 타입 / 확장팩 / 희귀도 필터",
          "Search card names and rules text, with domain, type, set and rarity filters.",
        )}
        actions={
          all.length > 0 ? (
            <Link
              href={localePath(lang, "/cards/official")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-sm font-medium text-on-surface transition hover:border-primary hover:text-primary-strong"
            >
              {pick(lang, "공식 카드 원문", "Official card index")}
            </Link>
          ) : undefined
        }
      />

      <CardSearchBox />

      {/* 카드를 보러 온 사람이 같이 읽을 2탄 글 — 검색창 아래 한 줄. */}
      <RelatedReportLinks lang={lang} links={CARDS_PAGE_REPORTS} className="mt-2 px-0.5" />

      {/* 쿠팡 파트너스 — 검색창 아래 한 줄. 카드 보러 들어온 첫 화면에서 눈에 닿되 목록은 가리지 않는다. */}
      <CoupangInline className="mt-3" label="카드 챙길 때 슬리브·덱박스·플레이매트 보기" />

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
        {/* 필터 — 데스크톱 우측 고정, 모든 필터 한눈에 */}
        <div
          data-cards-base
          className="xl:order-2 xl:sticky xl:top-[88px] xl:max-h-[calc(100vh-104px)] xl:overflow-y-auto xl:pr-1"
        >
          <CardFilterBar search="" facets={facets} />
        </div>

        <div data-cards-base className="min-w-0 xl:order-1">
          <CardSortBar search="" />
          <CardResultList
            cards={pageItems}
            total={all.length}
            page={BASE_VIEW.page}
            perPage={CARDS_PER_PAGE}
            hrefFor={(page) => cardViewHref({ ...BASE_VIEW, page }, lang)}
            priceByNumber={priceByNumber}
            lang={lang}
          />
          <AdSenseUnit className="mt-8" />
        </div>

        {/* ?q=·필터 URL 이면 위 기본 목록을 대신한다. useSearchParams 를 Suspense 로 격리해
            페이지 자체는 정적으로 유지된다(URL 이 없는 프리렌더에서는 null = 아무것도 안 그림). */}
        <Suspense fallback={null}>
          <CardsQueryView priceByNumber={priceByNumber} />
        </Suspense>
      </div>
    </div>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";

import { PageHeading } from "@/components/ui/page-heading";
import { AdSenseUnit } from "@/components/ads/adsense-unit";
import { CardSearchBox } from "@/components/cards/card-search-box";
import { CardResultList } from "@/components/cards/card-result-list";
import { CardFilterBar } from "@/components/cards/card-filter-bar";
import { CardSortBar } from "@/components/cards/card-sort-bar";
import { CardsQueryView } from "@/components/cards/cards-query-view";
import { CoupangPick } from "@/components/partner/coupang-pick";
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

/**
 * 카드 정보 (Card DB)
 *
 * ─ 왜 정적인가
 *   예전에는 이 페이지가 `searchParams`(?q=&domain=&page=…)를 직접 읽어서 매 요청마다
 *   동적 렌더(ƒ)였고, Vercel 캐시는 항상 MISS 였다 → 방문마다 함수 실행 + ISR Write 낭비.
 *   이제 이 페이지는 쿼리스트링을 읽지 않는 **정적/ISR 페이지**다(revalidate = 3600).
 *   - 기본 주소(/cards)는 이 페이지가 서버에서 그린 목록 그대로 CDN 캐시(HIT)로 나간다.
 *   - ?q=·필터·정렬·페이지가 붙으면 <CardsQueryView>(클라이언트)가 전체 카드 목록을 한 번
 *     받아와 브라우저에서 걸러 그린다 — 서버와 같은 규칙(@/lib/cards/query)을 쓴다.
 *   두 목록이 겹치지 않도록, 필터 URL 일 때는 globals.css 규칙이 기본 목록([data-cards-base])을
 *   숨긴다.
 *
 * 카드 검색 계약:
 *   ?q=<텍스트>   카드명(name/name_en) + 룰 텍스트(text) 전문 검색 — 용어(영문 canonical)로도 검색 가능
 *   ?domain=<slug> ?type=<slug> ?cost=<n> ?rarity=<slug> ?setCode=<code>   필터
 *   ?sort=<cost|number|name|power> ?dir=<asc|desc> ?page=<n>
 * 카드 데이터는 서비스 어댑터(@/lib/services/cardService)를 통해 가져온다.
 */

// 필터/페이지네이션 쿼리별로 다른 URL 로 취급되지 않게 canonical 은 필터 없는 기본 목록으로 고정.
export const metadata: Metadata = { title: "카드 정보", alternates: { canonical: "/cards" } };

// 카드 목록·시세는 자주 바뀌지 않는다. 1시간마다 한 번만 다시 그린다(하루 24회).
export const revalidate = 3600;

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

export default async function CardsPage() {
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
        title="카드 정보 (Card DB)"
        description="카드명·효과 텍스트 검색 + 영역 / 타입 / 확장팩 / 희귀도 필터"
      />

      <CardSearchBox />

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
            hrefFor={(page) => cardViewHref({ ...BASE_VIEW, page })}
            priceByNumber={priceByNumber}
          />
          <AdSenseUnit className="mt-8" />
        </div>

        {/* ?q=·필터 URL 이면 위 기본 목록을 대신한다. useSearchParams 를 Suspense 로 격리해
            페이지 자체는 정적으로 유지된다(URL 이 없는 프리렌더에서는 null = 아무것도 안 그림). */}
        <Suspense fallback={null}>
          <CardsQueryView priceByNumber={priceByNumber} />
        </Suspense>
      </div>

      {/* 쿠팡 파트너스 — 목록 맨 아래 한 줄. 필터 URL 에서도 그대로 보이게 격자 밖에 둔다. */}
      <CoupangPick className="mt-10" />
    </div>
  );
}

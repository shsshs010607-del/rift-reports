"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { BookMarked } from "lucide-react";

import type { Card } from "@/lib/types/card";
import {
  CARDS_PER_PAGE,
  applyCardQuery,
  cardViewHref,
  computeCardFacets,
  defaultPriceMode,
  parseCardView,
  sortCards,
} from "@/lib/cards/query";
import { cardPriceValue, type OverseasPrices } from "@/lib/cards/prices";
import { findGlossaryMatches } from "@/content/glossary";
import { CardFilterBar } from "@/components/cards/card-filter-bar";
import { CardSortBar } from "@/components/cards/card-sort-bar";
import { CardResultList } from "@/components/cards/card-result-list";
import { useLang } from "@/lib/i18n/use-lang";

/**
 * `/cards` 의 필터 목록 (클라이언트).
 *
 * 페이지는 정적(ISR)이라 쿼리스트링을 읽지 않는다. 그래서 ?q=·필터·정렬·페이지가 있는 URL 은
 * 이 컴포넌트가 맡는다 — 카드 전체 목록을 한 번 받아(/api/cards/data, CDN 캐시) 브라우저에서
 * 서버와 같은 규칙(@/lib/cards/query)으로 걸러 그린다. 덕분에 필터를 바꿀 때마다 서버를 다시
 * 부르지 않고, 목록도 Vercel 캐시(HIT)로 나간다.
 *
 * 렌더 위치는 페이지 격자의 자식이다(필터=우측, 결과=좌측). 필터 URL 일 때 페이지가 미리 그려둔
 * 기본 목록([data-cards-base])은 globals.css 규칙이 숨긴다.
 */
export function CardsQueryView({ overseas }: { overseas?: OverseasPrices }) {
  const params = useSearchParams();
  const lang = useLang();
  const en = lang === "en";
  const search = params.toString();
  const active = search.length > 0;
  const view = useMemo(() => parseCardView(new URLSearchParams(search)), [search]);

  const [all, setAll] = useState<Card[] | null>(null);
  const [failed, setFailed] = useState(false);

  // 전체 카드 목록은 세션당 한 번만 받는다(이후 필터 변경은 브라우저에서 계산).
  useEffect(() => {
    if (!active || all) return;
    let alive = true;
    fetch("/api/cards/data")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { cards?: Card[] }) => {
        if (alive) setAll(d.cards ?? []);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [active, all]);

  // 가격 보기 모드 — ?price= 가 없으면 사이트 언어 기본값(한국어판은 한글판, /en 은 영문판).
  const priceMode = view.price ?? defaultPriceMode(lang);

  if (!active) return null;

  const Q = view.query.q ?? "";
  const termHits = Q ? findGlossaryMatches(Q).slice(0, 4) : [];
  const facets = all ? computeCardFacets(all, view.query) : null;
  const matched = all ? applyCardQuery(all, view.query) : null;
  const sorted = matched
    ? sortCards(matched, view.sort, view.dir, (card) => cardPriceValue(card, overseas, priceMode))
    : null;
  const start = (view.page - 1) * CARDS_PER_PAGE;
  const pageItems = sorted ? sorted.slice(start, start + CARDS_PER_PAGE) : null;

  return (
    <>
      <div
        data-cards-query
        className="xl:order-2 xl:sticky xl:top-[88px] xl:max-h-[calc(100vh-104px)] xl:overflow-y-auto xl:pr-1"
      >
        <CardFilterBar search={search} facets={facets} />
      </div>

      <div data-cards-query className="min-w-0 xl:order-1">
        {termHits.length > 0 && (
          <div className="mb-4 rounded-2xl border border-primary/20 bg-primary-wash/60 p-4">
            <p className="mb-2 flex items-center gap-1.5 text-label-lg text-primary-strong">
              <BookMarked className="h-4 w-4" />
              &ldquo;{Q}&rdquo; {en ? "related terms" : "관련 용어"}
            </p>
            <ul className="flex flex-col gap-2">
              {termHits.map((t) => (
                <li key={t.en} className="text-body-sm text-ink-soft">
                  <Link
                    href={`${en ? "/en" : ""}/glossary#term-${t.en}`}
                    className="font-semibold text-ink hover:text-primary-strong"
                  >
                    {en ? t.en : t.term} <span className="text-ink-soft">({en ? t.term : t.en})</span>
                  </Link>
                  {" — "}
                  {(en ? t.definitionEn : t.definition).slice(0, 80)}…
                </li>
              ))}
            </ul>
          </div>
        )}

        <CardSortBar search={search} priceMode={priceMode} overseas={overseas} />

        {failed ? (
          <div className="rounded-2xl border border-error/30 bg-error/5 p-6 text-center text-body-sm text-ink-soft">
            {en
              ? "Could not load card data. Please try again in a moment."
              : "카드 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."}
          </div>
        ) : pageItems ? (
          <CardResultList
            cards={pageItems}
            total={sorted?.length ?? 0}
            page={view.page}
            perPage={CARDS_PER_PAGE}
            hrefFor={(page) => cardViewHref({ ...view, page }, lang)}
            overseas={overseas}
            priceMode={priceMode}
            lang={lang}
          />
        ) : (
          <ResultsSkeleton />
        )}
      </div>
    </>
  );
}

/** 로딩 상태 — 카드 그리드 자리를 잡아 레이아웃 시프트를 막는다. */
function ResultsSkeleton() {
  return (
    <div aria-hidden>
      <div className="mb-3 h-5 w-28 animate-pulse rounded bg-subcanvas/70" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <li key={i} className="aspect-[5/7] animate-pulse rounded-2xl border border-line bg-subcanvas/60" />
        ))}
      </ul>
    </div>
  );
}

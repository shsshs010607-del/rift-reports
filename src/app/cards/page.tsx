import type { Metadata } from "next";

import { CardsView } from "@/views/cards-view";
import { pageMeta } from "@/lib/seo/meta";

// 필터/페이지네이션 쿼리별로 다른 URL 로 취급되지 않게 canonical 은 필터 없는 기본 목록으로 고정.
export const metadata: Metadata = pageMeta({
  path: "/cards",
  title: "리프트바운드 카드 정보 · 카드 DB와 한글판·영문판 시세",
  description:
    "리프트바운드 카드 도감. 카드 이름·효과·영역·타입·세트·레어도로 오리진부터 5탄 레디언스까지 찾아보고, 한글판은 국내 샵 시세를, 영문판은 TCGplayer 해외 시세를 나눠 봅니다. 국내 미발매 3~5탄은 영문 원문으로 수록합니다.",
});

// 카드 목록·시세는 자주 바뀌지 않는다. 1시간마다 한 번만 다시 그린다(하루 24회).
export const revalidate = 3600;

export default function CardsPage() {
  return <CardsView lang="ko" />;
}

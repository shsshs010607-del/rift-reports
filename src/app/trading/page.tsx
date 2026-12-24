import type { Metadata } from "next";

import { TradingView } from "@/views/trading-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/trading",
  title: "리프트바운드 카드 시세 · 국내 가격과 7일 변동",
  description:
    "리프트바운드 카드 국내 시세를 원화·달러로 함께 봅니다. 최근 7일 상승·하락과 카드별 가격 추이를 정리합니다.",
});
// 시세 원본은 sync-prices 워크플로가 2일 주기(03:00 UTC)로만 갱신한다 → 6시간.
export const revalidate = 21600;

export default function TradingPage() {
  return <TradingView lang="ko" />;
}

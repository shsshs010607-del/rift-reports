import type { Metadata } from "next";

import { TradingView } from "@/views/trading-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = { title: "트레이딩", alternates: pageAlternates("/trading") };
// 시세 원본은 sync-prices 워크플로가 2일 주기(03:00 UTC)로만 갱신한다 → 6시간.
export const revalidate = 21600;

export default function TradingPage() {
  return <TradingView lang="ko" />;
}

import type { Metadata } from "next";

import { TradingView } from "@/views/trading-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/trading",
  lang: "en",
  title: "Riftbound card prices · KRW and USD trends",
  description: "Riftbound card prices in KRW and USD, 7-day movers and price trends.",
});
export const revalidate = 21600;

export default function EnTradingPage() {
  return <TradingView lang="en" />;
}

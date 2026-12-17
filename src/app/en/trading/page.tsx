import type { Metadata } from "next";

import { TradingView } from "@/views/trading-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Trading",
  description: "Riftbound card prices in KRW and USD, 7-day movers and price trends.",
  alternates: pageAlternates("/trading", "en"),
};
export const revalidate = 21600;

export default function EnTradingPage() {
  return <TradingView lang="en" />;
}

import type { Metadata } from "next";

import { HomeView, HOME_REVALIDATE } from "@/views/home-view";
import { pageAlternates } from "@/lib/i18n";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: "RIBA.GG · Riftbound card DB, meta decks & tournament tools" },
  description:
    "English home of RIBA.GG, Riftbound (League of Legends TCG) card database, meta decks, tier list, deck builder, prices, store events and a Swiss cut calculator.",
  alternates: pageAlternates("/", "en"),
  openGraph: {
    title: "RIBA.GG · Riftbound game info",
    description:
      "Riftbound card DB, meta decks, tier list, deck builder, prices and a Swiss cut calculator.",
    url: "/en",
    locale: "en_US",
    type: "website",
  },
};

export default function EnHomePage() {
  return <HomeView lang="en" />;
}

import type { Metadata } from "next";

import { CardsView } from "@/views/cards-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/cards",
  lang: "en",
  title: "Riftbound card database · card text and prices",
  description:
    "Search every Riftbound card by name, rules text, domain, type, set and rarity, with live price badges.",
});

export const revalidate = 3600;

export default function EnCardsPage() {
  return <CardsView lang="en" />;
}

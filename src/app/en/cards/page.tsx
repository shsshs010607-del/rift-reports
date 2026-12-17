import type { Metadata } from "next";

import { CardsView } from "@/views/cards-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Card database",
  description:
    "Search every Riftbound card by name, rules text, domain, type, set and rarity, with live price badges.",
  alternates: pageAlternates("/cards", "en"),
};

export const revalidate = 3600;

export default function EnCardsPage() {
  return <CardsView lang="en" />;
}

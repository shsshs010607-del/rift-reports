import type { Metadata } from "next";

import { DecksView } from "@/views/decks-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Meta decks",
  description:
    "Riftbound tournament decklists for the Korean Standard card pool (OGN · OGS · SFD). Expand a list or open it in the deck builder.",
  alternates: pageAlternates("/decks", "en"),
};

export const revalidate = 1800;

export default function EnDecksPage() {
  return <DecksView lang="en" />;
}

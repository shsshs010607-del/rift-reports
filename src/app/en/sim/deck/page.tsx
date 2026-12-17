import type { Metadata } from "next";

import { DeckSimView } from "@/views/deck-sim-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Deck builder",
  description:
    "Build a Riftbound deck by zone, draw a four-card opening hand and test your mulligan. Decks share by URL.",
  alternates: pageAlternates("/sim/deck", "en"),
};

export const revalidate = 3600;

export default function EnDeckSimulatorPage() {
  return <DeckSimView lang="en" />;
}

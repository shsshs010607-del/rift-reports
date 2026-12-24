import type { Metadata } from "next";

import { DeckSimView } from "@/views/deck-sim-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/sim/deck",
  lang: "en",
  title: "Riftbound deck builder · opening hand and mulligan",
  description:
    "Build a Riftbound deck by zone, draw a four-card opening hand and test your mulligan. Decks share by URL.",
});

export const revalidate = 3600;

export default function EnDeckSimulatorPage() {
  return <DeckSimView lang="en" />;
}

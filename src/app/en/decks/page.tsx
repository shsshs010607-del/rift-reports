import type { Metadata } from "next";

import { DecksView } from "@/views/decks-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/decks",
  lang: "en",
  title: "Riftbound meta decks · Korean Standard decklists",
  description:
    "Riftbound tournament decklists for the Korean Standard card pool (OGN · OGS · SFD). Expand a list or open it in the deck builder.",
});

export const revalidate = 1800;

export default function EnDecksPage() {
  return <DecksView lang="en" />;
}

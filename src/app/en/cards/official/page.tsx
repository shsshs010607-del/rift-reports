import type { Metadata } from "next";

import { OfficialCardsView } from "@/views/official-cards-view";
import { getRiotContent } from "@/lib/riot/content";
import { pageAlternates } from "@/lib/i18n";

export const revalidate = 21600;

export const metadata: Metadata = {
  title: "Official card index",
  description:
    "Riftbound card text straight from Riot's official content API, including sets that have not launched in Korea yet.",
  alternates: pageAlternates("/cards/official", "en"),
};

export default async function EnOfficialCardsPage() {
  const result = await getRiotContent();
  return <OfficialCardsView lang="en" result={result} />;
}

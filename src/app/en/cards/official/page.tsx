import type { Metadata } from "next";

import { OfficialCardsView } from "@/views/official-cards-view";
import { getRiotContent } from "@/lib/riot/content";
import { pageMeta } from "@/lib/seo/meta";

export const revalidate = 21600;

export const metadata: Metadata = pageMeta({
  path: "/cards/official",
  lang: "en",
  title: "Riftbound official card index · Riot content API",
  description:
    "Riftbound card text straight from Riot's official content API, including sets that have not launched in Korea yet.",
});

export default async function EnOfficialCardsPage() {
  const result = await getRiotContent();
  return <OfficialCardsView lang="en" result={result} />;
}

import type { Metadata } from "next";

import { TournamentListView } from "@/views/tournament-list-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/tournaments",
  lang: "en",
  title: "Riftbound upcoming events · Korea tournaments",
  description:
    "Riftbound events in Korea, sanctioned store events, community tournaments and official events, in Korean Standard format.",
});

export const revalidate = 1800;

export default function EnTournamentsPage() {
  return <TournamentListView lang="en" />;
}

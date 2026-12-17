import type { Metadata } from "next";

import { TournamentListView } from "@/views/tournament-list-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Upcoming events",
  description:
    "Riftbound events in Korea, sanctioned store events, community tournaments and official events, in Korean Standard format.",
  alternates: pageAlternates("/tournaments", "en"),
};

export const revalidate = 1800;

export default function EnTournamentsPage() {
  return <TournamentListView lang="en" />;
}

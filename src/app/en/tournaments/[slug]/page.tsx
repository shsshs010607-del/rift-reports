import type { Metadata } from "next";

import { getTournament, getTournamentSlugs } from "@/lib/queries";
import { TournamentDetailView } from "@/views/tournament-detail-view";
import { isTournamentIndexable } from "@/lib/seo/tournaments";
import { pageAlternates } from "@/lib/i18n";
import { tournamentDescription, tournamentTitle } from "@/lib/i18n/tournaments";

export const revalidate = 1800;

export async function generateStaticParams() {
  const slugs = await getTournamentSlugs(60);
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const t = await getTournament(params.slug);
  return {
    title: t ? tournamentTitle(t, "en") : "Event",
    description: t ? (tournamentDescription(t, "en") ?? undefined) : undefined,
    alternates: pageAlternates(`/tournaments/${params.slug}`, "en"),
    robots: t && !isTournamentIndexable(t) ? { index: false, follow: true } : undefined,
  };
}

export default async function EnTournamentDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  return <TournamentDetailView slug={params.slug} lang="en" />;
}

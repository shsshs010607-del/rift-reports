import type { Metadata } from "next";

import { getTournament, getTournamentSlugs } from "@/lib/queries";
import { TournamentDetailView } from "@/views/tournament-detail-view";
import { isTournamentIndexable } from "@/lib/seo/tournaments";
import { pageMeta } from "@/lib/seo/meta";
import { tournamentDescription, tournamentTitle } from "@/lib/i18n/tournaments";

export const revalidate = 1800;

export async function generateStaticParams() {
  const slugs = await getTournamentSlugs(60);
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const t = await getTournament(params.slug);
  if (!t) {
    return pageMeta({
      path: `/tournaments/${params.slug}`,
      lang: "en",
      title: "Event",
      description: "Riftbound event schedule and results in Korea.",
    });
  }
  const title = tournamentTitle(t, "en");
  return pageMeta({
    path: `/tournaments/${params.slug}`,
    lang: "en",
    title,
    description: tournamentDescription(t, "en") ?? `${title}. Riftbound event schedule and results in Korea.`,
    robots: !isTournamentIndexable(t) ? { index: false, follow: true } : undefined,
  });
}

export default async function EnTournamentDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  return <TournamentDetailView slug={params.slug} lang="en" />;
}

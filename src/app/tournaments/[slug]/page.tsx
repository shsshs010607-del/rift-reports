import type { Metadata } from "next";

import { getTournament, getTournamentSlugs } from "@/lib/queries";
import { TournamentDetailView } from "@/views/tournament-detail-view";
import { isTournamentIndexable } from "@/lib/seo/tournaments";
import { pageAlternates } from "@/lib/i18n";

export const revalidate = 1800; // 대회 정보 수정은 액션이 revalidatePath 로 즉시 반영

/**
 * 2026-12-08 개편: generateStaticParams 추가.
 * 이게 없으면 동적 세그먼트가 매 요청 서버 렌더(cache MISS, TTFB 0.44s)였다.
 */
export async function generateStaticParams() {
  const slugs = await getTournamentSlugs(60);
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const t = await getTournament(params.slug);
  return {
    title: t ? t.name : "대회",
    description: t?.description ?? undefined,
    alternates: pageAlternates(`/tournaments/${params.slug}`),
    // 본문이 짧은 자동 수집·매장 일정 페이지는 색인에서 빼고 링크만 따라가게 둔다.
    // 긴 결산 글(코리아 메이저 최종 순위 등)은 끝난 대회여도 색인한다.
    robots: t && !isTournamentIndexable(t) ? { index: false, follow: true } : undefined,
  };
}

export default async function TournamentDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  return <TournamentDetailView slug={params.slug} lang="ko" />;
}

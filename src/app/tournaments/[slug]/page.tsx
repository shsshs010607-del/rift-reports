import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, CalendarDays, MapPin, Globe, Trophy, Users, ExternalLink } from "lucide-react";
import { getTournament, getTournamentSlugs } from "@/lib/queries";
import { fmtKstFull, fmtKstMonthDayTime } from "@/lib/datetime";
import { parseTournamentResults, hasStructuredResults } from "@/lib/tournament-results";
import {
  STATUS_LABEL,
  CATEGORY_LABEL,
  CATEGORY_STYLE,
  categoryOf,
} from "@/components/tournaments/tournament-card";
import { cn } from "@/lib/utils";

export const revalidate = 1800; // 대회 정보 수정은 액션이 revalidatePath 로 즉시 반영

/**
 * 2026-12-08 개편: generateStaticParams 추가.
 * 이게 없으면 동적 세그먼트가 매 요청 서버 렌더(cache MISS, TTFB 0.44s)였다.
 * 여기에 없는 slug(오래된 대회)는 dynamicParams 기본값(true)에 따라 요청 시 만들어져 캐시된다.
 */
export async function generateStaticParams() {
  const slugs = await getTournamentSlugs(60);
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(
  props: {
    params: Promise<{ slug: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const t = await getTournament(params.slug);
  return {
    title: t ? t.name : "대회",
    description: t?.description ?? undefined,
    alternates: { canonical: `/tournaments/${params.slug}` },
    // 끝난 대회 상세는 본문이 짧아 색인할 가치가 없다 — 검색·AdSense 심사에서 양산형 페이지로 보이지 않게 제외.
    robots: t?.status === "finished" ? { index: false, follow: true } : undefined,
  };
}

function Row({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 text-body-md text-ink">
      <span className="mt-0.5 text-ink-soft">{icon}</span>
      <span>{children}</span>
    </div>
  );
}

export default async function TournamentDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const t = await getTournament(params.slug);
  if (!t) notFound();

  const results = parseTournamentResults(t.description);
  const structured = hasStructuredResults(results);

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/tournaments"
        className="mb-4 inline-flex items-center gap-1 text-body-sm text-ink-soft hover:text-primary-strong"
      >
        <ChevronLeft className="h-4 w-4" />
        대회 정보
      </Link>

      {t.banner_url && (
        <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-2xl bg-subcanvas">
          <Image src={t.banner_url} alt="" fill sizes="768px" className="object-cover" priority />
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        <span className="chip">{STATUS_LABEL[t.status]}</span>
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-1 text-body-sm font-bold",
            CATEGORY_STYLE[categoryOf(t)],
          )}
        >
          {CATEGORY_LABEL[categoryOf(t)]} 대회
        </span>
      </div>
      <h1 className="mt-2 font-display text-headline-lg text-ink">{t.name}</h1>

      <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-line/80 bg-card p-4">
        <Row icon={<CalendarDays className="h-4 w-4" />}>
          {fmtKstFull(t.starts_at)}
          {t.ends_at && ` ~ ${fmtKstMonthDayTime(t.ends_at)}`}
        </Row>
        <Row icon={t.is_online ? <Globe className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}>
          {t.is_online ? "온라인 진행" : (t.location ?? "장소 미정")}
        </Row>
        {t.format && <Row icon={<Users className="h-4 w-4" />}>{t.format}</Row>}
        {t.prize_pool && <Row icon={<Trophy className="h-4 w-4" />}>{t.prize_pool}</Row>}
        {t.organizer && (
          <Row icon={<Users className="h-4 w-4" />}>주최: {t.organizer}</Row>
        )}
      </div>

      {!structured && t.description && (
        <div className="mt-6 whitespace-pre-wrap text-body-lg leading-relaxed text-ink">
          {t.description}
        </div>
      )}

      {/* 인트로 — "2026년 12월 5일과 6일 … 우승은 …" */}
      {structured && results.intro && (
        <div className="mt-6 whitespace-pre-wrap text-body-lg leading-relaxed text-ink">
          {results.intro}
        </div>
      )}

      {/* 최종 순위 표 */}
      {results.standings.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-2.5 flex items-center gap-1.5 text-title-md font-bold text-ink">
            <Trophy className="h-4 w-4 text-amber-500" />
            최종 순위
            <span className="ml-1 text-label-sm font-normal text-ink-soft">
              {results.standings.length}명 · 동점은 OMW% 순
            </span>
          </h2>
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full min-w-[420px] border-collapse overflow-hidden rounded-xl text-body-sm">
              <thead>
                <tr className="border-b border-line bg-subcanvas/70 text-label-sm text-ink-soft">
                  <th className="w-12 px-2 py-2 text-left font-bold">순위</th>
                  <th className="px-2 py-2 text-left font-bold">선수</th>
                  <th className="w-20 px-2 py-2 text-center font-bold">전적</th>
                  <th className="w-16 px-2 py-2 text-center font-bold">점수</th>
                  <th className="w-16 px-2 py-2 text-right font-bold">OMW%</th>
                </tr>
              </thead>
              <tbody>
                {results.standings.map((s) => {
                  const top8 = s.rank <= 8;
                  return (
                    <tr
                      key={`${s.rank}-${s.name}`}
                      className={cn(
                        "border-b border-line/40",
                        top8 ? "bg-primary/[0.05] font-semibold text-ink" : "text-ink-soft",
                      )}
                    >
                      <td className="px-2 py-1.5">
                        <span
                          className={cn(
                            "inline-grid h-6 w-6 place-items-center rounded-full text-label-sm font-black",
                            s.rank === 1
                              ? "bg-amber-400 text-white"
                              : top8
                                ? "bg-primary/15 text-primary-strong"
                                : "text-ink-soft",
                          )}
                        >
                          {s.rank}
                        </span>
                      </td>
                      <td className="truncate px-2 py-1.5">{s.name}</td>
                      <td className="px-2 py-1.5 text-center font-mono text-[13px]">{s.record}</td>
                      <td className="px-2 py-1.5 text-center">{s.points}</td>
                      <td className="px-2 py-1.5 text-right">{s.omw}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 8강·4강·결승 대진 */}
      {results.brackets.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-2.5 text-title-md font-bold text-ink">토너먼트 대진</h2>
          <div className="flex flex-col gap-4">
            {results.brackets.map((section) => (
              <div key={section.stage}>
                <p className="mb-1.5 text-label-md font-bold uppercase tracking-wide text-ink-soft">
                  {section.stage}
                </p>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {section.matches.map((m, i) => {
                    const aWin = m.aScore > m.bScore;
                    return (
                      <li
                        key={`${section.stage}-${i}`}
                        className="overflow-hidden rounded-xl border border-line/70 bg-card"
                      >
                        <div
                          className={cn(
                            "flex items-center justify-between gap-2 px-3 py-2",
                            aWin ? "bg-primary/[0.06]" : "",
                          )}
                        >
                          <span className="min-w-0">
                            <span className={cn("block truncate text-body-md", aWin ? "font-bold text-ink" : "text-ink-soft")}>
                              {m.a}
                            </span>
                            {m.aDeck && <span className="block truncate text-[11px] text-ink-soft">{m.aDeck}</span>}
                          </span>
                          <span className={cn("shrink-0 font-mono text-title-md", aWin ? "font-black text-primary-strong" : "text-ink-soft")}>
                            {m.aScore}
                          </span>
                        </div>
                        <div className="h-px bg-line/60" />
                        <div
                          className={cn(
                            "flex items-center justify-between gap-2 px-3 py-2",
                            !aWin ? "bg-primary/[0.06]" : "",
                          )}
                        >
                          <span className="min-w-0">
                            <span className={cn("block truncate text-body-md", !aWin ? "font-bold text-ink" : "text-ink-soft")}>
                              {m.b}
                            </span>
                            {m.bDeck && <span className="block truncate text-[11px] text-ink-soft">{m.bDeck}</span>}
                          </span>
                          <span className={cn("shrink-0 font-mono text-title-md", !aWin ? "font-black text-primary-strong" : "text-ink-soft")}>
                            {m.bScore}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {structured && results.outro && (
        <p className="mt-6 whitespace-pre-wrap text-body-md leading-relaxed text-ink-soft">
          {results.outro}
        </p>
      )}

      {t.registration_url && t.status !== "finished" && (
        <a
          href={t.registration_url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-6"
        >
          <ExternalLink className="h-4 w-4" />
          참가 신청
        </a>
      )}
    </div>
  );
}

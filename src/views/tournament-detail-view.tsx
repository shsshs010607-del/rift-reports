import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, CalendarDays, MapPin, Globe, Trophy, Users, ExternalLink, Info } from "lucide-react";
import { getTournament } from "@/lib/queries";
import { fmtKstFull, fmtKstMonthDayTime } from "@/lib/datetime";
import { parseTournamentResults, hasStructuredResults } from "@/lib/tournament-results";
import {
  STATUS_LABEL,
  STATUS_LABEL_EN,
  CATEGORY_LABEL,
  CATEGORY_LABEL_EN,
  CATEGORY_STYLE,
  categoryOf,
} from "@/components/tournaments/tournament-card";
import { cn } from "@/lib/utils";
import { pick, type Lang } from "@/lib/i18n";
import { tournamentName } from "@/lib/i18n/tournaments";

function Row({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 text-body-md text-ink">
      <span className="mt-0.5 text-ink-soft">{icon}</span>
      <span>{children}</span>
    </div>
  );
}

export async function TournamentDetailView({ slug, lang }: { slug: string; lang: Lang }) {
  const t = await getTournament(slug);
  if (!t) notFound();

  const en = lang === "en";
  const results = parseTournamentResults(t.description);
  const structured = hasStructuredResults(results);

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href={en ? "/en/tournaments" : "/tournaments"}
        className="mb-4 inline-flex items-center gap-1 text-body-sm text-ink-soft hover:text-primary-strong"
      >
        <ChevronLeft className="h-4 w-4" />
        {pick(lang, "대회 정보", "Events")}
      </Link>

      {t.banner_url && (
        <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-2xl bg-subcanvas">
          <Image src={t.banner_url} alt="" fill sizes="768px" className="object-cover" priority />
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        <span className="chip">{pick(lang, STATUS_LABEL[t.status], STATUS_LABEL_EN[t.status])}</span>
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-1 text-body-sm font-bold",
            CATEGORY_STYLE[categoryOf(t)],
          )}
        >
          {pick(lang, CATEGORY_LABEL[categoryOf(t)], CATEGORY_LABEL_EN[categoryOf(t)])}
          {pick(lang, " 대회", "")}
        </span>
      </div>
      <h1 className="mt-2 font-display text-headline-lg text-ink">{tournamentName(t, lang)}</h1>

      <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-line/80 bg-card p-4">
        <Row icon={<CalendarDays className="h-4 w-4" />}>
          {fmtKstFull(t.starts_at)}
          {t.ends_at && ` ~ ${fmtKstMonthDayTime(t.ends_at)}`}
        </Row>
        <Row icon={t.is_online ? <Globe className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}>
          {t.is_online ? pick(lang, "온라인 진행", "Online") : (t.location ?? pick(lang, "장소 미정", "TBA"))}
        </Row>
        {t.format && <Row icon={<Users className="h-4 w-4" />}>{t.format}</Row>}
        {t.prize_pool && <Row icon={<Trophy className="h-4 w-4" />}>{t.prize_pool}</Row>}
        {t.organizer && (
          <Row icon={<Users className="h-4 w-4" />}>
            {pick(lang, "주최", "Organizer")}: {t.organizer}
          </Row>
        )}
      </div>

      {en && (structured || t.description) && (
        <p className="mt-5 flex items-start gap-2 rounded-xl border border-line/70 bg-subcanvas/50 px-3.5 py-3 text-body-sm leading-relaxed text-ink-soft">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          Event details and results below are kept in the original Korean wording.
        </p>
      )}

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
            {pick(lang, "최종 순위", "Final standings")}
            <span className="ml-1 text-label-sm font-normal text-ink-soft">
              {pick(
                lang,
                `${results.standings.length}명 · 동점은 OMW% 순`,
                `${results.standings.length} players · ties by OMW%`,
              )}
            </span>
          </h2>
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full min-w-[420px] border-collapse overflow-hidden rounded-xl text-body-sm">
              <thead>
                <tr className="border-b border-line bg-subcanvas/70 text-label-sm text-ink-soft">
                  <th className="w-12 px-2 py-2 text-left font-bold">{pick(lang, "순위", "#")}</th>
                  <th className="px-2 py-2 text-left font-bold">{pick(lang, "선수", "Player")}</th>
                  <th className="w-20 px-2 py-2 text-center font-bold">{pick(lang, "전적", "Record")}</th>
                  <th className="w-16 px-2 py-2 text-center font-bold">{pick(lang, "점수", "Pts")}</th>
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
          <h2 className="mb-2.5 text-title-md font-bold text-ink">
            {pick(lang, "토너먼트 대진", "Playoff bracket")}
          </h2>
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
          {pick(lang, "참가 신청", "Register")}
        </a>
      )}
    </div>
  );
}

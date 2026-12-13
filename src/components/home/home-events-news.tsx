import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Trophy } from "lucide-react";

import { getRecentTournaments, getUpcomingTournaments } from "@/lib/queries";
import { fmtKstDate, fmtKstShort } from "@/lib/datetime";
import { pick, type Lang } from "@/lib/i18n";
import { SITE, RIFTBOUND_NEWS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Panel, PanelHeader } from "@/components/ui/panel";

const TAG_STYLE: Record<string, string> = {
  공지: "bg-primary-fixed text-on-primary-fixed-variant",
  대회: "bg-secondary-fixed text-on-secondary-fixed-variant",
  이벤트: "bg-tertiary-fixed text-on-tertiary-fixed",
};

/**
 * 홈 — 대회와 공식 소식을 한 카드에 합쳤다.
 * 예전에는 '예정된 대회가 없습니다' 빈 박스와 공식 소식 카드가 따로 떨어져 있었다.
 * 다가오는 대회가 없으면 최근에 끝난 대회를 대신 보여줘서 빈 공간을 남기지 않는다.
 */
export async function HomeEventsNews({ lang }: { lang: Lang }) {
  const [upcoming, recent] = await Promise.all([
    getUpcomingTournaments(3),
    getRecentTournaments(3),
  ]);
  const en = lang === "en";
  const events = upcoming.length > 0 ? upcoming : recent;
  const isRecent = upcoming.length === 0;
  const news = RIFTBOUND_NEWS.slice(0, 3);

  return (
    <Panel labelledBy="home-events-title">
      <PanelHeader
        title={pick(lang, "대회·소식", "Events & news")}
        href={en ? "/en/tournaments" : "/tournaments"}
        linkLabel={pick(lang, "대회 전체", "All events")}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-outline-variant/70">
        {/* 왼쪽 — 대회 */}
        <div className="border-b border-outline-variant/70 lg:border-b-0">
          <p className="flex items-center gap-1.5 px-3.5 pb-1 pt-2.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-on-surface-variant">
            {isRecent ? (
              <Trophy className="h-3.5 w-3.5 text-secondary" />
            ) : (
              <CalendarDays className="h-3.5 w-3.5 text-primary" />
            )}
            {isRecent ? pick(lang, "최근 대회", "Recent events") : pick(lang, "다가오는 대회", "Upcoming events")}
          </p>

          {events.length === 0 ? (
            <div className="flex items-center justify-between gap-3 px-3.5 py-3">
              <p className="text-[12px] text-on-surface-variant">
                {pick(lang, "등록된 대회 일정이 아직 없습니다.", "No events listed yet.")}
              </p>
              <Link
                href={en ? "/en/shops" : "/shops"}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-outline-variant px-2.5 py-1.5 text-[11.5px] font-semibold text-on-surface-variant transition hover:border-primary/40 hover:text-primary"
              >
                {pick(lang, "주변 매장", "Local stores")}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-outline-variant/60">
              {events.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`${en ? "/en" : ""}/tournaments/${t.slug}`}
                    className="group flex items-center justify-between gap-3 px-3.5 py-2.5 transition hover:bg-surface-container-low"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="min-w-0 truncate text-[13px] font-medium text-on-surface group-hover:text-primary">
                        {t.name}
                      </span>
                      {isRecent && (
                        <span className="shrink-0 rounded-[3px] bg-surface-container px-1.5 py-0.5 text-[10px] font-semibold text-on-surface-variant">
                          {pick(lang, "종료", "Final")}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 text-[11px] tabular-nums text-on-surface-variant">
                      {fmtKstShort(t.starts_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 오른쪽 — 공식 소식 */}
        <div>
          <p className="flex items-center justify-between px-3.5 pb-1 pt-2.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-on-surface-variant">
            <span>{pick(lang, "공식 소식", "Official news")}</span>
            <a
              href={SITE.officialSite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-semibold normal-case tracking-normal text-outline transition hover:text-primary"
            >
              playriftbound.com
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </p>
          <ul className="divide-y divide-outline-variant/60">
            {news.map((n) => (
              <li key={n.url}>
                <a
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2 px-3.5 py-2.5 transition hover:bg-surface-container-low"
                >
                  <span
                    className={cn(
                      "shrink-0 rounded-[3px] px-1.5 py-0.5 text-[10px] font-semibold",
                      TAG_STYLE[n.tag] ?? "bg-surface-container text-on-surface-variant",
                    )}
                  >
                    {pick(lang, n.tag, n.tagEn)}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] text-on-surface group-hover:text-primary">
                    {pick(lang, n.title, n.titleEn)}
                  </span>
                  <time className="shrink-0 text-[11px] text-outline" dateTime={n.date}>
                    {fmtKstDate(n.date)}
                  </time>
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-1.5 border-t border-outline-variant/70 px-3.5 py-2.5">
            {[
              { href: SITE.officialSite, label: pick(lang, "공식 홈페이지", "Official site") },
              { href: SITE.officialTwitter, label: pick(lang, "공식 X", "Official X") },
              { href: SITE.officialYoutube, label: pick(lang, "공식 유튜브", "Official YouTube") },
            ].map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 rounded-[3px] bg-surface-container px-2 py-1 text-[11px] font-semibold text-on-surface-variant transition hover:bg-surface-container-high hover:text-on-surface"
              >
                {l.label}
                <ArrowUpRight className="h-3 w-3 opacity-70" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}

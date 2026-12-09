import Link from "next/link";
import { CalendarDays } from "lucide-react";

import { getUpcomingTournaments } from "@/lib/queries";
import { fmtKstShort } from "@/lib/datetime";
import { pick, type Lang } from "@/lib/i18n";
import { Panel, PanelHeader } from "@/components/ui/panel";

/** 홈 — 다가오는 대회. */
export async function HomeExtras({ lang }: { lang: Lang }) {
  const tournaments = await getUpcomingTournaments(4);
  const en = lang === "en";

  return (
    <Panel labelledBy="home-events-title">
      <PanelHeader
        title={pick(lang, "다가오는 대회", "Upcoming events")}
        href={en ? "/en/tournaments" : "/tournaments"}
        linkLabel={pick(lang, "전체", "All")}
      />
      {tournaments.length === 0 ? (
        <p className="flex items-center justify-center gap-2 px-3.5 py-6 text-center text-[12px] text-on-surface-variant">
          <CalendarDays className="h-4 w-4 text-outline" />
          {pick(lang, "예정된 대회가 없습니다.", "No upcoming events.")}
        </p>
      ) : (
        <ul className="divide-y divide-outline-variant/70">
          {tournaments.map((t) => (
            <li key={t.id}>
              <Link
                href={`${en ? "/en" : ""}/tournaments/${t.slug}`}
                className="group flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-surface-container-low"
              >
                <span className="min-w-0 truncate text-[13px] font-medium text-on-surface group-hover:text-primary">
                  {t.name}
                </span>
                <span className="shrink-0 text-[11px] tabular-nums text-on-surface-variant">
                  {fmtKstShort(t.starts_at)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

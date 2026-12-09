import Link from "next/link";
import { Trophy } from "lucide-react";

import { getUpcomingTournaments } from "@/lib/queries";
import { fmtKstShort } from "@/lib/datetime";
import { pick, type Lang } from "@/lib/i18n";

/** 홈 하단 — 다가오는 대회. */
export async function HomeExtras({ lang }: { lang: Lang }) {
  const tournaments = await getUpcomingTournaments(4);

  return (
    <div className="note-card p-4">
      <div className="mb-2 flex items-center justify-between pr-3">
        <h3 className="flex items-center gap-1.5 text-label-lg font-bold text-ink">
          <Trophy className="h-4 w-4" />
          {pick(lang, "다가오는 대회", "Upcoming events")}
        </h3>
        <Link href={lang === "en" ? "/en/tournaments" : "/tournaments"} className="text-label-sm text-ink-soft hover:text-primary-strong">
          {pick(lang, "더보기", "See all")}
        </Link>
      </div>
      {tournaments.length === 0 ? (
        <p className="py-3 text-center text-body-sm text-ink-soft">
          {pick(lang, "예정된 대회가 없습니다.", "No upcoming events.")}
        </p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {tournaments.map((t) => (
            <li key={t.id}>
              <Link href={`${lang === "en" ? "/en" : ""}/tournaments/${t.slug}`} className="block hover:text-primary-strong">
                <span className="block truncate text-body-sm font-semibold text-ink">{t.name}</span>
                <span className="block text-[12px] text-ink-soft">{fmtKstShort(t.starts_at)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

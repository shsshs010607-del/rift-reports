import Link from "next/link";
import { ArrowRight, ChevronRight, Star } from "lucide-react";

import {
  addDays,
  eventKind,
  fmtShortDay,
  kstToday,
  type RiftEvent,
} from "@/lib/events";
import { getEventsData } from "@/lib/events-data";
import { pick, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * 홈 — 오늘·다가오는 대회 일정 (OP.GG 매치 리스트 톤).
 *
 * /events 와 같은 스냅샷(Supabase event_sync_cache, 없으면 data/events.json)을
 * 같은 eventKind 규칙으로 읽는다. 제목에
 * '스토어 예선'이 있어 공식 유형이 잘못 적힌 이벤트도 여기서 바로 잡힌다.
 * 1R 부전승 스토어 예선을 먼저 3개까지 고르고, 남은 자리는 오늘/가장 가까운
 * 일정으로 채운 뒤 날짜순으로 보여 준다. "오늘" 판정은 서버 렌더 시점(KST)이다.
 */
export async function HomeSchedule({ lang }: { lang: Lang }) {
  const en = lang === "en";
  const { events } = await getEventsData();
  const today = kstToday();
  const base = en ? "/en" : "";

  const byDateThenTime = (a: RiftEvent, b: RiftEvent) =>
    a.date === b.date ? (a.time || "99:99").localeCompare(b.time || "99:99") : a.date < b.date ? -1 : 1;

  const upcoming = events
    .filter((e) => e.date >= today)
    .map((e) => {
      const kind = eventKind(e);
      return kind === e.kind ? e : { ...e, kind };
    })
    .sort(byDateThenTime);

  if (upcoming.length === 0) return null;

  const byePicks = upcoming.filter((e) => e.kind === "store_qualifier" && e.bye).slice(0, 3);
  const byeIds = new Set(byePicks.map((e) => e.id));
  const fill = upcoming.filter((e) => !byeIds.has(e.id)).slice(0, 6 - byePicks.length);
  // 1R 부전승 스토어 예선을 먼저, 그다음 오늘·가장 가까운 일정 순으로.
  const rows = [...byePicks.sort(byDateThenTime), ...fill.sort(byDateThenTime)].slice(0, 6);

  const todayCount = upcoming.filter((e) => e.date === today).length;

  return (
    <section
      aria-labelledby="home-schedule-title"
      className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest"
    >
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-outline-variant bg-[#0b1220] px-3.5 py-2.5 text-white sm:px-4">
        <h2
          id="home-schedule-title"
          className="flex items-center gap-2 text-[14px] font-bold tracking-[-0.01em] text-white"
        >
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f59e0b] opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#f59e0b]" />
          </span>
          {pick(lang, "오늘 · 다가오는 대회 일정", "Today & upcoming events")}
        </h2>
        <span className="rounded-[3px] border border-[#f59e0b]/45 bg-[#f59e0b]/15 px-1.5 py-0.5 text-[10.5px] font-extrabold leading-none tabular-nums text-[#fbbf24]">
          {pick(lang, `오늘 ${todayCount}개`, `${todayCount} today`)}
        </span>
        <span className="hidden text-[11px] text-slate-400 md:inline">
          {pick(lang, "1R 부전승 스토어 예선 우선", "1R bye qualifiers first")}
        </span>
        <Link
          href={`${base}/events`}
          className="ml-auto inline-flex shrink-0 items-center gap-0.5 text-[12px] font-bold text-slate-200 transition hover:text-[#fbbf24]"
        >
          {pick(lang, "전체 일정", "All events")}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>

      <ul className="divide-y divide-outline-variant/70">
        {rows.map((e) => (
          <ScheduleRow key={e.id} e={e} lang={lang} today={today} base={base} />
        ))}
      </ul>
    </section>
  );
}

function ScheduleRow({
  e,
  lang,
  today,
  base,
}: {
  e: RiftEvent;
  lang: Lang;
  today: string;
  base: string;
}) {
  const en = lang === "en";
  const pct = e.capacity > 0 ? Math.min(100, Math.round((e.registered / e.capacity) * 100)) : 0;
  const full = e.status === "full" || (e.capacity > 0 && e.registered >= e.capacity);
  const rel = e.date === today ? pick(lang, "오늘", "Today") : e.date === addDays(today, 1) ? pick(lang, "내일", "Tomorrow") : null;
  const isQualifier = e.kind === "store_qualifier";

  return (
    <li>
      <Link
        href={`${base}/events`}
        className="group grid grid-cols-[58px_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 px-3.5 py-2.5 transition-colors hover:bg-surface-container-low sm:grid-cols-[92px_minmax(0,1fr)_150px_16px] sm:gap-x-4 sm:px-4 sm:py-2"
      >
        {/* 시간 — 모바일에서도 날짜 라벨 위·시각 아래로 쌓아 좁은 칸에서 줄바꿈을 막는다 */}
        <div className="flex flex-col items-start gap-0.5">
          <span
            className={cn(
              "whitespace-nowrap text-[10.5px] font-extrabold leading-none",
              rel ? "text-[#b45309] dark:text-[#fbbf24]" : "font-bold text-on-surface-variant",
            )}
          >
            {rel ?? fmtShortDay(e.date, lang)}
          </span>
          <span className="font-display text-[16px] font-extrabold leading-none tabular-nums text-on-surface">
            {e.time || "—"}
          </span>
        </div>

        {/* 유형 배지 + 매장 */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <KindBadge e={e} en={en} />
            <span className="text-[13.5px] font-bold leading-snug text-on-surface">{e.store}</span>
            <span className="text-[11.5px] leading-snug text-on-surface-variant">{e.area}</span>
          </div>
          {(e.status !== "open" || e.lottery || e.onsite) && (
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {e.lottery && <StatusBadge>{pick(lang, "추첨", "Lottery")}</StatusBadge>}
              {e.onsite && <StatusBadge>{pick(lang, "현장 접수", "On-site")}</StatusBadge>}
              {e.status === "full" && (
                <StatusBadge tone="alert">{pick(lang, "정원 마감", "Full")}</StatusBadge>
              )}
              {e.status === "closed" && <StatusBadge>{pick(lang, "마감", "Closed")}</StatusBadge>}
            </div>
          )}
        </div>

        {/* 정원 */}
        <div className="col-start-2 w-full max-w-[190px] sm:col-start-auto sm:max-w-none">
          {e.capacity > 0 && (
            <>
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={cn(
                    "text-[11.5px] font-bold leading-none tabular-nums",
                    full ? "text-coral" : "text-on-surface",
                  )}
                >
                  {e.registered}/{e.capacity}
                  <span className="ml-0.5 text-[10px] font-semibold text-on-surface-variant">
                    {pick(lang, "명", "")}
                  </span>
                </span>
                <span className="text-[10px] font-bold leading-none tabular-nums text-on-surface-variant">
                  {pct}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-[2px] bg-surface-container">
                <div
                  className={cn(
                    "h-full rounded-[2px]",
                    full ? "bg-coral" : isQualifier ? "bg-[#f59e0b]" : "bg-primary",
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </>
          )}
        </div>

        <ChevronRight
          className="hidden h-4 w-4 text-outline transition group-hover:text-[#d97706] sm:block"
          aria-hidden
        />
      </Link>
    </li>
  );
}

function KindBadge({ e, en }: { e: RiftEvent; en: boolean }) {
  if (e.kind === "store_qualifier") {
    if (e.bye) {
      return (
        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-[3px] bg-[#f59e0b] px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-[#1c1206]">
          <Star className="h-2.5 w-2.5 fill-current" aria-hidden />
          {en ? "Store Qualifier · 1R bye" : "스토어 예선 · 1R 부전승"}
        </span>
      );
    }
    return (
      <span className="inline-flex shrink-0 items-center rounded-[3px] bg-[#1d4ed8] px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-white">
        {en ? "Store Qualifier" : "스토어 예선"}
      </span>
    );
  }
  if (e.kind === "nexus_night") {
    return (
      <span className="inline-flex shrink-0 items-center rounded-[3px] bg-primary-fixed px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-primary-strong">
        {en ? "Nexus Night" : "넥서스 나이트"}
      </span>
    );
  }
  const label =
    e.kind === "learn"
      ? en
        ? "Learn to Play"
        : "강습회"
      : e.kind === "skirmish"
        ? en
          ? "Skirmish"
          : "소환사 난전"
        : en
          ? "Event"
          : "이벤트";
  return (
    <span className="inline-flex shrink-0 items-center rounded-[3px] bg-surface-container px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-on-surface-variant">
      {label}
    </span>
  );
}

function StatusBadge({
  children,
  tone = "muted",
}: {
  children: React.ReactNode;
  tone?: "muted" | "alert";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold leading-none",
        tone === "alert"
          ? "bg-error-container text-on-error-container"
          : "bg-surface-container text-on-surface-variant",
      )}
    >
      {children}
    </span>
  );
}

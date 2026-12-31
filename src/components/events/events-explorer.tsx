"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Info, Star } from "lucide-react";

import {
  addDays,
  eventKind,
  fmtDayLabel,
  type EventKind,
  type EventsData,
  type RiftEvent,
} from "@/lib/events";
import { cn } from "@/lib/utils";

type Tab = "store" | "nexus" | "all";
type Region = "all" | "서울" | "경기·인천" | "지방";

const REGIONS: { key: Region; ko: string; en: string }[] = [
  { key: "all", ko: "전국", en: "All" },
  { key: "서울", ko: "서울", en: "Seoul" },
  { key: "경기·인천", ko: "경기·인천", en: "Gyeonggi·Incheon" },
  { key: "지방", ko: "지방", en: "Outside Seoul" },
];

const KIND_LABEL: Record<EventKind, { ko: string; en: string }> = {
  store_qualifier: { ko: "스토어 예선", en: "Store Qualifier" },
  nexus_night: { ko: "넥서스 나이트", en: "Nexus Night" },
  learn: { ko: "강습회", en: "Learn to Play" },
  skirmish: { ko: "소환사 난전", en: "Summoner Skirmish" },
  other: { ko: "이벤트", en: "Event" },
};

type BadgeTone = "bye" | "qualifier" | "nexus" | "lottery" | "full" | "closed" | "onsite";

const BADGE_STYLE: Record<BadgeTone, string> = {
  bye: "bg-secondary-container text-[#451a03]",
  qualifier: "bg-primary-fixed text-primary-strong",
  nexus: "bg-subcanvas text-ink-soft",
  lottery: "bg-tertiary-fixed text-on-tertiary-fixed",
  full: "bg-error-container text-on-error-container",
  closed: "bg-surface-container-high text-on-surface-variant",
  onsite: "bg-surface-container-high text-on-surface-variant",
};

function Badge({ tone, children }: { tone: BadgeTone; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10.5px] font-extrabold leading-none",
        BADGE_STYLE[tone],
      )}
    >
      {children}
    </span>
  );
}

function groupByDate(events: RiftEvent[]): [string, RiftEvent[]][] {
  const map = new Map<string, RiftEvent[]>();
  for (const e of events) {
    const arr = map.get(e.date);
    if (arr) arr.push(e);
    else map.set(e.date, [e]);
  }
  return [...map.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

function EventRow({
  e,
  lang,
  today,
  showKind,
}: {
  e: RiftEvent;
  lang: "ko" | "en";
  today: string;
  showKind: boolean;
}) {
  const T = (ko: string, en: string) => (lang === "en" ? en : ko);
  const pct = e.capacity > 0 ? Math.min(100, Math.round((e.registered / e.capacity) * 100)) : 0;
  const full = e.status === "full" || (e.capacity > 0 && e.registered >= e.capacity);
  const canApply = e.status === "open";
  const actionUrl = e.registerUrl || e.url;

  const kindTone: BadgeTone = e.kind === "store_qualifier" ? "qualifier" : "nexus";

  return (
    <div className="grid grid-cols-[50px_minmax(0,1fr)] items-start gap-x-3 gap-y-2 px-4 py-3 sm:grid-cols-[54px_minmax(0,1fr)_104px_64px_88px] sm:items-center">
      <div className="font-display text-[15px] font-extrabold leading-6 tabular-nums text-ink">
        {e.time || T("미정", "TBD")}
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span className="text-title-md font-bold leading-5 text-ink">{e.store}</span>
          <span className="text-body-sm text-ink-soft">{e.area}</span>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-1">
          {e.bye && (
            <Badge tone="bye">
              <Star className="h-2.5 w-2.5 fill-current" />
              {T("1R 부전승", "1R bye")}
            </Badge>
          )}
          {showKind && <Badge tone={kindTone}>{KIND_LABEL[e.kind][lang]}</Badge>}
          {e.lottery && <Badge tone="lottery">{T("추첨", "Lottery")}</Badge>}
          {e.status === "onsite" && <Badge tone="onsite">{T("현장 접수", "On-site")}</Badge>}
          {e.status === "full" && <Badge tone="full">{T("정원 마감", "Full")}</Badge>}
          {e.status === "closed" && <Badge tone="closed">{T("마감", "Closed")}</Badge>}
        </div>

        <p className="mt-1 truncate text-body-sm text-ink-soft" title={e.title}>
          {e.title}
        </p>
        {e.note && <p className="mt-0.5 text-body-sm text-ink-soft">{e.note}</p>}
      </div>

      <div className="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-2 sm:contents">
        {e.capacity > 0 && (
          <div className="w-[104px]">
            <div
              className={cn(
                "text-[11.5px] font-bold leading-none tabular-nums",
                full ? "text-coral" : "text-ink-soft",
              )}
            >
              {e.registered}/{e.capacity}
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-subcanvas">
              <div
                className={cn(
                  "h-full rounded-full transition-[width]",
                  full ? "bg-coral" : pct >= 80 ? "bg-secondary-container" : "bg-primary",
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        <div className="text-body-sm font-semibold text-ink-soft">{e.fee}</div>

        <div className="ml-auto sm:ml-0 sm:text-right">
          <a
            href={actionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex items-center gap-0.5 rounded-md px-2.5 py-1.5 text-[12px] font-bold transition",
              canApply || e.lottery || e.onsite
                ? "border border-primary/40 bg-primary/5 text-primary-strong hover:bg-primary/10"
                : "border border-line bg-card text-ink-soft hover:border-primary/40 hover:text-primary-strong",
            )}
          >
            {canApply || e.lottery || e.onsite ? T("신청", "Apply") : T("상세", "Details")}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

function DayList({
  events,
  lang,
  today,
  showKind,
  emptyText,
}: {
  events: RiftEvent[];
  lang: "ko" | "en";
  today: string;
  showKind: boolean;
  emptyText: string;
}) {
  const groups = useMemo(() => groupByDate(events), [events]);
  const T = (ko: string, en: string) => (lang === "en" ? en : ko);

  if (groups.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-card px-4 py-10 text-center text-body-md text-ink-soft">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      {groups.map(([date, items], gi) => {
        const rel =
          date === today
            ? T("오늘", "Today")
            : date === addDays(today, 1)
              ? T("내일", "Tomorrow")
              : null;
        return (
          <section key={date} className={cn(gi > 0 && "border-t border-line")}>
            <div className="flex items-center gap-2 bg-subcanvas/80 px-4 py-2">
              <h3 className="text-title-md font-bold text-ink">{fmtDayLabel(date, lang)}</h3>
              {rel && (
                <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-bold leading-none text-primary-strong">
                  {rel}
                </span>
              )}
              <span className="ml-auto text-[11.5px] font-semibold tabular-nums text-ink-soft">
                {items.length}
                {T("개", "")}
              </span>
            </div>
            <div className="divide-y divide-line/70">
              {items.map((e) => (
                <EventRow key={e.id} e={e} lang={lang} today={today} showKind={showKind} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
  star,
}: {
  label: string;
  value: number;
  accent?: string;
  star?: boolean;
}) {
  return (
    <div className="px-4 py-3">
      <div className={cn("flex items-center gap-1 font-display text-[22px] font-extrabold leading-none tabular-nums text-ink", accent)}>
        {star && <Star className="h-4 w-4 fill-current" />}
        {value}
      </div>
      <div className="mt-1.5 text-body-sm text-ink-soft">{label}</div>
    </div>
  );
}

export function EventsExplorer({
  data,
  today,
  lang,
}: {
  data: EventsData;
  today: string;
  lang: "ko" | "en";
}) {
  const [tab, setTab] = useState<Tab>("store");
  const [region, setRegion] = useState<Region>("all");
  const T = (ko: string, en: string) => (lang === "en" ? en : ko);

  // 공식 유형이 잘못 적혔어도 제목에 '스토어 예선'이 있으면 스토어 예선으로 본다.
  const upcoming = useMemo(
    () =>
      data.events
        .filter((e) => e.date >= today)
        .map((e) => {
          const kind = eventKind(e);
          return kind === e.kind ? e : { ...e, kind };
        }),
    [data.events, today],
  );
  const sq = useMemo(() => upcoming.filter((e) => e.kind === "store_qualifier"), [upcoming]);
  const byeEvents = useMemo(() => sq.filter((e) => e.bye), [sq]);
  const normalSq = useMemo(() => sq.filter((e) => !e.bye), [sq]);
  const nexus = useMemo(() => upcoming.filter((e) => e.kind === "nexus_night"), [upcoming]);

  const weekEnd = addDays(today, 6);
  const todayCount = upcoming.filter((e) => e.date === today).length;
  const weekCount = upcoming.filter((e) => e.date <= weekEnd).length;

  const inRegion = (e: RiftEvent) => region === "all" || e.region === region;

  const tabEvents = tab === "store" ? sq : tab === "nexus" ? nexus : upcoming;

  const regionCount = (r: Region) =>
    r === "all" ? tabEvents.length : tabEvents.filter((e) => e.region === r).length;

  const byeFiltered = byeEvents.filter(inRegion);
  const normalFiltered = normalSq.filter(inRegion);
  const nexusFiltered = nexus.filter(inRegion);
  const allFiltered = upcoming.filter(inRegion);

  // 아직 스토어 예선 일정이 올라오지 않은 부전승 시범 매장
  const scheduledByeStores = new Set(byeEvents.map((e) => e.bye));
  const pendingByeStores = data.byeNotice.stores.filter((s) => !scheduledByeStores.has(s.id));

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "store", label: T("스토어 예선", "Store Qualifiers"), count: sq.length },
    { key: "nexus", label: T("넥서스 나이트", "Nexus Night"), count: nexus.length },
    { key: "all", label: T("전체", "All"), count: upcoming.length },
  ];

  return (
    <div>
      {/* 요약 숫자 */}
      <div className="mb-5 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-card sm:grid-cols-4 sm:divide-x sm:divide-line">
        <Stat label={T("예정 스토어 예선", "Store qualifiers")} value={sq.length} accent="text-primary-strong" />
        <Stat
          label={T("1R 부전승 대상", "1R bye qualifiers")}
          value={byeEvents.length}
          accent="text-secondary"
          star
        />
        <Stat label={T("이번 주 일정", "Next 7 days")} value={weekCount} />
        <Stat label={T("오늘 일정", "Today")} value={todayCount} />
      </div>

      {/* 유형 탭 */}
      <div role="tablist" aria-label={T("일정 종류", "Event type")} className="flex items-center gap-5 border-b border-line">
        {tabs.map((t) => {
          const on = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(t.key)}
              className={cn(
                "-mb-px flex items-center gap-1.5 border-b-2 pb-2.5 text-[15px] font-bold transition",
                on ? "border-primary text-ink" : "border-transparent text-ink-soft hover:text-ink",
              )}
            >
              {t.label}
              <span className={cn("text-[12px] font-bold tabular-nums", on ? "text-primary-strong" : "text-ink-soft/70")}>
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 지역 필터 */}
      <div className="mb-5 mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[11.5px] font-semibold text-ink-soft">{T("지역", "Region")}</span>
        <div
          role="group"
          aria-label={T("지역", "Region")}
          className="inline-flex flex-wrap items-center rounded-md border border-line bg-card p-0.5"
        >
          {REGIONS.map((r) => {
            const on = region === r.key;
            const n = regionCount(r.key);
            return (
              <button
                key={r.key}
                type="button"
                aria-pressed={on}
                onClick={() => setRegion(r.key)}
                className={cn(
                  "rounded-[3px] px-2.5 py-1 text-[12px] transition",
                  on
                    ? "bg-surface-container-high font-bold text-ink"
                    : "font-semibold text-ink-soft hover:text-ink",
                )}
              >
                {r[lang]}
                <span className={cn("ml-1 tabular-nums", on ? "text-ink-soft" : "text-ink-soft/60")}>{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      {tab === "store" && (
        <div className="flex flex-col gap-8">
          {/* ① 1R 부전승 시범 매장 */}
          <section aria-labelledby="events-bye">
            <div className="mb-2.5 rounded-r-md border-l-4 border-secondary-container pl-3">
              <h2 id="events-bye" className="flex flex-wrap items-center gap-1.5 font-display text-title-lg font-bold text-ink">
                <Star className="h-4 w-4 fill-secondary-container text-secondary-container" />
                {T("1R 부전승 시범 매장", "1R bye trial stores")}
                <span className="text-body-sm font-bold text-ink-soft">{byeFiltered.length}</span>
              </h2>
              <p className="mt-0.5 text-body-sm text-ink-soft">
                {T(
                  "지정 10개 매장의 스토어 예선에서 우승하면 코리아 메이저 초대권에 1라운드 부전승이 붙습니다. 준우승은 초대권만 받습니다.",
                  "Win a store qualifier at one of the 10 trial stores and get a Korea Major invite plus a round 1 bye.",
                )}
              </p>
            </div>

            <DayList
              events={byeFiltered}
              lang={lang}
              today={today}
              showKind
              emptyText={T(
                region === "all"
                  ? "예정된 부전승 매장 스토어 예선이 없습니다."
                  : "선택한 지역에 예정된 부전승 매장 스토어 예선이 없습니다.",
                "No 1R bye store qualifiers match this filter.",
              )}
            />

            {pendingByeStores.length > 0 && (
              <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-dashed border-line bg-subcanvas/50 px-4 py-3 text-body-sm text-ink-soft">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                <p>
                  <span className="font-bold text-ink">
                    {T("스토어 예선 일정 미등록 시범 매장", "Trial stores without a listed qualifier yet")} {pendingByeStores.length}
                    {T("곳", "")}
                  </span>
                  {" · "}
                  {T(
                    "아직 일정이 올라오지 않았습니다. 공지가 올라오는 대로 자동으로 여기에 표시됩니다.",
                    "No qualifier schedule is listed yet. They will show up here automatically once posted.",
                  )}
                  <br />
                  <span className="mt-1 inline-block text-ink">
                    {pendingByeStores.map((s) => `${s.name}(${s.area})`).join(" · ")}
                  </span>
                </p>
              </div>
            )}
          </section>

          {/* ② 일반 스토어 예선 */}
          <section aria-labelledby="events-sq">
            <div className="mb-2.5 rounded-r-md border-l-4 border-primary pl-3">
              <h2 id="events-sq" className="flex flex-wrap items-center gap-1.5 font-display text-title-lg font-bold text-ink">
                {T("스토어 예선", "Store Qualifiers")}
                <span className="text-body-sm font-bold text-ink-soft">{normalFiltered.length}</span>
              </h2>
              <p className="mt-0.5 text-body-sm text-ink-soft">
                {T(
                  "시범 매장이 아닌 곳에서 열리는 스토어 예선입니다. 우승과 준우승에게 코리아 메이저 초대권이 갑니다. 전부 참가비 무료입니다.",
                  "Store qualifiers outside the trial stores. Top 2 earn a Korea Major invite. All are free to enter.",
                )}
              </p>
            </div>
            <DayList
              events={normalFiltered}
              lang={lang}
              today={today}
              showKind
              emptyText={T("조건에 맞는 스토어 예선이 없습니다.", "No store qualifiers match this filter.")}
            />
          </section>
        </div>
      )}

      {tab === "nexus" && (
        <section aria-labelledby="events-nexus">
          <div className="mb-2.5">
            <h2 id="events-nexus" className="font-display text-title-lg font-bold text-ink">
              {T("넥서스 나이트", "Nexus Night")}
              <span className="ml-1.5 text-body-sm font-bold text-ink-soft">{nexusFiltered.length}</span>
            </h2>
            <p className="mt-0.5 text-body-sm text-ink-soft">
              {T(
                "전국 카드샵에서 매주 열리는 정기 플레이 프로그램입니다. 참가하면 넥서스 나이트 프로모 팩을 받습니다.",
                "The weekly store play program. Every participant gets a Nexus Night promo pack.",
              )}
            </p>
          </div>
          <DayList
            events={nexusFiltered}
            lang={lang}
            today={today}
            showKind={false}
            emptyText={T("조건에 맞는 넥서스 나이트가 없습니다.", "No Nexus Nights match this filter.")}
          />
        </section>
      )}

      {tab === "all" && (
        <section aria-labelledby="events-all">
          <div className="mb-2.5">
            <h2 id="events-all" className="font-display text-title-lg font-bold text-ink">
              {T("전체 일정", "All events")}
              <span className="ml-1.5 text-body-sm font-bold text-ink-soft">{allFiltered.length}</span>
            </h2>
            <p className="mt-0.5 text-body-sm text-ink-soft">
              {T(
                "스토어 예선, 넥서스 나이트, 강습회를 한 목록에 모았습니다.",
                "Store qualifiers, Nexus Nights and Learn to Play sessions in one list.",
              )}
            </p>
          </div>
          <DayList
            events={allFiltered}
            lang={lang}
            today={today}
            showKind
            emptyText={T("조건에 맞는 일정이 없습니다.", "No events match this filter.")}
          />
        </section>
      )}
    </div>
  );
}

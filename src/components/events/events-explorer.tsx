"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Bell, BellRing, Info, RotateCcw, Search, Star, X } from "lucide-react";

import {
  addDays,
  eventKind,
  fmtDayLabel,
  fmtShortDay,
  type EventKind,
  type EventsData,
  type RiftEvent,
} from "@/lib/events";
import {
  buildSearchDoc,
  docMatches,
  filterKey,
  filterLabel,
  inTab,
  parseQuery,
  type EventFilter,
  type EventsTab,
} from "@/lib/events-search";
import type {
  EventAlertSubscriptionView,
  EventAlertsListResponse,
  EventAlertsMutationResponse,
} from "@/lib/events-alerts";
import { cn } from "@/lib/utils";

const SIDO_ORDER = [
  "서울",
  "경기",
  "인천",
  "부산",
  "대구",
  "대전",
  "광주",
  "울산",
  "세종",
  "강원",
  "충북",
  "충남",
  "전북",
  "전남",
  "경북",
  "경남",
  "제주",
];

const EN_SIDO: Record<string, string> = {
  서울: "Seoul",
  경기: "Gyeonggi",
  인천: "Incheon",
  부산: "Busan",
  대구: "Daegu",
  대전: "Daejeon",
  광주: "Gwangju",
  울산: "Ulsan",
  세종: "Sejong",
  강원: "Gangwon",
  충북: "Chungbuk",
  충남: "Chungnam",
  전북: "Jeonbuk",
  전남: "Jeonnam",
  경북: "Gyeongbuk",
  경남: "Gyeongnam",
  제주: "Jeju",
};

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

type AlertsState = "loading" | "ready" | "signed_out" | "unavailable";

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
  alertsState,
  watched,
  alertBusy,
  onToggleWatch,
}: {
  e: RiftEvent;
  lang: "ko" | "en";
  today: string;
  showKind: boolean;
  alertsState: AlertsState;
  watched: boolean;
  alertBusy: boolean;
  onToggleWatch: (e: RiftEvent) => void;
}) {
  const T = (ko: string, en: string) => (lang === "en" ? en : ko);
  const pct = e.capacity > 0 ? Math.min(100, Math.round((e.registered / e.capacity) * 100)) : 0;
  const full = e.status === "full" || (e.capacity > 0 && e.registered >= e.capacity);
  const canApply = e.status === "open";
  const actionUrl = e.registerUrl || e.url;

  const kindTone: BadgeTone = e.kind === "store_qualifier" ? "qualifier" : "nexus";

  return (
    <div className="grid grid-cols-[50px_minmax(0,1fr)] items-start gap-x-3 gap-y-2 px-4 py-3 sm:grid-cols-[54px_minmax(0,1fr)_104px_64px_122px] sm:items-center">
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

        <div className="ml-auto flex items-center gap-1.5 sm:ml-0 sm:justify-end">
          {alertsState !== "unavailable" && (
            <button
              type="button"
              onClick={() => onToggleWatch(e)}
              disabled={alertsState === "loading" || alertBusy}
              aria-pressed={watched}
              aria-label={
                watched
                  ? T(`${e.store} 알림 해제`, `Remove alert for ${e.store}`)
                  : T(`${e.store} 알림 받기`, `Alert me for ${e.store}`)
              }
              title={
                watched
                  ? T("알림 받는 중 — 누르면 해제", "Alert on — click to remove")
                  : alertsState === "signed_out"
                    ? T("로그인 후 알림 받기", "Sign in to get alerts")
                    : T("이 대회 알림 받기", "Alert me for this event")
              }
              className={cn(
                "inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-md border transition disabled:opacity-50",
                watched
                  ? "border-primary/60 bg-primary/10 text-primary-strong"
                  : "border-line bg-card text-ink-soft hover:border-primary/40 hover:text-primary-strong",
              )}
            >
              {watched ? <BellRing className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
            </button>
          )}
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
  emptyAction,
  alertsState,
  watchedIds,
  alertBusy,
  onToggleWatch,
}: {
  events: RiftEvent[];
  lang: "ko" | "en";
  today: string;
  showKind: boolean;
  emptyText: string;
  emptyAction?: React.ReactNode;
  alertsState: AlertsState;
  watchedIds: Set<string>;
  alertBusy: string | null;
  onToggleWatch: (e: RiftEvent) => void;
}) {
  const groups = useMemo(() => groupByDate(events), [events]);
  const T = (ko: string, en: string) => (lang === "en" ? en : ko);

  if (groups.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-line bg-card px-4 py-10 text-center text-body-md text-ink-soft">
        <span>{emptyText}</span>
        {emptyAction}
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
                <EventRow
                  key={e.id}
                  e={e}
                  lang={lang}
                  today={today}
                  showKind={showKind}
                  alertsState={alertsState}
                  watched={watchedIds.has(e.id)}
                  alertBusy={alertBusy === `event:${e.id}`}
                  onToggleWatch={onToggleWatch}
                />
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
  const [tab, setTab] = useState<EventsTab>("store");
  const [sido, setSido] = useState("");
  const [area, setArea] = useState("");
  const [q, setQ] = useState("");
  const T = (ko: string, en: string) => (lang === "en" ? en : ko);
  const router = useRouter();

  // ── 로그인 알림 상태 ────────────────────────────────────────────────────────
  const [alertsState, setAlertsState] = useState<AlertsState>("loading");
  const [subs, setSubs] = useState<EventAlertSubscriptionView[]>([]);
  const [alertBusy, setAlertBusy] = useState<string | null>(null);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  const loadAlerts = useCallback(async () => {
    try {
      const res = await fetch("/api/events/alerts", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = (await res.json()) as EventAlertsListResponse;
      if (!body.signedIn) {
        setAlertsState("signed_out");
        setSubs([]);
        return;
      }
      if (!body.ready) {
        setAlertsState("unavailable");
        setSubs([]);
        setAlertMsg(body.message ?? null);
        return;
      }
      setAlertsState("ready");
      setSubs(body.subscriptions ?? []);
    } catch {
      setAlertsState("unavailable");
    }
  }, []);

  useEffect(() => {
    void loadAlerts();
  }, [loadAlerts]);

  const goLogin = useCallback(() => {
    router.push(`/login?next=${encodeURIComponent("/events")}`);
  }, [router]);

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
  const nexus = useMemo(() => upcoming.filter((e) => e.kind === "nexus_night"), [upcoming]);

  const weekEnd = addDays(today, 6);
  const todayCount = upcoming.filter((e) => e.date === today).length;
  const weekCount = upcoming.filter((e) => e.date <= weekEnd).length;

  // ── 검색·지역 필터 ──────────────────────────────────────────────────────────
  const docs = useMemo(() => new Map(upcoming.map((e) => [e.id, buildSearchDoc(e)])), [upcoming]);
  const tokens = useMemo(() => parseQuery(q), [q]);

  // 현재 탭 + 검색어까지 적용한 목록. 시/도 칩 건수도 이 목록 기준이라
  // 검색어를 치면 각 지역에 몇 건이 맞는지 바로 보인다.
  const searchBase = useMemo(
    () => upcoming.filter((e) => inTab(e, tab) && docMatches(docs.get(e.id)!, tokens)),
    [upcoming, docs, tab, tokens],
  );

  const sidoCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of searchBase) m.set(e.sido, (m.get(e.sido) ?? 0) + 1);
    return m;
  }, [searchBase]);

  const sidoOptions = useMemo(() => {
    const keys = [...sidoCounts.keys()];
    if (sido && !keys.includes(sido)) keys.unshift(sido);
    return keys.sort((a, b) => {
      const ia = SIDO_ORDER.indexOf(a);
      const ib = SIDO_ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, "ko");
    });
  }, [sidoCounts, sido]);

  const areaCounts = useMemo(() => {
    if (!sido) return [] as { area: string; label: string; count: number }[];
    const m = new Map<string, number>();
    for (const e of searchBase) if (e.sido === sido) m.set(e.area, (m.get(e.area) ?? 0) + 1);
    // 검색어·탭 변경으로 현재 선택한 세부 지역이 0건이 돼도 select 값과 옵션이 어긋나지 않게 남긴다.
    if (area && !m.has(area)) m.set(area, 0);
    return [...m.entries()]
      .map(([a, count]) => ({
        area: a,
        label: a === sido ? (lang === "en" ? "Other" : "기타") : a.replace(sido, "").trim() || a,
        count,
      }))
      .sort((x, y) => y.count - x.count || x.label.localeCompare(y.label, "ko"));
  }, [searchBase, sido, area, lang]);

  const visible = useMemo(
    () => searchBase.filter((e) => (!sido || e.sido === sido) && (!area || e.area === area)),
    [searchBase, sido, area],
  );

  const byeFiltered = visible.filter((e) => e.bye);
  const normalFiltered = visible.filter((e) => !e.bye);
  const nexusFiltered = visible;
  const allFiltered = visible;

  const filterActive = Boolean(q.trim() || sido || area);
  const resetFilters = useCallback(() => {
    setQ("");
    setSido("");
    setArea("");
  }, []);

  const currentFilter: EventFilter = useMemo(
    () => ({ tab, sido, area, q: q.trim() }),
    [tab, sido, area, q],
  );

  // ── 알림 핸들러 ─────────────────────────────────────────────────────────────
  const watchedIds = useMemo(
    () => new Set(subs.filter((s) => s.kind === "event" && s.event_id).map((s) => s.event_id as string)),
    [subs],
  );
  const currentFilterSub = useMemo(() => {
    const key = filterKey(currentFilter);
    return subs.find((s) => s.kind === "filter" && s.filter && filterKey(s.filter) === key);
  }, [subs, currentFilter]);

  const postAlert = useCallback(
    async (
      payload: Record<string, unknown>,
    ): Promise<{ res: Response; body: EventAlertsMutationResponse } | null> => {
      try {
        const res = await fetch("/api/events/alerts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        let body: EventAlertsMutationResponse;
        try {
          body = (await res.json()) as EventAlertsMutationResponse;
        } catch {
          body = { ok: false };
        }
        return { res, body };
      } catch {
        return null;
      }
    },
    [],
  );

  const toggleWatch = useCallback(
    async (e: RiftEvent) => {
      if (alertsState === "loading") return;
      if (alertsState === "signed_out") {
        goLogin();
        return;
      }
      if (alertsState !== "ready") return;

      const watched = watchedIds.has(e.id);
      const busyKey = `event:${e.id}`;
      setAlertBusy(busyKey);
      setAlertMsg(null);
      const out = await postAlert(watched ? { type: "unwatch", eventId: e.id } : { type: "watch", eventId: e.id });
      if (!out || out.res.status === 401) {
        if (out?.res.status === 401) {
          setAlertsState("signed_out");
          setSubs([]);
          goLogin();
        } else {
          setAlertMsg(T("알림을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.", "Could not update the alert. Try again."));
        }
        setAlertBusy(null);
        return;
      }
      if (!out.res.ok || !out.body.ok) {
        if (out.body.ready === false) setAlertsState("unavailable");
        setAlertMsg(out.body.error ?? T("알림을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.", "Could not update the alert. Try again."));
        setAlertBusy(null);
        return;
      }
      if (watched) {
        setSubs((list) => list.filter((s) => !(s.kind === "event" && s.event_id === e.id)));
      } else if (out.body.subscription) {
        const added = out.body.subscription;
        setSubs((list) => [added, ...list.filter((s) => s.id !== added.id)]);
      } else {
        void loadAlerts();
      }
      setAlertBusy(null);
    },
    [alertsState, watchedIds, postAlert, goLogin, loadAlerts],
  );

  const removeSub = useCallback(
    async (id: string) => {
      setAlertBusy(`sub:${id}`);
      setAlertMsg(null);
      const out = await postAlert({ type: "unsubscribe", id });
      if (!out || out.res.status === 401) {
        if (out?.res.status === 401) {
          setAlertsState("signed_out");
          setSubs([]);
        } else {
          setAlertMsg(T("알림을 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.", "Could not remove the alert. Try again."));
        }
        setAlertBusy(null);
        return;
      }
      if (!out.res.ok || !out.body.ok) {
        if (out.body.ready === false) setAlertsState("unavailable");
        setAlertMsg(out.body.error ?? T("알림을 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.", "Could not remove the alert. Try again."));
        setAlertBusy(null);
        return;
      }
      setSubs((list) => list.filter((s) => s.id !== id));
      setAlertBusy(null);
    },
    [postAlert],
  );

  const subscribeFilter = useCallback(async () => {
    if (alertsState === "loading") return;
    if (alertsState === "signed_out") {
      goLogin();
      return;
    }
    if (alertsState !== "ready") return;
    if (currentFilterSub) {
      await removeSub(currentFilterSub.id);
      return;
    }
    setAlertBusy("filter");
    setAlertMsg(null);
    const out = await postAlert({ type: "filter", filter: currentFilter });
    if (!out || out.res.status === 401) {
      if (out?.res.status === 401) {
        setAlertsState("signed_out");
        setSubs([]);
        goLogin();
      } else {
        setAlertMsg(T("알림을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.", "Could not save the alert. Try again."));
      }
      setAlertBusy(null);
      return;
    }
    if (!out.res.ok || !out.body.ok) {
      if (out.body.ready === false) setAlertsState("unavailable");
      setAlertMsg(out.body.error ?? T("알림을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.", "Could not save the alert. Try again."));
      setAlertBusy(null);
      return;
    }
    if (out.body.subscription) {
      const added = out.body.subscription;
      setSubs((list) => [added, ...list.filter((s) => s.id !== added.id)]);
    } else {
      void loadAlerts();
    }
    setAlertBusy(null);
  }, [alertsState, currentFilterSub, removeSub, postAlert, currentFilter, goLogin, loadAlerts]);

  // 아직 스토어 예선 일정이 올라오지 않은 부전승 시범 매장
  const scheduledByeStores = new Set(byeEvents.map((e) => e.bye));
  const pendingByeStores = data.byeNotice.stores.filter((s) => !scheduledByeStores.has(s.id));

  const tabs: { key: EventsTab; label: string; count: number }[] = [
    { key: "store", label: `🏆 ${T("스토어 예선", "Store Qualifiers")}`, count: sq.length },
    { key: "nexus", label: T("넥서스 나이트", "Nexus Night"), count: nexus.length },
    { key: "all", label: T("전체", "All"), count: upcoming.length },
  ];

  const chipCls = (on: boolean) =>
    cn(
      "rounded-[3px] px-2 py-1 text-[12px] transition",
      on ? "bg-surface-container-high font-bold text-ink" : "font-semibold text-ink-soft hover:text-ink",
    );
  const countCls = (on: boolean) => cn("ml-1 tabular-nums", on ? "text-ink-soft" : "text-ink-soft/60");

  const resetButton = filterActive ? (
    <button
      type="button"
      onClick={resetFilters}
      className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-3 py-1.5 text-[12px] font-bold text-ink-soft transition hover:border-primary/40 hover:text-primary-strong"
    >
      <RotateCcw className="h-3.5 w-3.5" />
      {T("필터 초기화", "Reset filters")}
    </button>
  ) : undefined;

  const regionLabel = (s: string) => (lang === "en" ? EN_SIDO[s] ?? s : s);
  const selectedAreaLabel = area
    ? area === sido
      ? regionLabel(area)
      : area.replace(sido, "").trim() || area
    : "";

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

      {/* 검색 · 지역 필터 · 알림 조건 */}
      <div className="mb-5 mt-3 flex flex-col gap-2.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              type="search"
              value={q}
              onChange={(ev) => setQ(ev.target.value)}
              placeholder={T(
                "매장·지역·대회명·유형 검색 (예: 홍대, 강남, 스토어 예선, ㄹㄹㄷㅇㅅ)",
                "Search store, region, event or type (e.g. Hongdae, ㄹㄹㄷㅇㅅ)",
              )}
              aria-label={T("일정 검색", "Search events")}
              className="h-9 w-full rounded-md border border-line bg-card pl-8 pr-8 text-body-md text-ink placeholder:text-ink-soft/60 focus:border-primary focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label={T("검색어 지우기", "Clear search")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-ink-soft hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {sido && areaCounts.length > 1 && (
            <select
              value={area}
              onChange={(ev) => setArea(ev.target.value)}
              aria-label={T("세부 지역", "District")}
              className="h-9 rounded-md border border-line bg-card px-2 text-[13px] font-semibold text-ink focus:border-primary focus:outline-none sm:w-44"
            >
              <option value="">
                {`${regionLabel(sido)} ${T("전체", "all")} (${areaCounts.reduce((n, a) => n + a.count, 0)})`}
              </option>
              {areaCounts.map((a) => (
                <option key={a.area} value={a.area}>
                  {`${a.label} (${a.count})`}
                </option>
              ))}
            </select>
          )}
          {filterActive && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-9 items-center justify-center gap-1 rounded-md border border-line bg-card px-3 text-[12.5px] font-bold text-ink-soft transition hover:border-primary/40 hover:text-primary-strong"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {T("초기화", "Reset")}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <span className="text-[11.5px] font-bold text-ink-soft">{T("지역", "Region")}</span>
          <div
            role="group"
            aria-label={T("지역", "Region")}
            className="inline-flex flex-wrap items-center gap-0.5 rounded-md border border-line bg-card p-0.5"
          >
            <button
              type="button"
              aria-pressed={!sido}
              onClick={() => {
                setSido("");
                setArea("");
              }}
              className={chipCls(!sido)}
            >
              {T("전국", "All")}
              <span className={countCls(!sido)}>{searchBase.length}</span>
            </button>
            {sidoOptions.map((s) => {
              const on = sido === s;
              const n = sidoCounts.get(s) ?? 0;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setSido(on ? "" : s);
                    setArea("");
                  }}
                  className={chipCls(on)}
                >
                  {regionLabel(s)}
                  <span className={countCls(on)}>{n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <p className="text-body-sm text-ink-soft">
            {T("검색 결과", "Results")}{" "}
            <b className="font-bold tabular-nums text-ink">{visible.length}</b>
            {T("건", "")}
            {sido && (
              <span>
                {" "}
                · {regionLabel(sido)}
                {selectedAreaLabel && selectedAreaLabel !== regionLabel(sido) ? ` ${selectedAreaLabel}` : ""}
              </span>
            )}
            {q.trim() && <span> · “{q.trim()}”</span>}
          </p>

          {alertsState === "loading" ? (
            <span className="text-[12px] text-ink-soft">{T("알림 상태 확인 중…", "Checking alerts…")}</span>
          ) : alertsState === "unavailable" ? (
            <span className="text-[12px] text-ink-soft">{T("관심 대회 알림 기능 준비 중입니다.", "Event alerts are not available yet.")}</span>
          ) : currentFilterSub ? (
            <button
              type="button"
              disabled={alertBusy === "filter" || alertBusy === `sub:${currentFilterSub.id}`}
              onClick={() => void subscribeFilter()}
              className="inline-flex items-center gap-1.5 rounded-md border border-primary/50 bg-primary/10 px-2.5 py-1.5 text-[12px] font-bold text-primary-strong transition hover:bg-primary/15 disabled:opacity-60"
            >
              <BellRing className="h-3.5 w-3.5" />
              {T("이 조건 새 대회 알림 받는 중", "Alert on for this filter")}
            </button>
          ) : (
            <button
              type="button"
              disabled={alertBusy === "filter"}
              onClick={() => void subscribeFilter()}
              className="inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-2.5 py-1.5 text-[12px] font-bold text-ink-soft transition hover:border-primary/50 hover:text-primary-strong disabled:opacity-60"
            >
              <Bell className="h-3.5 w-3.5" />
              {T("이 조건 새 대회 알림 받기", "Alert me for new events matching this")}
            </button>
          )}
        </div>

        {alertsState === "signed_out" && (
          <p className="text-[12px] text-ink-soft">
            {T("로그인하면 관심 대회·조건을 저장하고 헤더 종 아이콘으로 알림을 받을 수 있어요.", "Sign in to save event alerts and get them under the bell icon.")}{" "}
            <button type="button" onClick={goLogin} className="font-bold text-primary-strong hover:underline">
              {T("로그인", "Sign in")}
            </button>
          </p>
        )}

        {alertMsg && (
          <p role="status" className="text-[12px] font-semibold text-error">
            {alertMsg}
          </p>
        )}

        {alertsState === "ready" && subs.length > 0 && (
          <div className="overflow-hidden rounded-md border border-line bg-card">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 border-b border-line px-3 py-2">
              <span className="inline-flex items-center gap-1 text-[12.5px] font-bold text-ink">
                <BellRing className="h-3.5 w-3.5 text-primary-strong" />
                {T("내 알림", "My alerts")}
                <span className="tabular-nums text-ink-soft">{subs.length}</span>
              </span>
              <span className="text-[11.5px] text-ink-soft">
                {T(
                  "새 대회·일정 변경이 잡히면 헤더 종 아이콘 알림으로 쌓입니다. 웹푸시·이메일 발송은 아직 미연동입니다.",
                  "New or changed events land under the bell icon. Web push and email are not connected yet.",
                )}
              </span>
            </div>
            <ul className="divide-y divide-line/70">
              {subs.map((s) => (
                <li key={s.id} className="flex items-center gap-2 px-3 py-2 text-body-sm">
                  <span
                    className={cn(
                      "shrink-0 rounded px-1.5 py-0.5 text-[10.5px] font-extrabold leading-none",
                      s.kind === "event" ? "bg-primary-fixed text-primary-strong" : "bg-subcanvas text-ink-soft",
                    )}
                  >
                    {s.kind === "event" ? T("대회", "Event") : T("조건", "Filter")}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-ink">
                    {s.kind === "event"
                      ? [
                          s.event_date ? fmtShortDay(s.event_date, lang) : "",
                          s.event_store ?? "",
                          s.event_title ? `· ${s.event_title}` : "",
                        ]
                          .filter(Boolean)
                          .join(" ")
                      : [
                          s.filter ? filterLabel(s.filter, lang) : "",
                          typeof s.match_count === "number"
                            ? `· ${T("현재", "now")} ${s.match_count}${T("건", "")}`
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                  </span>
                  <button
                    type="button"
                    onClick={() => void removeSub(s.id)}
                    disabled={alertBusy === `sub:${s.id}` || alertBusy === "filter"}
                    aria-label={T("알림 삭제", "Remove alert")}
                    title={T("알림 삭제", "Remove alert")}
                    className="shrink-0 rounded p-1 text-ink-soft transition hover:bg-error/10 hover:text-error disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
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
                filterActive
                  ? "조건에 맞는 부전승 매장 스토어 예선이 없습니다."
                  : "예정된 부전승 매장 스토어 예선이 없습니다.",
                "No 1R bye store qualifiers match this filter.",
              )}
              emptyAction={resetButton}
              alertsState={alertsState}
              watchedIds={watchedIds}
              alertBusy={alertBusy}
              onToggleWatch={toggleWatch}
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
              emptyAction={resetButton}
              alertsState={alertsState}
              watchedIds={watchedIds}
              alertBusy={alertBusy}
              onToggleWatch={toggleWatch}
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
            emptyAction={resetButton}
            alertsState={alertsState}
            watchedIds={watchedIds}
            alertBusy={alertBusy}
            onToggleWatch={toggleWatch}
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
            emptyAction={resetButton}
            alertsState={alertsState}
            watchedIds={watchedIds}
            alertBusy={alertBusy}
            onToggleWatch={toggleWatch}
          />
        </section>
      )}
    </div>
  );
}

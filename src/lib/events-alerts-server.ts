import "server-only";

import { z } from "zod";

import { getEventsSnapshot } from "@/lib/events-data";
import {
  eventKind,
  fmtDayLabel,
  fmtShortDay,
  kstToday,
  type EventKind,
  type EventsData,
  type RiftEvent,
} from "@/lib/events";
import {
  buildSearchDoc,
  filterLabel,
  matchesFilter,
  normalizeFilter,
  parseQuery,
  type EventFilter,
  type EventSearchDoc,
} from "@/lib/events-search";
import {
  EVENT_ALERTS_FAIL_MESSAGE,
  EVENT_ALERTS_LIMIT_MESSAGE,
  EVENT_ALERTS_LOGIN_MESSAGE,
  EVENT_ALERTS_RATE_MESSAGE,
  EVENT_ALERTS_READY_MESSAGE,
  type EventAlertSubscriptionView,
} from "@/lib/events-alerts";
import { createAdminClient } from "@/lib/supabase/admin";
import type { EventAlertSubscriptionRow, Json } from "@/lib/types/database";

/**
 * /events 로그인 알림 — 서버 전용.
 *
 *  · 저장(켜기/끄기): 쿠키 세션에서 확인한 user.id 로만 service_role RPC 를 부른다.
 *    (테이블은 RLS 로 anon/authenticated 접근이 전부 막혀 있고, RPC 도 service_role 전용)
 *  · 발송: /api/cron/sync-events 가 일정 스냅샷을 갱신한 뒤 generateEventAlerts() 를 불러
 *    기존 notifications 테이블(user_id 개인 알림, kind='event')에 알림을 쌓는다.
 *    헤더 종 아이콘·/notifications 알림함·읽음/숨김은 기존 흐름을 그대로 탄다.
 *  · 마이그레이션(supabase/migrations/20270102000000_event_alerts.sql) 전에는
 *    ready:false 로 답해 화면이 "준비 중" 상태를 보여 준다(기존 /events 는 정상).
 */

type Admin = ReturnType<typeof createAdminClient>;

type PgLikeError = { code?: string; message?: string; details?: string; hint?: string } | null | undefined;

export function isMissingEventAlertError(error: PgLikeError): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  if (code === "42P01" || code === "PGRST205" || code === "PGRST202") return true;
  const msg = `${error.message ?? ""} ${error.details ?? ""}`;
  return (
    /event_alert_(subscriptions|deliveries|audit|watch_event|unwatch_event|subscribe_filter|unsubscribe|hit_rate)/.test(msg) &&
    /(does not exist|Could not find|schema cache|function)/i.test(msg)
  );
}

// ── 입력 검증 (zod) ────────────────────────────────────────────────────────────
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const stripControl = (v: string) => v.replace(CONTROL_CHARS, "");

/** 한글(초성 포함)·영문·숫자·기본 문장부호만. PostgREST 필터 구분자(, ( ) %) 등은 들어올 수 없다. */
const SAFE_FILTER_TEXT = /^[가-힣ㄱ-ㅎA-Za-z0-9·\s'"“”.,()&+\-_/?#]*$/;

const safeText = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" ? stripControl(v).trim().slice(0, max) : ""),
    z.string().max(max).regex(SAFE_FILTER_TEXT),
  );

export const eventFilterSchema = z.object({
  tab: z.enum(["store", "nexus", "all"]),
  sido: safeText(20),
  area: safeText(40),
  q: safeText(60),
});

export const eventAlertRequestSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("watch"), eventId: z.string().trim().regex(/^[0-9A-Za-z_-]{1,40}$/) }),
  z.object({ type: z.literal("unwatch"), eventId: z.string().trim().regex(/^[0-9A-Za-z_-]{1,40}$/) }),
  z.object({ type: z.literal("filter"), filter: eventFilterSchema }),
  z.object({ type: z.literal("unsubscribe"), id: z.string().uuid() }),
]);

export type EventAlertRequest = z.infer<typeof eventAlertRequestSchema>;

export function firstEventAlertZodMessage(error: z.ZodError): string {
  const issue = error.issues[0];
  return issue?.message ? `입력값을 확인해 주세요. (${issue.path.join(".") || "요청"}: ${issue.message})` : "입력값을 확인해 주세요.";
}

// ── 스냅샷(개별 대회 변경 감지용) ──────────────────────────────────────────────
type EventSnap = {
  title: string;
  store: string;
  area: string;
  date: string;
  time: string;
  status: string;
  kind: EventKind;
  register_url: string | null;
};

function snapOf(e: RiftEvent): EventSnap {
  return {
    title: e.title ?? "",
    store: e.store ?? "",
    area: e.area ?? "",
    date: e.date,
    time: e.time ?? "",
    status: e.status,
    kind: eventKind(e),
    register_url: e.registerUrl ?? null,
  };
}

function effectiveEvents(data: EventsData): RiftEvent[] {
  return data.events.map((e) => {
    const kind = eventKind(e);
    return kind === e.kind ? e : { ...e, kind };
  });
}

function toView(row: EventAlertSubscriptionRow, events?: RiftEvent[]): EventAlertSubscriptionView {
  if (row.kind === "event") {
    const snap = (row.event_snap ?? {}) as Partial<EventSnap>;
    return {
      id: row.id,
      kind: "event",
      event_id: row.event_id,
      event_date: row.event_date ?? (typeof snap.date === "string" ? snap.date : null),
      event_title: typeof snap.title === "string" ? snap.title : null,
      event_store: typeof snap.store === "string" ? snap.store : null,
      event_area: typeof snap.area === "string" ? snap.area : null,
      filter: null,
      created_at: row.created_at,
    };
  }
  const filter = normalizeFilter((row.filter ?? {}) as Partial<EventFilter>);
  let match_count: number | undefined;
  if (events) {
    const tokens = parseQuery(filter.q);
    match_count = events.filter((e) => matchesFilter(e, filter, undefined, tokens)).length;
  }
  return {
    id: row.id,
    kind: "filter",
    event_id: null,
    event_date: null,
    event_title: null,
    event_store: null,
    event_area: null,
    filter,
    match_count,
    created_at: row.created_at,
  };
}

// ── 결과 타입 ──────────────────────────────────────────────────────────────────
export type AlertMutationResult =
  | { ok: true; ready: true; subscription?: EventAlertSubscriptionView; removed?: boolean }
  | { ok: false; httpStatus: number; error: string; ready?: boolean };

type AlertRpcResult = {
  ok?: boolean;
  error?: string;
  id?: string;
  created?: boolean;
  removed?: boolean;
};

function mapRpcFailure(error: PgLikeError): AlertMutationResult {
  if (isMissingEventAlertError(error)) {
    return { ok: false, httpStatus: 503, error: EVENT_ALERTS_READY_MESSAGE, ready: false };
  }
  console.error("[events-alerts] rpc", error);
  return { ok: false, httpStatus: 500, error: EVENT_ALERTS_FAIL_MESSAGE };
}

function mapRpcError(r: AlertRpcResult): AlertMutationResult {
  if (r.error === "rate_limited") return { ok: false, httpStatus: 429, error: EVENT_ALERTS_RATE_MESSAGE };
  if (r.error === "limit_reached") return { ok: false, httpStatus: 409, error: EVENT_ALERTS_LIMIT_MESSAGE };
  if (r.error === "unauthorized") return { ok: false, httpStatus: 401, error: EVENT_ALERTS_LOGIN_MESSAGE };
  if (r.error === "invalid_request") return { ok: false, httpStatus: 400, error: "입력값을 확인해 주세요." };
  return { ok: false, httpStatus: 500, error: EVENT_ALERTS_FAIL_MESSAGE };
}

async function fetchSubscriptionView(
  admin: Admin,
  userId: string,
  id: string,
  events?: RiftEvent[],
): Promise<EventAlertSubscriptionView | undefined> {
  const { data, error } = await admin
    .from("event_alert_subscriptions")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) return undefined;
  return toView(data as EventAlertSubscriptionRow, events);
}

// ── 조회 ───────────────────────────────────────────────────────────────────────
export async function listEventAlerts(
  userId: string,
): Promise<{ ready: boolean; subscriptions: EventAlertSubscriptionView[] }> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("event_alert_subscriptions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    if (isMissingEventAlertError(error)) return { ready: false, subscriptions: [] };
    throw new Error(error.message);
  }
  const rows = (data ?? []) as EventAlertSubscriptionRow[];
  if (rows.length === 0) return { ready: true, subscriptions: [] };

  let events: RiftEvent[] | undefined;
  if (rows.some((r) => r.kind === "filter")) {
    try {
      const snap = await getEventsSnapshot();
      const today = kstToday();
      events = effectiveEvents(snap.data).filter((e) => e.date >= today);
    } catch {
      events = undefined;
    }
  }
  return { ready: true, subscriptions: rows.map((r) => toView(r, events)) };
}

// ── 쓰기 ───────────────────────────────────────────────────────────────────────
/** 개별 대회 알림 켜기. 이벤트 정보는 클라이언트가 아니라 서버 스냅샷에서 읽는다. */
export async function watchEventAlert(userId: string, eventId: string): Promise<AlertMutationResult> {
  const snap = await getEventsSnapshot();
  const today = kstToday();
  const events = effectiveEvents(snap.data);
  const ev = events.find((e) => e.id === eventId);
  if (!ev) return { ok: false, httpStatus: 404, error: "일정을 찾을 수 없습니다." };
  if (ev.date < today) return { ok: false, httpStatus: 400, error: "이미 지난 일정은 알림을 받을 수 없습니다." };

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("event_alert_watch_event", {
    p_user_id: userId,
    p_event: { id: ev.id, ...snapOf(ev) } as unknown as Json,
  });
  if (error) return mapRpcFailure(error);
  const r = (data ?? {}) as AlertRpcResult;
  if (!r.ok || !r.id) return mapRpcError(r);

  const view = await fetchSubscriptionView(admin, userId, r.id, events.filter((e) => e.date >= today));
  return { ok: true, ready: true, subscription: view };
}

export async function unwatchEventAlert(userId: string, eventId: string): Promise<AlertMutationResult> {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("event_alert_unwatch_event", {
    p_user_id: userId,
    p_event_id: eventId,
  });
  if (error) return mapRpcFailure(error);
  const r = (data ?? {}) as AlertRpcResult;
  if (!r.ok) return mapRpcError(r);
  return { ok: true, ready: true, removed: Boolean(r.removed) };
}

/** 선택한 지역·유형·검색어 조건 알림 저장. 구독 시점의 매칭 대회는 baseline 으로 두고 새 대회만 알린다. */
export async function subscribeEventFilter(userId: string, raw: EventFilter): Promise<AlertMutationResult> {
  const filter = normalizeFilter(raw);
  const snap = await getEventsSnapshot();
  const today = kstToday();
  const events = effectiveEvents(snap.data).filter((e) => e.date >= today);
  const tokens = parseQuery(filter.q);
  const baseline = events
    .filter((e) => matchesFilter(e, filter, undefined, tokens))
    .map((e) => e.id)
    .slice(0, 500);

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("event_alert_subscribe_filter", {
    p_user_id: userId,
    p_filter: filter as unknown as Json,
    p_baseline: baseline,
  });
  if (error) return mapRpcFailure(error);
  const r = (data ?? {}) as AlertRpcResult;
  if (!r.ok || !r.id) return mapRpcError(r);

  const view = await fetchSubscriptionView(admin, userId, r.id, events);
  return { ok: true, ready: true, subscription: view };
}

export async function unsubscribeEventAlert(userId: string, id: string): Promise<AlertMutationResult> {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("event_alert_unsubscribe", {
    p_user_id: userId,
    p_id: id,
  });
  if (error) return mapRpcFailure(error);
  const r = (data ?? {}) as AlertRpcResult;
  if (!r.ok) return mapRpcError(r);
  return { ok: true, ready: true, removed: Boolean(r.removed) };
}

// ── sync-events 갱신 시 알림 생성 ──────────────────────────────────────────────
const EVENT_KIND_LABEL: Record<EventKind, string> = {
  store_qualifier: "스토어 예선",
  nexus_night: "넥서스 나이트",
  learn: "강습회",
  skirmish: "소환사 난전",
  other: "이벤트",
};

const STATUS_LABEL: Record<string, string> = {
  open: "신청 가능",
  full: "정원 마감",
  closed: "등록 마감",
  onsite: "현장 접수",
};

export type EventAlertSyncSummary = {
  skipped?: boolean;
  checked?: number;
  notified?: number;
  expired?: number;
  error?: string;
};

type DeliveryClaim = {
  subscription_id: string;
  user_id: string;
  event_id: string;
  alert_type: "new_event" | "event_changed" | "event_reminder" | "event_removed";
  dedupe_key: string;
};

function shortHash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

async function claimDeliveries(admin: Admin, rows: DeliveryClaim[]): Promise<{ id: string; event_id: string }[]> {
  if (rows.length === 0) return [];
  const { data, error } = await admin
    .from("event_alert_deliveries")
    .upsert(rows, {
      onConflict: "subscription_id,event_id,alert_type,dedupe_key",
      ignoreDuplicates: true,
    })
    .select("id, event_id");
  if (error) {
    if (!isMissingEventAlertError(error)) console.error("[events-alerts] delivery claim", error);
    return [];
  }
  return (data ?? []) as { id: string; event_id: string }[];
}

async function linkDeliveries(admin: Admin, ids: string[], notificationId: string): Promise<void> {
  if (ids.length === 0) return;
  const { error } = await admin.from("event_alert_deliveries").update({ notification_id: notificationId }).in("id", ids);
  if (error) console.error("[events-alerts] delivery link", error);
}

async function insertPersonalNotification(
  admin: Admin,
  userId: string,
  n: { title: string; body: string; href: string },
): Promise<string | null> {
  const title = n.title.replace(/\s+/g, " ").trim().slice(0, 120) || "대회 일정 알림";
  const { data, error } = await admin
    .from("notifications")
    .insert({
      user_id: userId,
      kind: "event",
      title,
      body: n.body.trim().slice(0, 1000),
      href: n.href,
      created_by: null,
    })
    .select("id")
    .single();
  if (error) {
    console.error("[events-alerts] notification insert", error);
    return null;
  }
  return (data as { id: string }).id;
}

function diffSnap(prev: Partial<EventSnap>, ev: RiftEvent): { lines: string[]; key: string } {
  const lines: string[] = [];
  const keys: string[] = [];

  const pDate = prev.date ?? "";
  const pTime = prev.time ?? "";
  if (pDate && (pDate !== ev.date || pTime !== (ev.time ?? ""))) {
    const before = `${fmtDayLabel(pDate)}${pTime ? ` ${pTime}` : ""}`;
    const after = `${fmtDayLabel(ev.date)}${ev.time ? ` ${ev.time}` : ""}`;
    lines.push(`일정 변경: ${before} → ${after}`);
    keys.push(`dt:${ev.date}:${ev.time ?? ""}`);
  }
  const pStatus = prev.status ?? "";
  if (pStatus && pStatus !== ev.status) {
    lines.push(`상태 변경: ${STATUS_LABEL[pStatus] ?? pStatus} → ${STATUS_LABEL[ev.status] ?? ev.status}`);
    keys.push(`st:${ev.status}`);
  }
  const pUrl = prev.register_url ?? null;
  const nextUrl = ev.registerUrl ?? null;
  if (pUrl !== nextUrl && nextUrl) {
    lines.push(pUrl ? "신청 링크가 변경되었습니다." : "신청 링크가 등록되었습니다.");
    keys.push(`url:${shortHash(nextUrl)}`);
  }
  if (prev.title && prev.title !== ev.title) {
    lines.push(`대회명 변경: ${ev.title}`);
    keys.push(`title:${shortHash(ev.title)}`);
  }
  if (prev.store && prev.store !== ev.store) {
    lines.push(`매장 변경: ${ev.store}`);
    keys.push(`store:${shortHash(ev.store)}`);
  }
  return { lines, key: keys.join("|") };
}

function isReminderDue(ev: RiftEvent, nowMs: number, todayKst: string): boolean {
  if (!ev.time) return ev.date === todayKst;
  const start = new Date(ev.startsAt).getTime();
  if (!Number.isFinite(start)) return false;
  // 시작 2시간 전부터 시작 시각까지 — sync-events 는 15분마다 돈다.
  return nowMs >= start - 2 * 60 * 60 * 1000 && nowMs < start;
}

async function processEventWatch(args: {
  admin: Admin;
  sub: EventAlertSubscriptionRow;
  eventsById: Map<string, RiftEvent>;
  todayKst: string;
  nowMs: number;
  nowIso: string;
}): Promise<{ notified: number; expired: boolean }> {
  const { admin, sub, eventsById, todayKst, nowMs, nowIso } = args;
  const eventId = sub.event_id!;
  const ev = eventsById.get(eventId);
  let notified = 0;

  if (!ev) {
    // 일정이 이미 지나갔으면 구독만 정리한다.
    if (!sub.event_date || sub.event_date < todayKst) return { notified: 0, expired: true };
    if (!sub.removed_notified) {
      const snap = (sub.event_snap ?? {}) as Partial<EventSnap>;
      const claimed = await claimDeliveries(admin, [
        { subscription_id: sub.id, user_id: sub.user_id, event_id: eventId, alert_type: "event_removed", dedupe_key: "" },
      ]);
      if (claimed.length) {
        const title = `관심 대회가 일정에서 내려갔습니다 · ${snap.store ?? "매장"}`;
        const body = [
          snap.title ?? "",
          `${snap.date ? fmtDayLabel(snap.date) : ""}${snap.time ? ` ${snap.time}` : ""}`.trim(),
          "공식 일정에서 사라졌습니다. 취소됐거나 날짜·매장이 바뀌었을 수 있으니 확인해 보세요.",
        ]
          .filter(Boolean)
          .join("\n");
        const nid = await insertPersonalNotification(admin, sub.user_id, { title, body, href: "/events" });
        if (nid) {
          await linkDeliveries(admin, claimed.map((c) => c.id), nid);
          notified++;
        }
      }
      await admin.from("event_alert_subscriptions").update({ removed_notified: true, updated_at: nowIso }).eq("id", sub.id);
    }
    return { notified, expired: false };
  }

  const prev = (sub.event_snap ?? {}) as Partial<EventSnap>;
  const next = snapOf(ev);
  const patch: {
    event_snap?: Json;
    event_date?: string;
    reminder_key?: string | null;
    removed_notified?: boolean;
  } = {};

  const diffs = diffSnap(prev, ev);
  if (diffs.lines.length) {
    const dedupe = diffs.key.slice(0, 150) || shortHash(diffs.lines.join("|"));
    const claimed = await claimDeliveries(admin, [
      { subscription_id: sub.id, user_id: sub.user_id, event_id: eventId, alert_type: "event_changed", dedupe_key: dedupe },
    ]);
    if (claimed.length) {
      const title = `관심 대회 변경 · ${ev.store} ${EVENT_KIND_LABEL[eventKind(ev)] ?? "대회"}`;
      const body = [
        ev.title,
        `${fmtDayLabel(ev.date)}${ev.time ? ` ${ev.time}` : ""}`,
        ...diffs.lines,
        `매장: ${ev.store} (${ev.area})`,
      ].join("\n");
      const nid = await insertPersonalNotification(admin, sub.user_id, { title, body, href: "/events" });
      if (nid) {
        await linkDeliveries(admin, claimed.map((c) => c.id), nid);
        notified++;
      }
    }
    patch.event_snap = next as unknown as Json;
    patch.event_date = ev.date;
    if (prev.date !== ev.date || (prev.time ?? "") !== (ev.time ?? "")) patch.reminder_key = null;
  }
  if (sub.removed_notified) patch.removed_notified = false;

  const reminderKey = `${ev.id}:${ev.date}:${ev.time ?? ""}`.slice(0, 120);
  const currentReminderKey = patch.reminder_key === null ? null : sub.reminder_key;
  const remindable = ev.status === "open" || ev.status === "onsite";
  if (remindable && isReminderDue(ev, nowMs, todayKst) && currentReminderKey !== reminderKey) {
    const claimed = await claimDeliveries(admin, [
      { subscription_id: sub.id, user_id: sub.user_id, event_id: eventId, alert_type: "event_reminder", dedupe_key: reminderKey },
    ]);
    if (claimed.length) {
      const sameDay = ev.date === todayKst;
      const title = ev.time
        ? `${sameDay ? "오늘" : "곧"} ${ev.time} 시작 · ${ev.store}`
        : `오늘 열리는 대회 · ${ev.store}`;
      const body = [
        ev.title,
        `${fmtDayLabel(ev.date)}${ev.time ? ` ${ev.time}` : " 시간 미정"}`,
        `${ev.store} (${ev.area})`,
      ].join("\n");
      const nid = await insertPersonalNotification(admin, sub.user_id, { title, body, href: "/events" });
      if (nid) {
        await linkDeliveries(admin, claimed.map((c) => c.id), nid);
        notified++;
      }
    }
    patch.reminder_key = reminderKey;
  }

  if (Object.keys(patch).length) {
    await admin
      .from("event_alert_subscriptions")
      .update({ ...patch, updated_at: nowIso })
      .eq("id", sub.id);
  }
  return { notified, expired: false };
}

async function processFilterAlert(args: {
  admin: Admin;
  sub: EventAlertSubscriptionRow;
  events: RiftEvent[];
  docOf: (e: RiftEvent) => EventSearchDoc;
  nowIso: string;
}): Promise<number> {
  const { admin, sub, events, docOf, nowIso } = args;
  const raw = (sub.filter ?? null) as Partial<EventFilter> | null;
  if (!raw) return 0;
  const filter = normalizeFilter(raw);
  const tokens = parseQuery(filter.q);
  const baseline = new Set(sub.baseline_ids ?? []);

  const fresh = events.filter((e) => !baseline.has(e.id) && matchesFilter(e, filter, docOf(e), tokens));
  if (fresh.length === 0) return 0;

  const sorted = [...fresh].sort((a, b) =>
    a.startsAt < b.startsAt ? -1 : a.startsAt > b.startsAt ? 1 : a.store.localeCompare(b.store, "ko"),
  );
  const claims = await claimDeliveries(
    admin,
    sorted.map((e) => ({
      subscription_id: sub.id,
      user_id: sub.user_id,
      event_id: e.id,
      alert_type: "new_event" as const,
      dedupe_key: "",
    })),
  );
  const nextBaseline = [...new Set([...(sub.baseline_ids ?? []), ...sorted.map((e) => e.id)])].slice(-500);

  let notified = 0;
  if (claims.length > 0) {
    const claimedIds = new Set(claims.map((c) => c.event_id));
    const newOnes = sorted.filter((e) => claimedIds.has(e.id));
    const label = filterLabel(filter, "ko");
    const title = `새 대회 ${newOnes.length}건 · ${label}`;
    const lines = newOnes
      .slice(0, 5)
      .map((e) => `${fmtShortDay(e.date)} ${e.time || "시간 미정"} · ${e.store} — ${EVENT_KIND_LABEL[eventKind(e)] ?? "일정"}`);
    const body = [
      ...lines,
      newOnes.length > 5 ? `외 ${newOnes.length - 5}건` : "",
      "",
      `조건: ${label}`,
      "헤더 종 아이콘에서 확인할 수 있고, /events 의 내 알림에서 끌 수 있습니다.",
    ]
      .filter((l) => l !== "")
      .join("\n");
    const nid = await insertPersonalNotification(admin, sub.user_id, { title, body, href: "/events" });
    if (nid) {
      await linkDeliveries(admin, claims.map((c) => c.id), nid);
      notified = 1;
    }
  }

  await admin
    .from("event_alert_subscriptions")
    .update({ baseline_ids: nextBaseline, updated_at: nowIso })
    .eq("id", sub.id);
  return notified;
}

/**
 * sync-events 가 새 스냅샷을 저장한 직후 호출한다.
 *  · 개별 대회: 상태·일정·신청 링크 변경, 시작 2시간 전 리마인더, 일정에서 사라짐
 *  · 조건 알림: 구독 이후 새로 생긴 매칭 대회를 한 통으로 묶어 알림
 * 테이블이 아직 없으면(마이그레이션 전) skipped:true 로 조용히 지나간다.
 */
export async function generateEventAlerts(payload: EventsData, now = new Date()): Promise<EventAlertSyncSummary> {
  let admin: Admin;
  try {
    admin = createAdminClient();
  } catch {
    return { skipped: true, error: "no_admin_client" };
  }

  const subs: EventAlertSubscriptionRow[] = [];
  for (let from = 0; from < 10000; from += 500) {
    const { data, error } = await admin
      .from("event_alert_subscriptions")
      .select("*")
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + 499);
    if (error) {
      if (isMissingEventAlertError(error)) return { skipped: true };
      throw new Error(`event_alert_subscriptions 조회 실패: ${error.message}`);
    }
    const batch = (data ?? []) as EventAlertSubscriptionRow[];
    subs.push(...batch);
    if (batch.length < 500) break;
  }
  if (subs.length === 0) return { checked: 0, notified: 0, expired: 0 };

  const todayKst = kstToday(now);
  const nowMs = now.getTime();
  const nowIso = now.toISOString();

  const events = effectiveEvents(payload);
  const eventsById = new Map(events.map((e) => [e.id, e]));
  const docs = new Map<string, EventSearchDoc>();
  const docOf = (e: RiftEvent): EventSearchDoc => {
    let d = docs.get(e.id);
    if (!d) {
      d = buildSearchDoc(e);
      docs.set(e.id, d);
    }
    return d;
  };

  let notified = 0;
  let expired = 0;
  const errors: string[] = [];

  for (const sub of subs) {
    try {
      if (sub.kind === "event") {
        const result = await processEventWatch({ admin, sub, eventsById, todayKst, nowMs, nowIso });
        if (result.expired) {
          await admin.from("event_alert_subscriptions").delete().eq("id", sub.id).eq("user_id", sub.user_id);
          expired++;
          continue;
        }
        notified += result.notified;
      } else {
        notified += await processFilterAlert({ admin, sub, events, docOf, nowIso });
      }
    } catch (e) {
      console.error(`[events-alerts] subscription ${sub.id} 처리 실패:`, e);
      errors.push(e instanceof Error ? e.message : String(e));
    }
  }

  // 하루 지난 속도 제한 기록 정리
  try {
    await admin.from("event_alert_audit").delete().lt("created_at", new Date(nowMs - 24 * 3600 * 1000).toISOString());
  } catch {
    /* 무시 */
  }

  return {
    checked: subs.length,
    notified,
    expired,
    ...(errors.length ? { error: errors.slice(0, 3).join("; ") } : {}),
  };
}

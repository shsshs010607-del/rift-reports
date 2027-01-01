/**
 * /events 로그인 알림 — 클라이언트·서버가 함께 쓰는 타입.
 * (검증·DB 접근·알림 생성은 events-alerts-server.ts, 표시는 events-explorer.tsx)
 */
import type { EventFilter } from "./events-search";

export type EventAlertSubscriptionView = {
  id: string;
  kind: "event" | "filter";
  /** kind='event' */
  event_id: string | null;
  event_date: string | null;
  event_title: string | null;
  event_store: string | null;
  event_area: string | null;
  /** kind='filter' */
  filter: EventFilter | null;
  /** kind='filter' — 지금 스냅샷에서 조건에 맞는 예정 대회 수 */
  match_count?: number;
  created_at: string;
};

/** GET /api/events/alerts */
export type EventAlertsListResponse = {
  /** Supabase 마이그레이션이 적용돼 알림 저장이 가능한 상태인지 */
  ready: boolean;
  signedIn: boolean;
  subscriptions: EventAlertSubscriptionView[];
  message?: string;
};

/** POST /api/events/alerts */
export type EventAlertsMutationResponse = {
  ok: boolean;
  ready?: boolean;
  subscription?: EventAlertSubscriptionView;
  removed?: boolean;
  error?: string;
};

export const EVENT_ALERTS_LOGIN_MESSAGE = "로그인이 필요합니다.";
export const EVENT_ALERTS_READY_MESSAGE = "관심 대회 알림 기능을 준비 중입니다. 잠시 후 다시 시도해 주세요.";
export const EVENT_ALERTS_LIMIT_MESSAGE = "알림 저장 한도에 도달했습니다. (관심 대회 50개 · 조건 10개)";
export const EVENT_ALERTS_RATE_MESSAGE = "요청이 너무 잦습니다. 잠시 후 다시 시도해 주세요.";
export const EVENT_ALERTS_FAIL_MESSAGE = "알림을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";

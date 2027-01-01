import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import {
  EVENT_ALERTS_FAIL_MESSAGE,
  EVENT_ALERTS_LOGIN_MESSAGE,
  EVENT_ALERTS_READY_MESSAGE,
  type EventAlertsListResponse,
  type EventAlertsMutationResponse,
} from "@/lib/events-alerts";
import {
  eventAlertRequestSchema,
  firstEventAlertZodMessage,
  listEventAlerts,
  subscribeEventFilter,
  unsubscribeEventAlert,
  unwatchEventAlert,
  watchEventAlert,
  type AlertMutationResult,
} from "@/lib/events-alerts-server";

/**
 * /api/events/alerts — /events 로그인 알림(관심 대회·관심 조건).
 *
 * GET  : 쿠키 세션의 로그인 사용자 본인 구독 목록. 비로그인은 signedIn:false(200).
 * POST : { type: "watch" | "unwatch" | "filter" | "unsubscribe", ... }
 *        로그인 사용자만. user_id 는 요청 본문이 아니라 세션(auth.getUser)에서만 가져온다.
 *        입력은 zod 로만 받고, 저장·속도 제한은 service_role 전용 RPC 가 한다.
 *
 * 테이블(supabase/migrations/20270102000000_event_alerts.sql)이 아직 없으면
 * ready:false / 503 으로 답한다.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const MAX_BODY_BYTES = 4000;

async function currentUserId(): Promise<string | null> {
  try {
    const session = await createClient();
    const { data } = await session.auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

function mutationResponse(result: AlertMutationResult) {
  if (result.ok) {
    const body: EventAlertsMutationResponse = {
      ok: true,
      ready: true,
      subscription: result.subscription,
      removed: result.removed,
    };
    return NextResponse.json(body, { headers: NO_STORE });
  }
  const body: EventAlertsMutationResponse = { ok: false, ready: result.ready, error: result.error };
  return NextResponse.json(body, { status: result.httpStatus, headers: NO_STORE });
}

export async function GET() {
  try {
    if (!hasSupabaseEnv) {
      const empty: EventAlertsListResponse = { ready: false, signedIn: false, subscriptions: [] };
      return NextResponse.json(empty, { headers: NO_STORE });
    }

    const userId = await currentUserId();
    if (!userId) {
      const body: EventAlertsListResponse = { ready: true, signedIn: false, subscriptions: [] };
      return NextResponse.json(body, { headers: NO_STORE });
    }

    const { ready, subscriptions } = await listEventAlerts(userId);
    const body: EventAlertsListResponse = {
      ready,
      signedIn: true,
      subscriptions,
      ...(ready ? {} : { message: EVENT_ALERTS_READY_MESSAGE }),
    };
    return NextResponse.json(body, { headers: NO_STORE });
  } catch (err) {
    console.error("[api/events/alerts] GET", err);
    const body: EventAlertsListResponse = {
      ready: false,
      signedIn: true,
      subscriptions: [],
      message: EVENT_ALERTS_FAIL_MESSAGE,
    };
    return NextResponse.json(body, { status: 500, headers: NO_STORE });
  }
}

export async function POST(req: Request) {
  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return NextResponse.json({ ok: false, error: "요청 본문이 올바르지 않습니다." }, { status: 400, headers: NO_STORE });
  }
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "요청이 너무 큽니다." }, { status: 413, headers: NO_STORE });
  }

  let json: unknown;
  try {
    json = raw ? JSON.parse(raw) : {};
  } catch {
    return NextResponse.json({ ok: false, error: "요청 본문이 올바르지 않습니다." }, { status: 400, headers: NO_STORE });
  }

  const parsed = eventAlertRequestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: firstEventAlertZodMessage(parsed.error) },
      { status: 400, headers: NO_STORE },
    );
  }
  const input = parsed.data;

  if (!hasSupabaseEnv) {
    return NextResponse.json(
      { ok: false, ready: false, error: EVENT_ALERTS_READY_MESSAGE },
      { status: 503, headers: NO_STORE },
    );
  }

  const userId = await currentUserId();
  if (!userId) {
    return NextResponse.json({ ok: false, error: EVENT_ALERTS_LOGIN_MESSAGE }, { status: 401, headers: NO_STORE });
  }

  try {
    switch (input.type) {
      case "watch":
        return mutationResponse(await watchEventAlert(userId, input.eventId));
      case "unwatch":
        return mutationResponse(await unwatchEventAlert(userId, input.eventId));
      case "filter":
        return mutationResponse(await subscribeEventFilter(userId, input.filter));
      case "unsubscribe":
        return mutationResponse(await unsubscribeEventAlert(userId, input.id));
      default:
        return NextResponse.json({ ok: false, error: "입력값을 확인해 주세요." }, { status: 400, headers: NO_STORE });
    }
  } catch (err) {
    console.error("[api/events/alerts] POST", err);
    return NextResponse.json(
      { ok: false, ready: false, error: EVENT_ALERTS_FAIL_MESSAGE },
      { status: 500, headers: NO_STORE },
    );
  }
}

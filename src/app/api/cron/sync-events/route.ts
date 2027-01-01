import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

import { EVENTS_CACHE_ID } from "@/lib/events";
import { buildEventsPayload } from "@/lib/events-sync";
import { generateEventAlerts } from "@/lib/events-alerts-server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * GET /api/cron/sync-events — Vercel Pro 크론(vercel.json: 매 15분)이 부르는 수집기.
 *
 * kardrate·cardnaru·playriftbound 에서 /events 일정 스냅샷을 만들어
 * Supabase event_sync_cache 한 행(id = 'playriftbound')에 덮어쓴다.
 * git 커밋·재배포 없이 다음 ISR 재생성(60초)에 그대로 반영된다.
 *
 * 인증: Vercel Cron 은 CRON_SECRET 이 있으면 "Authorization: Bearer <secret>" 을
 * 자동으로 붙인다. 시크릿이 없거나 다르면 401.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// 수집 대상이 외부 페이지 20여 곳(스토어 예선 상세 포함) — Pro 상한 안에서 여유를 둔다.
export const maxDuration = 300;

function isAuthorized(header: string | null, secret: string | undefined): boolean {
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const got = Buffer.from(header ?? "");
  if (expected.length !== got.length) return false;
  return timingSafeEqual(expected, got);
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const startedAt = Date.now();
  try {
    const payload = await buildEventsPayload();
    const storeQualifierCount = payload.events.filter((e) => e.kind === "store_qualifier").length;
    const byeCount = payload.events.filter((e) => e.bye).length;

    const supabase = createAdminClient();
    const { error } = await supabase.from("event_sync_cache").upsert(
      {
        id: EVENTS_CACHE_ID,
        payload,
        event_count: payload.events.length,
        store_qualifier_count: storeQualifierCount,
        bye_count: byeCount,
        source_updated_at: payload.updatedAt,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    if (error) throw new Error(`event_sync_cache 저장 실패: ${error.message}`);

    // 로그인 사용자 관심 대회·관심 조건 알림을 기존 알림함(notifications)에 쌓는다.
    // 알림 처리 실패가 일정 동기화 자체를 깨면 안 되므로 따로 감싼다.
    let alerts: Awaited<ReturnType<typeof generateEventAlerts>>;
    try {
      alerts = await generateEventAlerts(payload);
    } catch (alertErr) {
      console.error("[cron/sync-events] event alerts 실패:", alertErr);
      alerts = { error: alertErr instanceof Error ? alertErr.message : String(alertErr) };
    }

    const ms = Date.now() - startedAt;
    console.log(
      `[cron/sync-events] 저장 완료 ${payload.events.length}건 · 스토어 예선 ${storeQualifierCount} · 부전승 ${byeCount} · 알림 ${
        alerts.skipped ? "생략" : `${alerts.notified ?? 0}건`
      } · ${ms}ms`,
    );
    return NextResponse.json({
      ok: true,
      id: EVENTS_CACHE_ID,
      eventCount: payload.events.length,
      storeQualifierCount,
      byeCount,
      updatedAt: payload.updatedAt,
      alerts,
      ms,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[cron/sync-events] 실패:", e);
    return NextResponse.json({ ok: false, error: message, ms: Date.now() - startedAt }, { status: 500 });
  }
}

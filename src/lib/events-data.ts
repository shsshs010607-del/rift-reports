import "server-only";
import { cache } from "react";

import raw from "../../data/events.json";
import { createPublicClient } from "@/lib/supabase/public";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { rethrowIfNextControlFlow } from "@/lib/next-dynamic-error";
import type { EventsData } from "@/lib/events";
import { EVENTS_CACHE_ID } from "@/lib/events";

/**
 * /events 일정 스냅샷을 읽는다.
 *
 * 1순위: Supabase `event_sync_cache` (id = 'playriftbound') — Vercel Pro 크론
 *        /api/cron/sync-events 가 15분마다 덮어쓴다. 배포 없이 바로 반영된다.
 * 2순위: data/events.json — 크론이 아직 한 번도 안 돌았거나 Supabase 가 잠깐
 *        응답하지 않을 때 쓰는 빌드 포함 폴백.
 *
 * 화면(/events·홈 일정)은 ISR revalidate 60초로 다시 그려지므로, 크론이 저장한
 * 스냅샷이 1분 안팎으로 반영된다.
 */
export const EVENTS_FALLBACK = raw as unknown as EventsData;

export type EventsSource = "supabase" | "fallback";
export type EventsSnapshot = { data: EventsData; source: EventsSource };

function isEventsData(v: unknown): v is EventsData {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.updatedAt === "string" &&
    Array.isArray(o.events) &&
    typeof o.byeNotice === "object" &&
    o.byeNotice !== null
  );
}

/** 한 렌더(요청) 안에서 여러 번 불려도 Supabase 조회는 한 번만 하도록 React cache 로 감싼다. */
export const getEventsSnapshot = cache(async (): Promise<EventsSnapshot> => {
  if (hasSupabaseEnv) {
    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("event_sync_cache")
        .select("payload")
        .eq("id", EVENTS_CACHE_ID)
        .maybeSingle();
      if (error) throw error;
      if (data && isEventsData(data.payload)) {
        return { data: data.payload, source: "supabase" };
      }
    } catch (e) {
      rethrowIfNextControlFlow(e);
      console.error(
        "[events-data] Supabase 일정 스냅샷 읽기 실패 — data/events.json 폴백:",
        e instanceof Error ? e.message : e,
      );
    }
  }
  return { data: EVENTS_FALLBACK, source: "fallback" };
});

export async function getEventsData(): Promise<EventsData> {
  return (await getEventsSnapshot()).data;
}

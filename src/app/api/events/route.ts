import { NextResponse } from "next/server";

import { getEventsSnapshot } from "@/lib/events-data";

/**
 * GET /api/events — /events 화면이 쓰는 일정 스냅샷 그대로.
 *
 * Supabase event_sync_cache(크론이 15분마다 저장)를 먼저 읽고, 없거나 실패하면
 * data/events.json 폴백을 돌려준다. 응답 자체는 CDN 에서 60초 캐시하고
 * (stale-while-revalidate 5분) 뒤에서 다시 만들어 갱신한다.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const { data, source } = await getEventsSnapshot();
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
      "X-Events-Source": source,
    },
  });
}

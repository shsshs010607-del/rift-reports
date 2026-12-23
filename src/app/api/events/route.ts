import { NextResponse } from "next/server";

import { EVENTS_DATA } from "@/lib/events";

/**
 * GET /api/events — /events 화면이 쓰는 일정 스냅샷 그대로.
 * data/events.json 을 빌드에 포함하므로 CDN 정적 응답으로 캐시된다.
 */
export const dynamic = "force-static";
export const revalidate = 1800;

export function GET() {
  return NextResponse.json(EVENTS_DATA);
}

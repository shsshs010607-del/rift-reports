/**
 * /events 일정 스냅샷을 data/events.json 에 수동으로 다시 쓴다 (폴백·시드용).
 *
 *   npm run sync:events            (로컬)
 *   .github/workflows/sync-events.yml — workflow_dispatch 수동 실행
 *
 * 정기 갱신은 Vercel Pro 크론(/api/cron/sync-events, 15분마다)이 Supabase
 * event_sync_cache 에 바로 저장한다. 이 스크립트는 Supabase 가 비어 있거나
 * 크론이 멈췄을 때 쓰는 폴백 스냅샷을 갱신할 때만 쓴다.
 */
import { readFileSync, writeFileSync } from "node:fs";

import { buildEventsPayload } from "../src/lib/events-sync";
import type { EventsData } from "../src/lib/events";

const OUT = new URL("../data/events.json", import.meta.url);

async function main() {
  const payload = await buildEventsPayload();

  // 갱신 시각만 달라지는 커밋을 줄이려고, 내용이 같으면 기존 파일을 유지한다.
  let prev: EventsData | null = null;
  try {
    prev = JSON.parse(readFileSync(OUT, "utf8"));
  } catch {}
  if (prev) {
    const strip = (p: EventsData) =>
      JSON.stringify({ ...p, updatedAt: undefined, updatedAtKst: undefined });
    if (strip(prev) === strip(payload)) {
      console.log("[sync-events] 변경 없음 — 기존 data/events.json 유지");
      return;
    }
  }
  writeFileSync(OUT, JSON.stringify(payload, null, 1) + "\n");
  console.log(`[sync-events] 저장 ${payload.events.length}건 → data/events.json`);
}

main().catch((e) => {
  console.error("[sync-events] 실패:", e);
  process.exit(1);
});

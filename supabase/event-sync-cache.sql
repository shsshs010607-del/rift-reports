-- ============================================================================
--  대회 일정 스냅샷 캐시 (2026-12-25)
--  Supabase SQL Editor 에 붙여넣고 Run. (setup.sql 이후 1회)
--
--  Vercel Pro 크론(/api/cron/sync-events, 15분마다)이 kardrate·cardnaru·
--  playriftbound 를 긁어 만든 EventsData(JSON)를 한 행(id = 'playriftbound')에
--  덮어쓴다. 화면(/events·홈 일정)과 /api/events 는 이 행을 먼저 읽고,
--  비어 있거나 실패하면 data/events.json 폴백을 쓴다.
--  읽기는 공개(anon select) — 쓰기는 service_role(크론)만.
-- ============================================================================

create table if not exists event_sync_cache (
  id                     text primary key,            -- 스냅샷 키: 'playriftbound'
  payload                jsonb not null,              -- EventsData (data/events.json 과 같은 모양)
  event_count            int not null default 0,
  store_qualifier_count  int not null default 0,
  bye_count              int not null default 0,
  source_updated_at      timestamptz,                 -- payload.updatedAt
  updated_at             timestamptz not null default now()
);

alter table event_sync_cache enable row level security;

drop policy if exists "대회 일정 스냅샷 공개 읽기" on event_sync_cache;
create policy "대회 일정 스냅샷 공개 읽기" on event_sync_cache for select using (true);
-- 쓰기는 service_role(크론)만 — insert/update/delete 정책 없음 = 일반 사용자 차단.
revoke insert, update, delete on event_sync_cache from anon, authenticated;

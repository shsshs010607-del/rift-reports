-- ============================================================================
--  /market 일반 신고 접수 — market_general_reports (2026-12-31)
--  Supabase SQL Editor 에서 1회 Run. (20261231000001_market_security.sql 다음)
--
--  · 매물 ID 없이도 사기·허위·사칭·피싱 링크를 신고할 수 있는 관리자 확인용 접수함.
--  · 신고 원문·대상·작성자 키는 절대 공개되지 않는다. anon/authenticated 접근 전면 차단,
--    API(service_role)만 RPC 로 INSERT 한다.
--  · 중복 신고는 (reporter_key, dedupe_key) 유니크로 무시하고,
--    같은 신고자의 짧은 시간 폭주(10분 3건, 하루 10건)를 RPC 에서 막는다.
-- ============================================================================

create table if not exists public.market_general_reports (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references auth.users(id) on delete set null,
  reporter_key text not null,
  ip_hash      text not null,
  dedupe_key   text not null,
  category     text not null check (category in ('fraud', 'fake', 'impersonation', 'other')),
  target_ref   text,
  detail       text not null,
  status       text not null default 'new' check (status in ('new', 'reviewing', 'closed')),
  created_at   timestamptz not null default now(),
  constraint market_general_reports_target_len
    check (target_ref is null or char_length(target_ref) <= 200),
  constraint market_general_reports_detail_len
    check (char_length(btrim(detail)) between 10 and 1000),
  constraint market_general_reports_reporter_len
    check (char_length(reporter_key) between 1 and 100),
  constraint market_general_reports_dedupe_len
    check (char_length(dedupe_key) between 1 and 64),
  unique (reporter_key, dedupe_key)
);

create index if not exists market_general_reports_reporter_created_idx
  on public.market_general_reports (reporter_key, created_at desc);
create index if not exists market_general_reports_status_created_idx
  on public.market_general_reports (status, created_at desc);

-- 일반 사용자 접근 전면 차단 (SELECT/INSERT/UPDATE/DELETE 정책 없음).
alter table public.market_general_reports enable row level security;
revoke all on public.market_general_reports from public, anon, authenticated;
grant select, insert, update, delete on public.market_general_reports to service_role;

-- ── 신고 접수 RPC — 중복 방지 + 신고자별 속도 제한 ──────────────────────────
create or replace function public.submit_market_general_report(
  p_user_id      uuid,
  p_reporter_key text,
  p_ip_hash      text,
  p_dedupe_key   text,
  p_category     text,
  p_target_ref   text,
  p_detail       text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recent int;
  v_today  int;
  v_id     uuid;
  v_target text;
  v_detail text;
begin
  if p_category is null or p_category not in ('fraud', 'fake', 'impersonation', 'other') then
    return jsonb_build_object('ok', false, 'error', 'invalid_category');
  end if;

  v_detail := btrim(coalesce(p_detail, ''));
  if char_length(v_detail) < 10 or char_length(v_detail) > 1000 then
    return jsonb_build_object('ok', false, 'error', 'invalid_detail');
  end if;

  v_target := nullif(btrim(coalesce(p_target_ref, '')), '');
  if v_target is not null and char_length(v_target) > 200 then
    return jsonb_build_object('ok', false, 'error', 'invalid_target');
  end if;

  if p_reporter_key is null or char_length(p_reporter_key) < 1 or char_length(p_reporter_key) > 100
     or p_dedupe_key is null or char_length(p_dedupe_key) < 1 or char_length(p_dedupe_key) > 64
     or p_ip_hash is null or char_length(p_ip_hash) < 1 or char_length(p_ip_hash) > 64 then
    return jsonb_build_object('ok', false, 'error', 'invalid_request');
  end if;

  -- 같은 신고자의 동시 요청을 한 줄로 세워 속도 제한을 정확하게 센다.
  perform pg_advisory_xact_lock(hashtext('market_general_report:' || p_reporter_key));

  select count(*) into v_recent
    from public.market_general_reports
   where reporter_key = p_reporter_key
     and created_at > now() - interval '10 minutes';
  if v_recent >= 3 then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;

  select count(*) into v_today
    from public.market_general_reports
   where reporter_key = p_reporter_key
     and created_at > now() - interval '1 day';
  if v_today >= 10 then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;

  insert into public.market_general_reports (
    user_id, reporter_key, ip_hash, dedupe_key, category, target_ref, detail
  ) values (
    p_user_id, p_reporter_key, p_ip_hash, p_dedupe_key, p_category, v_target, left(v_detail, 1000)
  )
  on conflict (reporter_key, dedupe_key) do nothing
  returning id into v_id;

  if v_id is null then
    return jsonb_build_object('ok', true, 'duplicate', true);
  end if;

  return jsonb_build_object('ok', true, 'duplicate', false);
end;
$$;

revoke all on function public.submit_market_general_report(uuid, text, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.submit_market_general_report(uuid, text, text, text, text, text, text)
  to service_role;

-- ============================================================================
--  /events 로그인 알림 — 관심 대회·관심 조건 저장 (2027-01-02)
--  Supabase SQL Editor 에서 1회 Run. (20261231000004_community_decks.sql 다음)
--
--  · event_alert_subscriptions — 유저가 저장한 알림
--      kind='event'  : 개별 대회 관심(알림 받기 토글). event_snap 에 마지막으로 본
--                      상태(일정·시간·상태·신청 링크)를 저장해 변경 감지에 쓴다.
--      kind='filter' : 지역·유형·검색어 조건 알림. baseline_ids = 구독 시점에 이미
--                      있던 매칭 대회 id — 이후 새로 생긴 대회만 알림으로 보낸다.
--  · event_alert_deliveries  — 같은 대회·같은 변경을 두 번 알리지 않기 위한 발송 장부.
--  · event_alert_audit       — 쓰기 요청 속도 제한(분당 30회·하루 300회)용 짧은 기록.
--
--  알림 표시는 기존 notifications 테이블(commented 알림과 같은 user_id 개인 알림,
--  kind='event')에 넣는다 → 헤더 종 아이콘·/notifications 알림함·읽음/숨김이 그대로 동작.
--
--  보안 (PR #46 거래 게시판·PR #51 유저 덱과 같은 기준)
--   · 세 테이블 모두 RLS 활성 + anon/authenticated 권한 전면 회수(정책 없음 = 차단).
--     읽기·쓰기는 전부 service_role API(/api/events/alerts, /api/cron/sync-events) 경유.
--   · 쓰기 RPC 는 service_role 전용 실행 권한. user_id 는 쿠키 세션에서 확인한 값만 넘긴다.
--   · 개인 알림(notifications.user_id)은 service_role 로만 INSERT 된다(클라이언트가 못 심는다).
--   · 사용자당 상한: 개별 대회 50개, 조건 10개. advisory lock 으로 동시 요청 레이스를 막는다.
-- ============================================================================

create extension if not exists pgcrypto;

-- ── 1. 관심 대회·조건 구독 ────────────────────────────────────────────────────
create table if not exists public.event_alert_subscriptions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  kind             text not null check (kind in ('event', 'filter')),
  -- kind='event'
  event_id         text,
  event_date       text,
  event_snap       jsonb,
  reminder_key     text,
  removed_notified boolean not null default false,
  -- kind='filter'
  filter           jsonb,
  baseline_ids     text[] not null default '{}',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint event_alert_shape check (
    (
      kind = 'event'
      and event_id is not null
      and char_length(event_id) between 1 and 40
      and event_date ~ '^\d{4}-\d{2}-\d{2}$'
      and event_snap is not null
      and jsonb_typeof(event_snap) = 'object'
      and filter is null
    )
    or
    (
      kind = 'filter'
      and event_id is null
      and event_snap is null
      and filter is not null
      and jsonb_typeof(filter) = 'object'
    )
  ),
  constraint event_alert_snap_size check (event_snap is null or octet_length(event_snap::text) <= 4000),
  constraint event_alert_filter_size check (filter is null or octet_length(filter::text) <= 2000),
  constraint event_alert_baseline_size check (cardinality(baseline_ids) <= 500),
  constraint event_alert_reminder_len check (reminder_key is null or char_length(reminder_key) <= 120)
);

create unique index if not exists event_alert_event_uniq
  on public.event_alert_subscriptions (user_id, event_id)
  where kind = 'event';

create unique index if not exists event_alert_filter_uniq
  on public.event_alert_subscriptions (user_id, md5(filter::text))
  where kind = 'filter';

create index if not exists event_alert_user_idx
  on public.event_alert_subscriptions (user_id, created_at desc);

create index if not exists event_alert_kind_idx
  on public.event_alert_subscriptions (kind);

-- ── 2. 발송 장부 ──────────────────────────────────────────────────────────────
create table if not exists public.event_alert_deliveries (
  id              uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.event_alert_subscriptions(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,
  event_id        text not null,
  alert_type      text not null check (alert_type in ('new_event', 'event_changed', 'event_reminder', 'event_removed')),
  dedupe_key      text not null default '',
  notification_id uuid references public.notifications(id) on delete set null,
  created_at      timestamptz not null default now(),
  constraint event_alert_delivery_dedupe unique (subscription_id, event_id, alert_type, dedupe_key),
  constraint event_alert_delivery_event_len check (char_length(event_id) between 1 and 40),
  constraint event_alert_delivery_key_len check (char_length(dedupe_key) <= 160)
);

create index if not exists event_alert_deliveries_user_idx
  on public.event_alert_deliveries (user_id, created_at desc);

create index if not exists event_alert_deliveries_notification_idx
  on public.event_alert_deliveries (notification_id);

-- ── 3. 쓰기 속도 제한 기록 ────────────────────────────────────────────────────
create table if not exists public.event_alert_audit (
  id         bigserial primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  action     text not null,
  created_at timestamptz not null default now()
);

create index if not exists event_alert_audit_user_idx
  on public.event_alert_audit (user_id, created_at desc);

-- ── 4. RLS · 권한 ─────────────────────────────────────────────────────────────
alter table public.event_alert_subscriptions enable row level security;
alter table public.event_alert_deliveries enable row level security;
alter table public.event_alert_audit enable row level security;

revoke all on public.event_alert_subscriptions from public, anon, authenticated;
revoke all on public.event_alert_deliveries from public, anon, authenticated;
revoke all on public.event_alert_audit from public, anon, authenticated;

grant select, insert, update, delete on public.event_alert_subscriptions to service_role;
grant select, insert, update, delete on public.event_alert_deliveries to service_role;
grant select, insert, update, delete on public.event_alert_audit to service_role;
grant usage, select on sequence public.event_alert_audit_id_seq to service_role;

-- ── 5. 속도 제한 (RPC 내부 전용) ──────────────────────────────────────────────
create or replace function public.event_alert_hit_rate(p_user_id uuid, p_action text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_min bigint;
  v_day bigint;
begin
  if p_user_id is null then
    return false;
  end if;
  -- 같은 사용자의 요청을 한 줄로 세운다(카운트 레이스 방지).
  perform pg_advisory_xact_lock(hashtext('event_alert_rate:' || p_user_id::text));

  delete from public.event_alert_audit
   where user_id = p_user_id
     and created_at < now() - interval '1 day';

  select count(*) filter (where created_at > now() - interval '1 minute'),
         count(*)
    into v_min, v_day
    from public.event_alert_audit
   where user_id = p_user_id;

  if v_min >= 30 or v_day >= 300 then
    return false;
  end if;

  insert into public.event_alert_audit (user_id, action)
  values (p_user_id, left(coalesce(p_action, ''), 24));
  return true;
end;
$$;

-- ── 6. 개별 대회 알림 켜기 ────────────────────────────────────────────────────
create or replace function public.event_alert_watch_event(p_user_id uuid, p_event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id     text;
  v_date   text;
  v_snap   jsonb;
  v_sub_id uuid;
  v_count  int;
begin
  if p_user_id is null then
    return jsonb_build_object('ok', false, 'error', 'unauthorized');
  end if;
  if not public.event_alert_hit_rate(p_user_id, 'watch') then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;
  if p_event is null or jsonb_typeof(p_event) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'invalid_request');
  end if;

  v_id := btrim(coalesce(p_event->>'id', ''));
  v_date := coalesce(p_event->>'date', '');
  v_snap := p_event - 'id';

  if char_length(v_id) not between 1 and 40
     or v_id !~ '^[0-9A-Za-z_-]+$'
     or v_date !~ '^\d{4}-\d{2}-\d{2}$'
     or jsonb_typeof(v_snap) <> 'object'
     or octet_length(v_snap::text) > 4000 then
    return jsonb_build_object('ok', false, 'error', 'invalid_request');
  end if;

  perform pg_advisory_xact_lock(hashtext('event_alert_user:' || p_user_id::text));

  select id into v_sub_id
    from public.event_alert_subscriptions
   where user_id = p_user_id
     and kind = 'event'
     and event_id = v_id;

  if v_sub_id is not null then
    update public.event_alert_subscriptions
       set event_date = v_date, event_snap = v_snap, updated_at = now()
     where id = v_sub_id;
    return jsonb_build_object('ok', true, 'id', v_sub_id, 'created', false);
  end if;

  select count(*) into v_count
    from public.event_alert_subscriptions
   where user_id = p_user_id
     and kind = 'event';
  if v_count >= 50 then
    return jsonb_build_object('ok', false, 'error', 'limit_reached');
  end if;

  insert into public.event_alert_subscriptions (user_id, kind, event_id, event_date, event_snap)
  values (p_user_id, 'event', v_id, v_date, v_snap)
  returning id into v_sub_id;

  return jsonb_build_object('ok', true, 'id', v_sub_id, 'created', true);
end;
$$;

-- ── 7. 개별 대회 알림 끄기 ────────────────────────────────────────────────────
create or replace function public.event_alert_unwatch_event(p_user_id uuid, p_event_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_removed int;
begin
  if p_user_id is null then
    return jsonb_build_object('ok', false, 'error', 'unauthorized');
  end if;
  if p_event_id is null or char_length(p_event_id) not between 1 and 40 then
    return jsonb_build_object('ok', false, 'error', 'invalid_request');
  end if;
  if not public.event_alert_hit_rate(p_user_id, 'unwatch') then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;

  delete from public.event_alert_subscriptions
   where user_id = p_user_id
     and kind = 'event'
     and event_id = p_event_id;
  get diagnostics v_removed = row_count;

  return jsonb_build_object('ok', true, 'removed', v_removed > 0);
end;
$$;

-- ── 8. 조건(지역·유형·검색어) 알림 구독 ───────────────────────────────────────
create or replace function public.event_alert_subscribe_filter(
  p_user_id  uuid,
  p_filter   jsonb,
  p_baseline text[]
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sub_id   uuid;
  v_count    int;
  v_baseline text[];
  v_tab      text;
begin
  if p_user_id is null then
    return jsonb_build_object('ok', false, 'error', 'unauthorized');
  end if;
  if not public.event_alert_hit_rate(p_user_id, 'filter') then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;
  if p_filter is null
     or jsonb_typeof(p_filter) <> 'object'
     or octet_length(p_filter::text) > 2000 then
    return jsonb_build_object('ok', false, 'error', 'invalid_request');
  end if;

  v_tab := coalesce(p_filter->>'tab', '');
  if v_tab not in ('store', 'nexus', 'all')
     or char_length(coalesce(p_filter->>'sido', '')) > 20
     or char_length(coalesce(p_filter->>'area', '')) > 40
     or char_length(coalesce(p_filter->>'q', '')) > 60 then
    return jsonb_build_object('ok', false, 'error', 'invalid_request');
  end if;

  -- 구독 시점에 이미 있던 매칭 대회 id (최대 500개, 중복 제거)
  select coalesce(array_agg(xx), '{}'::text[])
    into v_baseline
    from (
      select distinct left(x, 40) as xx
        from unnest(coalesce(p_baseline, '{}'::text[])) as x
       where char_length(coalesce(x, '')) between 1 and 40
       limit 500
    ) s;

  perform pg_advisory_xact_lock(hashtext('event_alert_user:' || p_user_id::text));

  select id into v_sub_id
    from public.event_alert_subscriptions
   where user_id = p_user_id
     and kind = 'filter'
     and md5(filter::text) = md5(p_filter::text);

  if v_sub_id is not null then
    update public.event_alert_subscriptions
       set baseline_ids = v_baseline, updated_at = now()
     where id = v_sub_id;
    return jsonb_build_object('ok', true, 'id', v_sub_id, 'created', false);
  end if;

  select count(*) into v_count
    from public.event_alert_subscriptions
   where user_id = p_user_id
     and kind = 'filter';
  if v_count >= 10 then
    return jsonb_build_object('ok', false, 'error', 'limit_reached');
  end if;

  insert into public.event_alert_subscriptions (user_id, kind, filter, baseline_ids)
  values (p_user_id, 'filter', p_filter, v_baseline)
  returning id into v_sub_id;

  return jsonb_build_object('ok', true, 'id', v_sub_id, 'created', true);
end;
$$;

-- ── 9. 구독 삭제 (개별 대회·조건 공통) ────────────────────────────────────────
create or replace function public.event_alert_unsubscribe(p_user_id uuid, p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_removed int;
begin
  if p_user_id is null then
    return jsonb_build_object('ok', false, 'error', 'unauthorized');
  end if;
  if p_id is null then
    return jsonb_build_object('ok', false, 'error', 'invalid_request');
  end if;
  if not public.event_alert_hit_rate(p_user_id, 'unsubscribe') then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;

  delete from public.event_alert_subscriptions
   where id = p_id
     and user_id = p_user_id;
  get diagnostics v_removed = row_count;

  return jsonb_build_object('ok', true, 'removed', v_removed > 0);
end;
$$;

-- ── 10. RPC 실행 권한: service_role 전용 ─────────────────────────────────────
revoke all on function public.event_alert_hit_rate(uuid, text) from public, anon, authenticated;
revoke all on function public.event_alert_watch_event(uuid, jsonb) from public, anon, authenticated;
revoke all on function public.event_alert_unwatch_event(uuid, text) from public, anon, authenticated;
revoke all on function public.event_alert_subscribe_filter(uuid, jsonb, text[]) from public, anon, authenticated;
revoke all on function public.event_alert_unsubscribe(uuid, uuid) from public, anon, authenticated;

grant execute on function public.event_alert_hit_rate(uuid, text) to service_role;
grant execute on function public.event_alert_watch_event(uuid, jsonb) to service_role;
grant execute on function public.event_alert_unwatch_event(uuid, text) to service_role;
grant execute on function public.event_alert_subscribe_filter(uuid, jsonb, text[]) to service_role;
grant execute on function public.event_alert_unsubscribe(uuid, uuid) to service_role;

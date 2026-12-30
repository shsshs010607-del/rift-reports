-- ============================================================================
--  /decks 유저 덱 레시피 공개 업로드 MVP — community_decks (2026-12-31)
--  Supabase SQL Editor 에서 1회 Run. (20261231000003_market_grade.sql 다음)
--
--  · community_decks        — 유저가 올린 덱 레시피 (제목·메모·덱 코드·서버 계산 메타)
--  · community_deck_likes   — 추천(좋아요) 1인 1회 (deck_id, user_id)
--  · community_deck_reports — 신고 1인 1회 (deck_id, reporter_key), 서로 다른 3명이면 자동 숨김
--
--  보안 (PR #46 거래 게시판과 같은 기준)
--   · 쓰기는 전부 service_role API 경유. anon/authenticated 에는 insert/update/delete 권한 없음.
--   · 공개 읽기는 컬럼 grant 로 공개 컬럼만 (user_id·report_count 는 밖으로 나가지 않는다).
--   · BEFORE INSERT 트리거: author_name=프로필 닉네임, status='active',
--     like_count=0, report_count=0, 사용자별 활성 덱 상한 30개(advisory lock 으로 직렬화).
--   · 추천 토글·신고는 service_role 전용 RPC. 직접 REST 로는 추천/신고 테이블에 못 닿는다.
-- ============================================================================

create extension if not exists pgcrypto;

-- ── 1. 유저 덱 ──────────────────────────────────────────────────────────────
create table if not exists public.community_decks (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  author_name  text not null default '덱빌더',
  title        text not null,
  description  text,
  deck_code    text not null,
  legend_code  text not null,
  domains      text[] not null default '{}',
  main_count   integer not null default 0,
  side_count   integer not null default 0,
  has_banned   boolean not null default false,
  like_count   integer not null default 0,
  report_count integer not null default 0,
  status       text not null default 'active' check (status in ('active', 'hidden')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint community_decks_title_len check (char_length(btrim(title)) between 1 and 60),
  constraint community_decks_desc_len check (description is null or char_length(description) <= 1000),
  constraint community_decks_code_len check (char_length(deck_code) between 1 and 2000),
  constraint community_decks_legend_len check (char_length(legend_code) between 2 and 8),
  constraint community_decks_domains_len check (cardinality(domains) between 0 and 2),
  constraint community_decks_counts check (
    main_count between 0 and 60
    and side_count between 0 and 10
    and like_count >= 0
    and report_count >= 0
  )
);

create index if not exists community_decks_status_created_idx
  on public.community_decks (status, created_at desc);
create index if not exists community_decks_status_likes_idx
  on public.community_decks (status, like_count desc, created_at desc);
create index if not exists community_decks_legend_idx
  on public.community_decks (status, legend_code);
create index if not exists community_decks_user_idx
  on public.community_decks (user_id, created_at desc);

-- updated_at 자동 갱신
create or replace function public.community_decks_touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists community_decks_touch_updated_at on public.community_decks;
create trigger community_decks_touch_updated_at
  before update on public.community_decks
  for each row execute function public.community_decks_touch_updated_at();

-- BEFORE INSERT — 서버 API 와 같은 규칙을 DB 에서도 강제한다.
-- (직접 PostgREST INSERT 가 가능해져도 남의 id·닉네임·숨김 상태·추천수를 위조할 수 없다)
create or replace function public.community_decks_before_insert()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_count    int;
  v_username text;
  v_uid      uuid;
begin
  -- 로그인 사용자 JWT 로 들어온 INSERT 는 본인 id 로만 (service_role API 는 auth.uid() 없음).
  v_uid := auth.uid();
  if v_uid is not null and v_uid <> new.user_id then
    raise exception 'community_decks_forbidden_user' using errcode = '42501';
  end if;

  -- 같은 사용자의 동시 INSERT 를 한 줄로 세운다(30개 상한 레이스 방지).
  perform pg_advisory_xact_lock(hashtext('community_decks_cap:' || new.user_id::text));

  select count(*) into v_count
    from public.community_decks
   where user_id = new.user_id
     and status = 'active';
  if v_count >= 30 then
    raise exception 'community_decks_limit_reached' using errcode = 'P0001';
  end if;

  -- 작성자 이름은 프로필 닉네임으로 고정 (없으면 '덱빌더').
  select nullif(btrim(p.username), '') into v_username
    from public.profiles p
   where p.id = new.user_id;
  new.author_name := coalesce(left(v_username, 24), '덱빌더');

  -- 클라이언트가 정해도 의미 없는 값은 DB 가 고정한다.
  new.title := left(btrim(new.title), 60);
  new.description := nullif(left(btrim(coalesce(new.description, '')), 1000), '');
  new.status := 'active';
  new.like_count := 0;
  new.report_count := 0;
  new.created_at := now();
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists community_decks_guard_insert on public.community_decks;
create trigger community_decks_guard_insert
  before insert on public.community_decks
  for each row execute function public.community_decks_before_insert();

-- ── 2. 추천(좋아요) ─────────────────────────────────────────────────────────
create table if not exists public.community_deck_likes (
  deck_id    uuid not null references public.community_decks(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (deck_id, user_id)
);

create index if not exists community_deck_likes_user_idx
  on public.community_deck_likes (user_id);

-- ── 3. 신고 ─────────────────────────────────────────────────────────────────
create table if not exists public.community_deck_reports (
  id           uuid primary key default gen_random_uuid(),
  deck_id      uuid not null references public.community_decks(id) on delete cascade,
  reporter_key text not null,
  reporter_id  uuid references auth.users(id) on delete set null,
  reason       text,
  created_at   timestamptz not null default now(),
  unique (deck_id, reporter_key),
  constraint community_deck_reports_key_len check (char_length(reporter_key) between 1 and 100),
  constraint community_deck_reports_reason_len check (reason is null or char_length(reason) <= 200)
);

create index if not exists community_deck_reports_deck_idx
  on public.community_deck_reports (deck_id);

-- ── 4. RLS · 권한 ───────────────────────────────────────────────────────────
alter table public.community_decks enable row level security;
alter table public.community_deck_likes enable row level security;
alter table public.community_deck_reports enable row level security;

drop policy if exists "유저 덱 공개 읽기" on public.community_decks;
create policy "유저 덱 공개 읽기" on public.community_decks
  for select using (status = 'active');

drop policy if exists "유저 덱 본인 읽기" on public.community_decks;
create policy "유저 덱 본인 읽기" on public.community_decks
  for select to authenticated using (auth.uid() = user_id);

-- 공개 읽기는 공개 컬럼만 (user_id·report_count 는 grant 에서 뺀다).
-- 쓰기(insert/update/delete)는 어떤 일반 역할에도 주지 않는다 — 전부 service_role API 경유.
revoke all on public.community_decks from public, anon, authenticated;
grant select (id, author_name, title, description, deck_code, legend_code, domains,
              main_count, side_count, has_banned, like_count, status, created_at, updated_at)
  on public.community_decks to anon, authenticated;
grant select, insert, update, delete on public.community_decks to service_role;

-- 추천·신고 기록은 service_role 만 (일반 사용자 정책 없음 = 전면 차단).
revoke all on public.community_deck_likes from public, anon, authenticated;
revoke all on public.community_deck_reports from public, anon, authenticated;
grant select, insert, update, delete on public.community_deck_likes to service_role;
grant select, insert, update, delete on public.community_deck_reports to service_role;

-- ── 5. 추천 토글 RPC (service_role 전용) ────────────────────────────────────
create or replace function public.toggle_community_deck_like(
  p_deck_id uuid,
  p_user_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_liked  boolean;
  v_count  int;
begin
  if p_user_id is null then
    return jsonb_build_object('ok', false, 'error', 'unauthorized');
  end if;

  select status into v_status
    from public.community_decks
   where id = p_deck_id
     for update;

  if not found or v_status <> 'active' then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  delete from public.community_deck_likes
   where deck_id = p_deck_id
     and user_id = p_user_id;

  if found then
    v_liked := false;
  else
    insert into public.community_deck_likes (deck_id, user_id)
    values (p_deck_id, p_user_id)
    on conflict (deck_id, user_id) do nothing;
    v_liked := true;
  end if;

  -- 카운터를 실제 행 수로 다시 맞춘다(드리프트 방지).
  select count(*) into v_count
    from public.community_deck_likes
   where deck_id = p_deck_id;
  update public.community_decks set like_count = v_count where id = p_deck_id;

  return jsonb_build_object('ok', true, 'liked', v_liked, 'like_count', v_count);
end;
$$;

revoke all on function public.toggle_community_deck_like(uuid, uuid) from public, anon, authenticated;
grant execute on function public.toggle_community_deck_like(uuid, uuid) to service_role;

-- ── 6. 신고 처리 RPC (service_role 전용) — 중복 방지 + 3회 도달 시 자동 숨김 ──
create or replace function public.report_community_deck(
  p_deck_id     uuid,
  p_reporter_key text,
  p_reporter_id uuid default null,
  p_reason      text default null
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status   text;
  v_count    int;
  v_owner    uuid;
  v_inserted int;
begin
  if p_reporter_key is null or char_length(p_reporter_key) < 1 or char_length(p_reporter_key) > 100 then
    return jsonb_build_object('ok', false, 'error', 'invalid_request');
  end if;

  select status, report_count, user_id into v_status, v_count, v_owner
    from public.community_decks
   where id = p_deck_id
     for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  if p_reporter_id is not null and p_reporter_id = v_owner then
    return jsonb_build_object('ok', false, 'error', 'self');
  end if;

  if v_status = 'hidden' then
    return jsonb_build_object('ok', true, 'duplicate', true, 'hidden', true);
  end if;

  insert into public.community_deck_reports (deck_id, reporter_key, reporter_id, reason)
  values (
    p_deck_id,
    p_reporter_key,
    p_reporter_id,
    nullif(left(coalesce(p_reason, ''), 200), '')
  )
  on conflict (deck_id, reporter_key) do nothing;

  get diagnostics v_inserted = row_count;
  if v_inserted = 0 then
    return jsonb_build_object('ok', true, 'duplicate', true, 'hidden', false);
  end if;

  update public.community_decks
     set report_count = report_count + 1,
         status = case when report_count + 1 >= 3 then 'hidden' else status end
   where id = p_deck_id
   returning status into v_status;

  return jsonb_build_object('ok', true, 'duplicate', false, 'hidden', v_status = 'hidden');
end;
$$;

revoke all on function public.report_community_deck(uuid, text, uuid, text) from public, anon, authenticated;
grant execute on function public.report_community_deck(uuid, text, uuid, text) to service_role;

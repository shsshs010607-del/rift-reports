-- ============================================================================
--  /market 개인 간(P2P) 카드 거래 게시판 (2026-12-31)
--  Supabase SQL Editor 에 붙여넣고 Run. (setup.sql 이후 1회, 새 테이블만 만든다)
--
--  · market_listings — 매물 (팝니다/삽니다, 카드 정보 스냅샷, 가격, 연락 링크)
--  · market_reports  — 신고 기록 (같은 사람이 같은 매물을 한 번만 신고)
--  · 신고가 3회 쌓이면 report_market_listing() 이 매물을 자동 숨김(hidden)
--
--  riba.gg 는 결제·배송·에스크로를 중개하지 않는다. 연락처 링크만 연결한다.
-- ============================================================================

create extension if not exists pgcrypto;

-- ── 1. 매물 ─────────────────────────────────────────────────────────────────
create table if not exists public.market_listings (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  author_name    text not null default '거래자',
  type           text not null check (type in ('sell', 'buy')),
  card_id        text not null,
  card_name_ko   text not null,
  card_name_en   text not null default '',
  card_code      text not null default '',
  card_image_url text,
  language       text not null check (language in ('ko', 'en', 'other')),
  is_foil        boolean not null default false,
  condition      text not null check (condition in ('M', 'NM', 'LP', 'MP', 'HP')),
  price_krw      integer not null check (price_krw >= 0 and price_krw <= 100000000),
  quantity       integer not null default 1 check (quantity >= 1 and quantity <= 999),
  trade_method   text not null default 'both' check (trade_method in ('both', 'shipping', 'direct')),
  region         text,
  contact_link   text not null check (contact_link ~* '^https://[^\s]+$'),
  note           text,
  status         text not null default 'active' check (status in ('active', 'reserved', 'sold', 'hidden')),
  report_count   integer not null default 0,
  expires_at     timestamptz not null default (now() + interval '30 days'),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint market_listings_note_len check (note is null or char_length(note) <= 120),
  constraint market_listings_region_len check (region is null or char_length(region) <= 40),
  constraint market_listings_link_len check (char_length(contact_link) <= 400)
);

create index if not exists market_listings_status_created_idx
  on public.market_listings (status, created_at desc);
create index if not exists market_listings_type_status_idx
  on public.market_listings (type, status);
create index if not exists market_listings_card_id_idx
  on public.market_listings (card_id);
create index if not exists market_listings_user_id_idx
  on public.market_listings (user_id);
create index if not exists market_listings_expires_idx
  on public.market_listings (expires_at);

-- updated_at 자동 갱신
create or replace function public.market_touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists market_listings_touch_updated_at on public.market_listings;
create trigger market_listings_touch_updated_at
  before update on public.market_listings
  for each row execute function public.market_touch_updated_at();

-- ── 2. 신고 기록 ────────────────────────────────────────────────────────────
create table if not exists public.market_reports (
  id           uuid primary key default gen_random_uuid(),
  listing_id   uuid not null references public.market_listings(id) on delete cascade,
  reporter_key text not null,
  reporter_id  uuid references auth.users(id) on delete set null,
  reason       text,
  created_at   timestamptz not null default now(),
  unique (listing_id, reporter_key)
);

create index if not exists market_reports_listing_idx
  on public.market_reports (listing_id);

-- ── 3. RLS · 권한 ───────────────────────────────────────────────────────────
alter table public.market_listings enable row level security;
alter table public.market_reports enable row level security;

drop policy if exists "거래 매물 공개 읽기" on public.market_listings;
create policy "거래 매물 공개 읽기" on public.market_listings
  for select using (status in ('active', 'reserved', 'sold'));

drop policy if exists "거래 매물 본인 읽기" on public.market_listings;
create policy "거래 매물 본인 읽기" on public.market_listings
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "거래 매물 본인 등록" on public.market_listings;
create policy "거래 매물 본인 등록" on public.market_listings
  for insert to authenticated
  with check (auth.uid() = user_id and status = 'active' and report_count = 0);

drop policy if exists "거래 매물 본인 수정" on public.market_listings;
create policy "거래 매물 본인 수정" on public.market_listings
  for update to authenticated
  using (auth.uid() = user_id and status in ('active', 'reserved', 'sold'))
  with check (auth.uid() = user_id and status in ('active', 'reserved', 'sold'));

drop policy if exists "거래 매물 본인 삭제" on public.market_listings;
create policy "거래 매물 본인 삭제" on public.market_listings
  for delete to authenticated using (auth.uid() = user_id);

-- 익명: 조회만. 로그인 사용자: 본인 행 insert/delete, 수정은 표시 필드만
-- (report_count·status='hidden'·expires_at·user_id 는 클라이언트가 못 바꾼다).
revoke all on public.market_listings from anon, authenticated;
grant select on public.market_listings to anon, authenticated;
grant insert, delete on public.market_listings to authenticated;
grant update (status, price_krw, quantity, trade_method, region, condition, language, is_foil, note)
  on public.market_listings to authenticated;

-- 신고 기록은 API(service_role)만 읽고 쓴다. 일반 사용자 정책 없음 = 전면 차단.
revoke all on public.market_reports from anon, authenticated;

-- ── 4. 신고 처리 RPC — 중복 방지 + 3회 도달 시 자동 숨김 ─────────────────────
create or replace function public.report_market_listing(
  p_listing_id  uuid,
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
  v_inserted int;
begin
  select status, report_count into v_status, v_count
    from public.market_listings
   where id = p_listing_id
     for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  if v_status = 'hidden' then
    return jsonb_build_object('ok', true, 'duplicate', true, 'hidden', true, 'report_count', v_count);
  end if;

  insert into public.market_reports (listing_id, reporter_key, reporter_id, reason)
  values (
    p_listing_id,
    p_reporter_key,
    p_reporter_id,
    nullif(left(coalesce(p_reason, ''), 200), '')
  )
  on conflict (listing_id, reporter_key) do nothing;

  get diagnostics v_inserted = row_count;
  if v_inserted = 0 then
    return jsonb_build_object('ok', true, 'duplicate', true, 'hidden', false, 'report_count', v_count);
  end if;

  update public.market_listings
     set report_count = report_count + 1,
         status = case when report_count + 1 >= 3 then 'hidden' else status end
   where id = p_listing_id
   returning report_count, status into v_count, v_status;

  return jsonb_build_object('ok', true, 'duplicate', false, 'hidden', v_status = 'hidden', 'report_count', v_count);
end;
$$;

revoke all on function public.report_market_listing(uuid, text, uuid, text) from public, anon, authenticated;
grant execute on function public.report_market_listing(uuid, text, uuid, text) to service_role;

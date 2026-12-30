-- ============================================================================
--  /market 거래 게시판 보안 보강 (2026-12-31, PR #46 머지 전 점검)
--  Supabase SQL Editor 에서 1회 Run. (20261231000000_market_listings.sql 다음)
--
--  점검에서 확인된 우회를 DB 에서 막는다.
--   1) 직접 PostgREST INSERT(로그인 사용자 JWT + 공개 anon key)로
--      expires_at=2099 / author_name='운영자' / status / report_count / created_at 을
--      마음대로 넣을 수 있었다. BEFORE INSERT 트리거로 서버 API 와 같은 규칙을 강제한다.
--      · author_name 은 프로필 닉네임으로 고정 (없으면 '거래자')
--      · status='active', report_count=0, expires_at=now()+30일, created_at/updated_at=now()
--      · 한 계정이 살려 둘 수 있는 매물(거래가능·예약중·완료, 유효기간 내) 최대 30개.
--        API 의 개수 검사는 동시 요청과 직접 REST 호출을 막지 못하므로
--        advisory lock 으로 한 사용자의 INSERT 를 직렬화한 뒤 센다.
--        (초과 시 raise exception 'market_listings_limit_reached', errcode P0001)
--   2) contact_link CHECK 가 https://open.kakao.com@evil.example 같은 userinfo 위장 주소를
--      통과시켰다(기존 ^https://[^\s]+$). authority 에 @ 가 들어간 주소를 막는다.
-- ============================================================================

create or replace function public.market_listings_before_insert()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_count int;
  v_username text;
begin
  -- 같은 사용자의 동시 INSERT 를 한 줄로 세운다(30개 상한 레이스 방지).
  perform pg_advisory_xact_lock(hashtext('market_listings_cap:' || new.user_id::text));

  select count(*) into v_count
    from public.market_listings
   where user_id = new.user_id
     and status in ('active', 'reserved', 'sold')
     and expires_at > now();
  if v_count >= 30 then
    raise exception 'market_listings_limit_reached' using errcode = 'P0001';
  end if;

  -- 클라이언트가 정해도 의미 없는 값은 DB 가 고정한다(직접 REST 호출도 같은 규칙).
  select nullif(btrim(p.username), '') into v_username
    from public.profiles p
   where p.id = new.user_id;
  -- '거래자' (U& 이스케이프: SQL Editor 붙여넣기 인코딩과 무관하게 같은 값)
  new.author_name := coalesce(left(v_username, 24), U&'\AC70\B798\C790');
  new.status := 'active';
  new.report_count := 0;
  new.expires_at := now() + interval '30 days';
  new.created_at := now();
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists market_listings_guard_insert on public.market_listings;
create trigger market_listings_guard_insert
  before insert on public.market_listings
  for each row execute function public.market_listings_before_insert();

-- userinfo(@) 위장 주소 차단: authority 부분(href 의 첫 '/'·'?'·'#' 앞)에 @ 를 허용하지 않는다.
alter table public.market_listings
  drop constraint if exists market_listings_contact_link_check;
alter table public.market_listings
  add constraint market_listings_contact_link_check
  check (contact_link ~* '^https://[^/@?[:space:]]+([/?#][^[:space:]]*)?$');

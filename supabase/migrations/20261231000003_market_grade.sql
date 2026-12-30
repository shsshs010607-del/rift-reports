-- ============================================================================
--  /market 감정 슬랩 등급 컬럼 — market_listings.grade (2026-12-31)
--  Supabase SQL Editor 에서 1회 Run. (20261231000002_market_general_reports.sql 다음)
--
--  · 기존 condition(M·NM·LP·MP·HP) CHECK 는 그대로 두고, 감정 등급 전용 옵션 컬럼을
--    하나 추가한다(null 이면 일반 카드). CHECK 를 넓히거나 약화하지 않는다.
--  · 값은 서버 API(zod enum)와 CHECK 양쪽에서 화이트리스트로만 허용한다.
--  · authenticated 컬럼 UPDATE grant 에는 넣지 않아 직접 REST 수정으로는 못 바꾸고,
--    API(service_role)의 PATCH 로만 바꿀 수 있다.
-- ============================================================================

alter table public.market_listings
  add column if not exists grade text;

alter table public.market_listings
  drop constraint if exists market_listings_grade_check;
alter table public.market_listings
  add constraint market_listings_grade_check
  check (
    grade is null or grade in (
      'PSA 10', 'PSA 9', 'PSA 8',
      'BGS 10', 'BGS 9.5', 'BGS 9',
      'CGC 10', 'CGC 9.5',
      'SGC 10', 'SGC 9.5'
    )
  );

create index if not exists market_listings_condition_idx
  on public.market_listings (condition);
create index if not exists market_listings_grade_idx
  on public.market_listings (grade);

-- 2027-01-01 리포트 제목·요약 AI 티 정리 (발행 21편, slug 유지)
-- Supabase reports 테이블에 적용한 값과 같다. 각 블록의 주석은 변경 전 제목 -> 변경 후 제목.
-- 되돌리려면 주석의 변경 전 제목으로 같은 slug 를 update 하면 된다.

-- 2탄 환경 이렐리아와 드레이븐, 언제 끊고 어떤 카드를 넣을까  ->  2탄 이렐리아·드레이븐 상대법과 사이드보드
update reports set title = '2탄 이렐리아·드레이븐 상대법과 사이드보드', excerpt = '2탄 대회 덱 36개 중 이렐리아 4덱·드레이븐 6덱을 상대로 끊는 타이밍과 사이드보드 카드. 전설 탈진과 평정 룬, 전장 구성을 공식 카드 문장으로 짚는다.' where slug = 'spiritforged-irelia-draven-counter-guide';

-- 리프트바운드 대회, 아예 몰라도 됩니다  ->  2027년 리프트바운드 대회 구조와 LP 티어·토큰
update reports set title = '2027년 리프트바운드 대회 구조와 LP 티어·토큰', excerpt = '2027년에 바뀌는 리프트바운드 대회 사다리와 동네 매장 두 갈래, LP 티어와 토큰을 정리했다.' where slug = 'riftbound-2027-tournament-newbie-guide';

-- 스토어 예선 가기 전 꼭 피해야 할 실수 다섯 가지  ->  스토어 예선에서 피해야 할 규정 실수 다섯 가지
update reports set title = '스토어 예선에서 피해야 할 규정 실수 다섯 가지', excerpt = '공식 대회 규정과 한국 금지 목록에서 나오는 스토어 예선 실수 다섯 가지. 덱리스트 제출·수정, 금지 7장, 사이드 원복, 이동 번복, 첫 손 뒤 메모 참조를 조항 번호와 함께 짚는다.' where slug = 'spiritforged-store-qualifier-mistakes';

-- 상대가 룬 2개 세워 두고 턴 넘겼을 때, 뭘 조심해야 할까  ->  상대 열린 룬 1~2개로 읽는 영역별 대응 카드
update reports set title = '상대 열린 룬 1~2개로 읽는 영역별 대응 카드', excerpt = '결전을 걸기 전 상대의 열린 룬 1~2개만 봐도 큰 사고를 줄인다. 2탄 대회 덱 36개 기준으로 영역별 반응·행동 카드와 사이드보드에서 나오는 카드를 정리했다.' where slug = 'spiritforged-open-runes-guide';

-- 스토어 예선 우승하면 코리아 메이저 1라운드 부전승, 대상은 전국 10개 매장  ->  코리아 메이저 부전승 주는 스토어 예선 10개 매장
update reports set title = '코리아 메이저 부전승 주는 스토어 예선 10개 매장', excerpt = '라이엇이 12월 22일 발표한 스토어 예선 우승자 코리아 메이저 1라운드 부전승 시범 운영. 대상 매장 10곳과 일정, 정원 64명, 롱소드·수호 천사 프로모 조건을 정리했다.' where slug = 'spiritforged-store-qualifier-bye';

-- 드레이븐 6덱은 13종 고정, 이렐리아 4덱은 11종 고정  ->  드레이븐 6덱 공통 13종과 이렐리아 4덱 11종
update reports set title = '드레이븐 6덱 공통 13종과 이렐리아 4덱 11종', excerpt = '2탄 대회 덱 36개 중 드레이븐 6덱은 13종이 6덱 모두에, 이렐리아 4덱은 11종이 4덱 모두에 들어가 28~32장·26~30장을 채운다. 남는 7~13칸을 비교했다.' where slug = 'spiritforged-draven-irelia-core';

-- 2탄 선발 챔피언 28종, 선공 첫 턴에 나오는 건 하나뿐  ->  2탄 선발 챔피언 28종으로 보는 턴별 전개
update reports set title = '2탄 선발 챔피언 28종으로 보는 턴별 전개', excerpt = '2탄 대회 덱 36개에서 선발 챔피언은 28종, 선공 첫 턴에 낼 수 있는 카드는 2코 티모 - 정찰병 하나뿐이다. 3코는 후공 첫 턴, 4코는 2턴, 5코는 3턴부터 나온다.' where slug = 'spiritforged-opening-turns';

-- 국내 샵 시세로 2탄 덱 맞추면, 6만 7천 원부터 36만 원까지  ->  2탄 덱 국내 샵 시세 6만 7,800~36만 900원
update reports set title = '2탄 덱 국내 샵 시세 6만 7,800~36만 900원', excerpt = '2탄 대회 덱 36개를 국내 샵 킨들샵(tcgrift.com) 12월 20일 시세로 계산했다. 56장 기본판 기준 6만 7,800~36만 900원, 36개 덱 중 24개는 품절 카드가 하나 이상 필요하다.' where slug = 'spiritforged-deck-costs';

-- 7점에서 정복해도 8점이 안 오를 때  ->  7점 이상 정복 득점 조건과 마무리 방법
update reports set title = '7점 이상 정복 득점 조건과 마무리 방법', excerpt = '8점까지 1점이 남았거나 이미 넘었을 때 정복이 점수가 되려면 그 턴 모든 전장에서 득점했어야 한다. 7점에서 전장 하나만 가져오면 8점 대신 카드 1장을 뽑는다.' where slug = 'spiritforged-final-point';

-- 2탄에서 킬각 잡았는데 상대 유닛이 안 죽는 이유  ->  2탄 킬각을 막는 보험·반응·전투 카드
update reports set title = '2탄 킬각을 막는 보험·반응·전투 카드', excerpt = '마법공학 광선은 수호 천사가 대신 찢어지고, 존야의 모래시계가 뒤집히고, 어림없다가 주문을 끊는다. 2탄 킬각을 깨는 카드를 보험, 반응, 전투 숫자 세 갈래로 나눴다.' where slug = 'spiritforged-gear-removal';

-- 2탄 환경 룬 12장, 6대6에서 11대1까지 갈리는 이유  ->  2탄 대회 덱 룬 12장 배분과 7대5·11대1 분포
update reports set title = '2탄 대회 덱 룬 12장 배분과 7대5·11대1 분포', excerpt = '룬 12장은 보통 6대6으로 나누지만 2탄 대회 덱 36개에서는 7대5가 8덱, 8대4가 2덱, 11대1이 1덱이었다. 기준은 카드 장수보다 색 힘 비용에 가깝다.' where slug = 'spiritforged-rune-splits';

-- 2탄 환경 전장 3칸, 왜 덱마다 고르는 땅이 다를까  ->  2탄 전장 3칸 선택 기준과 덱별 채용 전장
update reports set title = '2탄 전장 3칸 선택 기준과 덱별 채용 전장', excerpt = '전장 3칸은 1대1에서 셋 중 하나가 무작위로 나오고, 3판 2선승은 직접 고른 땅을 다시 못 쓴다. 2탄 대회 덱 36개에서 전설별로 고른 전장을 정리했다.' where slug = 'spiritforged-battlefield-picks';

-- 레거시 1월 29일, 국내 2탄 낱장값은 300원이 절반  ->  국내 2탄 낱장값 기본판 절반이 300원
update reports set title = '국내 2탄 낱장값 기본판 절반이 300원', excerpt = '라이엇이 레거시 상점 추첨 일정을 공개했다. 국내 샵 기준으로 2탄 낱장값을 다시 보니 기본판 절반이 300원이고, 1만 원을 넘는 카드는 다섯 장뿐이다.' where slug = 'legacy-price-shift-spiritforged';

-- 5탄 대회까지 계속 쓰이는 2탄 커먼·언커먼  ->  5탄 대회 톱8까지 남은 2탄 커먼·언커먼
update reports set title = '5탄 대회 톱8까지 남은 2탄 커먼·언커먼' where slug = 'spiritforged-low-rarity-keepers';

-- 2탄 환경, 사이드 8칸에 뭘 넣어야 하나  ->  구 규정 8장 기준 2탄 사이드보드 조합과 교체법
update reports set title = '구 규정 8장 기준 2탄 사이드보드 조합과 교체법' where slug = 'atlanta-rq-sideboard';

-- 12월 11일 스피릿포지드, 한국은 7장 금지로 시작한다  ->  12월 11일 2탄 스피릿포지드 출시와 한국 7장 금지
update reports set title = '12월 11일 2탄 스피릿포지드 출시와 한국 7장 금지', excerpt = '12월 11일 2탄 스피릿포지드가 한국에 들어왔다. 글로벌 최초 금지 7장이 첫날부터 적용돼 해외 초반의 드레이븐 판 없이 출발했다.' where slug = 'spiritforged-kr-preview';

-- 카이사 다섯이던 8강, 마지막에 웃은 건 애니였다  ->  오리진 코리아 메이저 8강 카이사 5덱과 우승 애니
update reports set title = '오리진 코리아 메이저 8강 카이사 5덱과 우승 애니' where slug = 'origins-korea-major-recap';

-- 첫 매장 대회 준비, 덱 검사부터 당일 판정 실수까지  ->  첫 매장 대회 덱 검사와 당일 판정 주의사항
update reports set title = '첫 매장 대회 덱 검사와 당일 판정 주의사항', excerpt = '넥서스 나이트와 스토어 예선의 차이부터 덱 검사, 현장에서 자주 나오는 판정 실수까지. 카드는 준비했는데 규칙 때문에 지는 판을 줄이려고 정리했다.' where slug = 'store-tournament-checklist';

-- 오리진 메타 읽기, 상위 티어 덱은 어디서 점수를 뽑는가  ->  오리진 S·A 티어 덱 분석과 차단 지점
update reports set title = '오리진 S·A 티어 덱 분석과 차단 지점' where slug = 'origins-meta-report';

-- 정복·점거·결전, 리프트바운드에서 점수가 나오는 순간들  ->  정복·점거·결전 점수 계산과 후퇴 순서
update reports set title = '정복·점거·결전 점수 계산과 후퇴 순서' where slug = 'battlefield-timing';

-- 리프트바운드 덱 빌딩, 39장보다 먼저 정해야 하는 것들  ->  리프트바운드 덱 빌딩은 룬·전장·영역부터
update reports set title = '리프트바운드 덱 빌딩은 룬·전장·영역부터' where slug = 'deck-building-basics';


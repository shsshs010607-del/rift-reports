/**
 * 정적 시뮬레이터(/sim/*.html) 영어 UI — `/en/sim/*` 로 열렸을 때만 동작한다.
 *
 * public/ 밑 정적 HTML 은 Next.js 레이아웃을 거치지 않으므로, 각 페이지가 이 스크립트를
 * 가장 먼저 불러온다. 하는 일:
 *   1) <html lang> · <title> · 설명 메타를 영어로
 *   2) 화면 문구(텍스트 노드)를 사전으로 번역 — JS 가 나중에 그리는 문구도 MutationObserver 로 처리
 *   3) 카드 이름을 /sim/card-names-en.json 의 영문명으로 (텍스트·alt·title)
 *
 * 영어로 볼지 판단: 경로가 /en/ 으로 시작하거나 ?lang=en.
 */
(function () {
  "use strict";

  var IS_EN =
    location.pathname.indexOf("/en/") === 0 || /(?:^|[?&])lang=en(?:&|$)/.test(location.search);
  if (!IS_EN) return;

  document.documentElement.lang = "en";
  window.__SIM_EN__ = true;

  /* ── 페이지별 제목/설명 ───────────────────────────── */
  var META = {
    "/sim/origins": {
      title: "Riftbound Origins Unboxing Simulator",
      desc: "Open Origins (OGN) booster packs, boxes and cartons with real card data — just for fun, no money or inventory.",
    },
    "/sim/spiritforged": {
      title: "Riftbound Spiritforged Unboxing Simulator",
      desc: "Open Spiritforged (SFD) packs, boxes and cartons with real card data and live price estimates.",
    },
    "/sim/promo": {
      title: "Riftbound Nexus Night Promo Pack Simulator",
      desc: "Open Nexus Night promo packs — custom-art Teemo, promo runes and parallel foils.",
    },
    "/sim/mbti": {
      title: "Which Riftbound deck fits your MBTI?",
      desc: "8 questions, 16 types — find the Riftbound legend deck that suits you and the one that clashes.",
    },
  };

  var path = location.pathname.replace(/^\/en/, "");
  var meta = META[path] || META[location.pathname];
  if (meta) {
    document.title = meta.title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", meta.desc);
    var ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) ogt.setAttribute("content", meta.title);
  }

  /* ── 문구 사전 ────────────────────────────────────── */
  var DICT = {
    // 공통
    "카드 불러오는 중…": "Loading cards…",
    "카드 데이터를 불러오지 못했습니다": "Could not load card data",
    "광고": "Ad",
    "결과 공유": "Share your pulls",
    "까본 결과를 이미지로 저장하거나 링크로 보내 보세요": "Save the result as an image, or copy a link to send",
    "결과 이미지 저장": "Save result image",
    "링크 복사": "Copy link",
    "이미지 만드는 중…": "Building image…",
    "결과 이미지를 저장했어요": "Result image saved",
    "링크를 복사했어요": "Link copied",
    "복사하지 못했어요 — 주소를 직접 복사해 주세요": "Could not copy — please copy the address yourself",
    "이미지를 만들지 못했어요": "Could not create the image",
    "총 예상 가치": "Estimated value",
    "베스트 풀": "Best pulls",
    "히트 카드 없음": "No hit cards",
    "일반·특별 카드만 나왔어요": "Only common and uncommon cards came out",
    "riba.gg · 리프트바운드 카드깡 시뮬레이터": "riba.gg · Riftbound pack-opening simulator",
    "해외 시세 기준 예상가": "Estimated from overseas market prices",
    "희귀도 안내": "Rarity guide",
    "모아보기": "See all",
    "다시 까기": "Open again",
    "다시 열기": "Open again",
    "전체 바로 까기": "Open everything",
    "한 팩 바로 까기": "Open one pack",
    "카톤": "Carton",
    "박스": "Box",
    "팩": "Pack",
    "1개": "1",
    "24팩": "24 packs",
    "6박스 · 144팩": "6 boxes · 144 packs",
    "팩 종류": "Pack type",
    "단위": "Unit",
    "5장 팩": "5-card pack",
    "14장 팩": "14-card pack",
    "미니 팩": "Mini pack",
    "기본 부스터": "Booster",
    "위에서 종류를 고르고 버튼을 눌러 까보세요.": "Pick a product and unit above, then press the button.",
    "오리진": "Origins",
    "스피릿포지드": "Spiritforged",
    "언박싱": "Unboxing",
    "시뮬레이터": "simulator",
    "· ORIGINS 언박싱": "· ORIGINS UNBOXING",
    "· SPIRITFORGED 언박싱": "· SPIRITFORGED UNBOXING",
    "2탄": "Set 2",
    "1탄": "Set 1",
    "언박싱은 이쪽 →": "Unboxing here →",
    "오리진 언박싱은 이쪽 →": "Origins unboxing here →",
    "2탄 스피릿포지드 언박싱은 이쪽 →": "Set 2 Spiritforged unboxing here →",
    "손익": "Value",
    "구매가": "Paid",
    "획득 시세": "Estimated value",
    "기준": "as of",
    "한정": "limited",
    "호가의 50%": "50% of asking price",

    // origins
    "실제 오리진(OGN) 카드 데이터로 팩·박스·카톤을 까봅니다.":
      "Open Origins (OGN) packs, boxes and cartons with real card data.",
    "돈이나 인벤토리는 없고, 그냥 까는 재미": "No money or inventory — just the fun of opening",
    "만 있습니다.": ".",
    "등급별 색 테두리 · 실제 카드 예시입니다. %는 팩 1개당 \"이 등급 이상\"이 나올 확률(추정치)입니다.":
      "Border colours and real examples by rarity. Percentages are the chance per pack of pulling this rarity or better (estimate).",
    "실제 카드 데이터(이름·희귀도·일러스트)는 오리진(OGN) 세트를 그대로 사용합니다. 팩 봉입 확률은 중국 정식 유통사 Shining Soul 공개 팩 구성(7 일반·3 특별·포일 1·룬 1·희귀 이상 2)과 공개 확률표를 참고한 추정치이며, 공식 확률표가 아닙니다. 5장입/14장입은 히트 슬롯 등장률 자체가 다릅니다 — 5장입 희귀 이상 72.50%·서사 이상 10.00%·대체 일러스트 이상 3.13%·오버넘버 이상 0.50%·시그니처 0.05%, 14장입 희귀 이상 94.17%·서사 이상 25.83%·대체 일러스트 이상 8.33%·오버넘버 이상 1.38%·시그니처 0.14%.":
      "Card data (names, rarities, art) comes from the real Origins (OGN) set. Pack odds are estimates based on the published pack structure of the Chinese distributor Shining Soul (7 common · 3 uncommon · 1 foil · 1 rune · 2 rare or better) and public rate tables — not an official rate sheet. The 5-card and 14-card packs have different hit-slot odds: 5-card rare+ 72.50% · epic+ 10.00% · alt-art+ 3.13% · overnumbered+ 0.50% · signature 0.05%; 14-card rare+ 94.17% · epic+ 25.83% · alt-art+ 8.33% · overnumbered+ 1.38% · signature 0.14%.",
    '한국판 오리진 한정 "구미호(한복)" 아리는 기존 오버넘버·시그니처 아리를 대체해 표시됩니다.':
      'The Korean-exclusive "Gumiho (Hanbok)" Ahri replaces the regular overnumbered and signature Ahri.',
    "카드별 시세는 리바지지 실시간 시세(JustTCG ·": "Card prices use RIBA.GG live prices (JustTCG ·",
    "기준, 원화 환산)를 참고한 추정가입니다.": "as of, converted to KRW) and are estimates.",
    "이 시세는 해외(주로 미국) 판매자 등록가(호가)": "These prices are listing prices from overseas (mostly US) sellers",
    "라 실제 되팔 때 받는 값보다 높고, 신작 초반엔 과열까지 껴 있어 그대로 쓰면 \"깔 때마다 이득\"처럼 비현실적으로 보입니다. 그래서 화면에 보이는 금액은":
      ", so they run above what you would actually get reselling, and early-release hype pushes them higher still. The amounts shown are",
    "로 할인해 \"실제로 팔면 이 정도\"에 가까운 값으로 보정한 값입니다(그래도 낙관적인 추정치입니다). 부스터팩 구매가는 국내 카드샵 예약판매 공지(1박스=24팩 기준 환산) 가격을 참고했으며, 실제 매장·시점별 판매가와 다를 수 있어 손익 계산은 참고용입니다.":
      " (still an optimistic estimate). Booster prices follow Korean card-shop preorder notices (converted at 24 packs per box); actual store prices vary, so the profit/loss figures are a reference only.",

    // spiritforged
    "2탄 스피릿포지드(SFD) 공식 한국어 카드": "Set 2 Spiritforged (SFD) official Korean cards —",
    "288장": "288 cards",
    "으로 팩·박스·카톤을 뜯어봅니다. 돈은 안 나가고 손맛만 남습니다.":
      "open packs, boxes and cartons. No money spent — just the feel of the pull.",
    "확률 기준:": "Odds based on:",
    "2탄 공식 팩 구성 + 1탄 라이엇 공식 확률 기준": "Set 2 pack structure + Set 1 official Riot rates",
    "(2탄 세부 확률 미공개)": "(detailed Set 2 odds not published)",
    "카드 가격은 해외 시세 기준 예상가": "Card prices are estimates from overseas markets",
    "미국 TCGplayer 시세를 원화로 환산 · 국내 출시 전": "US TCGplayer prices converted to KRW · before the Korean release",
    "1팩 · 14장 · ₩5,200": "1 pack · 14 cards · ₩5,200",
    "24팩 · 336장 · ₩124,800": "24 packs · 336 cards · ₩124,800",
    "144팩 · 2,016장 · ₩730,000": "144 packs · 2,016 cards · ₩730,000",
    "탭해서 팩 뜯기": "Tap to open a pack",
    "다음 카드 · 카드를 눌러도 뒤집힙니다": "Next card · tapping the card flips it too",
    "팩을 눌러": "Tap a pack",
    "뜯어보세요": "to open it",
    ". 박스·카톤은 한 팩씩 넘기거나 한 번에 깔 수 있습니다.":
      ". Boxes and cartons can be flipped one pack at a time or opened all at once.",
    "처음으로": "Start over",
    "스피릿포지드 · 리프트바운드 부스터 구경하기": "Spiritforged · a look inside Riftbound boosters",
    "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.":
      "This post is part of Coupang Partners and may earn a small commission.",
    "카드 이름·일러스트·희귀도는 라이엇 공식 한국어 카드 갤러리의 2탄 스피릿포지드(SFD) 288장을 그대로 씁니다.":
      "Names, art and rarities come from the 288 official Korean Spiritforged (SFD) cards in Riot's gallery.",
    "팩 구성": "Pack structure",
    "은 라이엇이 공개한 2탄 구성 그대로입니다 — 일반 7 · 특별 3 ·": "follows Riot's published Set 2 structure — 7 common · 3 uncommon ·",
    "흐귀 이상 2": "2 rare or better",
    "· 임의 등급 포일 1 · 토큰 1.": "· 1 random-rarity foil · 1 token.",
    "라 이엇이 2탄의 등급별 세부 확률은 따로 발표하지 않아서,":
      "Riot has not published detailed Set 2 rarity odds, so",
    "등급 확률은 라이엇이 공개한 1탄 봉입률": "rarity odds use Riot's published Set 1 rates",
    "을 팩 단위로 환산해 씁니다: 희귀 이상 94.17% · 서사 이상 25.83% · 대체 일러스트 이상 8.33% · 오버넘버 이상 1.38%(약 72팩에 1장) · 시그니처 0.14%. 2탄은 일부 팩에 희귀가 빠져 있다고 라이엇이 밝혔는데, 그래서 희귀 슬롯이 5.83% 확률로 특별로 채워집니다.":
      " converted per pack: rare+ 94.17% · epic+ 25.83% · alt-art+ 8.33% · overnumbered+ 1.38% (about 1 in 72 packs) · signature 0.14%. Riot has said some Set 2 packs lack a rare, so the rare slot becomes an uncommon 5.83% of the time.",
    "포일 슬롯은 \"임의 등급\"만 공개되어 있어 일반·특별 위주(90%)로 뽑고, 희귀 7% · 서사 2.5% · 쇼케이스 약 1%로 두었습니다. 이 비율은 공식 수치가 아닙니다.":
      'The foil slot is only published as "random rarity", so we draw mostly common/uncommon (90%) with rare 7% · epic 2.5% · showcase about 1%. These rates are not official.',
    "오버넘버드·시그니처 판정은 세트 총장수 221을 기준으로 합니다(222~251이 오버넘버, 별표가 시그니처). 토큰 슬롯은 공식 갤러리에 있는 토큰 카드(골드)로 채웁니다.":
      "Overnumbered and signature are judged against the 221-card set total (222–251 are overnumbered, starred numbers are signature). The token slot uses the gold token cards from the official gallery.",
    "가격은 해외 시세 기준 예상가": "Prices are estimates from overseas markets",
    "입니다 — 미국 TCGplayer 마켓 시세(": " — US TCGplayer market prices (",
    ")를": ") converted at",
    "1,313원": "₩1,313",
    "으로 환산한 값이고, 국내 출시(12월 11일) 전이라 국내 실거래·매입가는 이보다 낮을 수 있습니다. 수수료·배송을 빼지 않은 값이라 손익은 낙관적인 참고치입니다. 구매가는 국내 카드샵 판매가(팩 5,200원 · 박스 124,800원 · 카톤 730,000원)를 씁니다.":
      ", and since this is before the Korean release (December 11) local trades and buy prices may be lower. Fees and shipping are not deducted, so profit/loss is an optimistic reference. Purchase prices use Korean card-shop prices (pack ₩5,200 · box ₩124,800 · carton ₩730,000).",
    "JustTCG에 2탄 실거래가가 쌓이면": "Once Set 2 sales data builds up on JustTCG, the",
    "시세표": "price table",
    "값이 이 화면에 먼저 반영됩니다.": "values will appear here first.",

    // promo
    "오늘 연 팩": "Packs opened today",
    "· 모은 카드": "· Cards collected",
    "· 누적 시세": "· Total value",
    "넥서스 나이트": "Nexus Night",
    "프로모 팩": "Promo pack",
    "매장에서 열리는 주간 캐주얼 이벤트": "The weekly casual event at stores —",
    "에 참가하면 3장짜리 프로모 팩을 받습니다. 그걸 뽑아보는 시뮬레이터입니다.":
      "attend and get a 3-card promo pack. This simulator opens them.",
    "내 주변 넥서스 나이트 찾기 →": "Find a Nexus Night near me →",
    "5팩 한번에 보기": "Open 5 packs at once",
    "프로모 팩 열기": "Open promo pack",
    "★ 커스텀 아트 테모! ★": "★ Custom-art Teemo! ★",
    "★ 프로모 룬! ★": "★ Promo rune! ★",
    "위 버튼을 눌러 프로모 팩을 열어보세요.": "Press the button above to open a promo pack.",
    "라이엇 공식 \"Nexus Night Prize Pack\" 안내(25장 = 커스텀 아트 테모 1 · 프로모 룬 6 · 패럴렐 포일 18) 기준으로 구성했습니다. 팩 하나당 테모 1.5% · 프로모 룬 15% 확률로 한 장 포함되며(둘 다 아니면 3장 모두 일반 카드), 3장 모두 서로 다른 카드로 나갑니다(중복 없음). 테모 커스텀 아트·프로모 룬·패럴렐 포일 25종 전부 실제 넥서스 나이트 프로모 스캔 이미지입니다. 시세는 TCGplayer 실거래 호가(2026-09-16 기준, 원화 환산)를 참고해 되팔 때 받을 만한 값으로 50% 할인 표시한 추정치입니다.":
      'Built from Riot\'s official "Nexus Night Prize Pack" (25 cards = 1 custom-art Teemo · 6 promo runes · 18 parallel foils). Each pack includes Teemo at 1.5% or a promo rune at 15% (otherwise all three cards are regular), and all three cards are different. All 25 images are real Nexus Night promo scans. Prices are TCGplayer asking prices (as of 2026-09-16, converted to KRW) discounted 50% as an estimate of resale value.',

    // mbti shell
    "내 MBTI 덱": "My MBTI deck",
    "리프트바운드 덱은?": "Which Riftbound deck?",
    "8문항": "8 questions",
    "MBTI 16유형": "16 types",
    "⏱ 약 1분": "⏱ About 1 minute",
    "테스트 시작하기": "Start the test",
    "내 MBTI 덱 찾기": "Find my MBTI deck",
    "결과 공유": "Share result",
    "🔄 다시 하기": "🔄 Try again",
    "← 이전": "← Back",
    "이전 질문": "Previous question",
    "당신의 유형은…": "Your type is…",
    "나와 잘 맞는 챔피언": "Champion that fits you",
    "나와 잘 안 맞는 챔피언": "Champion that clashes",
    "내 결과를 캡처해서": "Screenshot your result and",
    "인스타그램 스토리에 공유": "share it to your Instagram story",
    "를 멘션해 주세요.": "and tag us.",
    "친구를 태그하고": "Tag a friend and",
    "해보세요!": "try it too!",
    "문항·유형·덱 매핑은 리바지지 덱 티어리스트의 테스트와 동일합니다":
      "Questions, types and deck mapping match the quiz on the RIBA.GG tier list.",
    "재미로 보는 성향 테스트 ·": "A just-for-fun personality test ·",
    "리바지지": "RIBA.GG",
    "내 MBTI 덱은 「": "My MBTI deck is 「",
    "복사됨 ✓": "Copied ✓",
    "인스타그램 스토리에 공유": "Share to Instagram story",
    "에너지 방향  ·  E / I": "Energy · E / I",
    "인식 방식  ·  S / N": "Perceiving · S / N",
    "판단 기준  ·  T / F": "Judging · T / F",
    "생활 패턴  ·  J / P": "Lifestyle · J / P",

    // deck names on the MBTI results
    "마스터 이": "Master Yi",
    "카이사": "Kai'Sa",
    "빅토르": "Viktor",
    "애니": "Annie",
    "세트": "Sett",
    "가렌": "Garen",
    "카이사": "Kai'Sa",
    "미스 포츈": "Miss Fortune",
    "티모": "Teemo",
    "야스오": "Yasuo",
    "리 신": "Lee Sin",
    "볼리베어": "Volibear",
    "아리": "Ahri",
    "레오나": "Leona",
    "징크스": "Jinx",
    "럭스": "Lux",
    "다리우스": "Darius",

    // ── 보충 (긴 문단·문장 조각) ──
    "로 할인해 \"실제로 팔면 이 정도\"에 가깝게 보정한 값입니다(그래도 낙관적인 추정치입니다). 부스터팩 구매가는 국내 카드샵 예약판매 공지(1박스=24팩 기준 환산) 가격을 참고했으며, 실제 매장·시점별 판매가와 다를 수 있어 손익 계산은 참고용입니다.": " (still an optimistic estimate). Booster prices follow Korean card-shop preorder notices (converted at 24 packs per box); actual store prices vary, so the profit/loss figures are a reference only.",
    "등급별 색 테두리 · 실제 카드 예시입니다. %는 팩 1개당 이 등급 이상이 나올 확률(1탄 공식 비율 기준)입니다.": "Border colours and real examples by rarity. Percentages are the chance per pack of pulling this rarity or better (Set 1 official rates).",
    "희귀 이상 2": "2 rare or better",
    "라이엇이 2탄의 등급별 세부 확률은 따로 발표하지 않아서,": "Riot has not published detailed Set 2 rarity odds, so",

    // ── 2026-12-14 편의성 업데이트 (빠른 개봉·공유·구매) ──
    "1탄 오리진": "Set 1 Origins",
    "2탄 스피릿포지드": "Set 2 Spiritforged",
    "한 번에 다 뒤집기": "Reveal all",
    "다 뒤집기": "Reveal all",
    "결과 바로 보기": "See result now",
    "결과 전체 보기": "See full result",
    "결과 모아보기": "See all results",
    "바로 1팩 더 까기": "Open one more pack",
    "한 팩 더 까기": "Open another pack",
    "이 단위로 다시 까기": "Open this unit again",
    "이 팩 최고 카드": "Best card in this pack",
    "이번 개봉 최고가": "Top pull",
    "최고가": "Top value",
    "오늘 내 최고": "Today's best",
    "오늘 최고": "Today's best",
    "오늘 손익": "Today's value",
    "오늘 기록": "Today",
    "내 최고 기록": "My best pull",
    "기록 없음": "No record yet",
    "회": "runs",
    "번 까기": "runs",
    "결과 공유하기": "Share result",
    "이미지 저장": "Save image",
    "카톡·인스타로 바로 보내거나, 이미지로 저장하세요": "Send it straight to KakaoTalk or Instagram, or save it as an image",
    "공유 창 여는 중…": "Opening share sheet…",
    "공유 창을 열었어요": "Share sheet opened",
    "공유가 안 되면 이미지 저장이나 링크 복사를 써 주세요": "If sharing fails, use Save image or Copy link",
    "실제 팩 구매하기": "Buy real packs",
    "쿠팡 →": "Coupang →",
    "1팩 운빨 챌린지 · 메타 1분 요약": "Pack pulls · 1-minute meta recaps",
    "팔로우 →": "Follow →",
    "리프트바운드 부스터 구매하러 가기": "Buy Riftbound boosters",
    "스피릿포지드 부스터 구매하러 가기": "Buy Spiritforged boosters",
    "오리진 부스터 구매하러 가기": "Buy Origins boosters",
    "팩 다시 까기": "Open a pack again",
    "박스 다시 까기": "Open a box again",
    "카톤 다시 까기": "Open a carton again",
    "이 단위로 다시 까기": "Open this again",
    "팩 1개": "1 pack",
    "팩 1개 · 14장": "1 pack · 14 cards",
    "박스 24팩 · 14장": "Box · 24 packs · 14 cards",
    "카톤 144팩 · 14장": "Carton · 144 packs · 14 cards",
    "박스/카톤 전체 · 14장": "Whole box/carton · 14 cards",
    "박스/카톤 전체": "Whole box/carton",
    "박스 24팩": "Box · 24 packs",
    "카톤 144팩": "Carton · 144 packs",
    "이번 개봉 베스트 풀 TOP 3": "Best pulls from this opening",
    "해외 시세 기준 예상가가 가장 높은 카드": "Highest estimated value in this opening",
    "예상가 합계": "Total estimate",
    "해외 시세 기준": "Overseas market",
    "카드 가격은": "Card prices are",
    "입니다 · 미국 TCGplayer": " · US TCGplayer",
    "일반": "Common",
    "특별": "Uncommon",
    "희귀": "Rare",
    "서사": "Epic",
    "대체 일러스트": "Alternate art",
    "오버넘버": "Overnumbered",
    "오버넘버드": "Overnumbered",
    "시그니처": "Signature",
    "토큰": "Token",
  };

  // 페이지별 추가 사전 (예: MBTI 문항·유형)
  if (window.__SIM_DICT_EXTRA) {
    for (var k in window.__SIM_DICT_EXTRA) DICT[k] = window.__SIM_DICT_EXTRA[k];
  }
  // 조회는 공백을 하나로 접어서 하므로, 사전 키도 같은 규칙으로 정규화해 둔다.
  (function () {
    var norm = {};
    for (var k in DICT) norm[k.replace(/\\"/g, '"').replace(/\s+/g, " ").trim()] = DICT[k];
    DICT = norm;
  })();

  /* ── 카드 이름 사전 ──────────────────────────────── */
  var NAMES = null;
  function loadNames(cb) {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", "/sim/card-names-en.json", true);
    xhr.onload = function () {
      try {
        NAMES = JSON.parse(xhr.responseText);
      } catch (e) {
        NAMES = {};
      }
      cb();
    };
    xhr.onerror = function () {
      NAMES = {};
      cb();
    };
    xhr.send();
  }

  function trText(s) {
    var raw = s;
    var t = s.replace(/\s+/g, " ").trim();
    if (!t) return null;
    if (DICT[t]) return keepSpace(raw, DICT[t]);

    // 동적 문구
    var m;
    if ((m = /^전체 (\d+)장$/.exec(t))) return keepSpace(raw, m[1] + " cards");
    if ((m = /^(\d+)장$/.exec(t))) return keepSpace(raw, m[1] + " cards");
    if ((m = /^(\d+)팩$/.exec(t))) return keepSpace(raw, m[1] + " packs");
    if ((m = /^(\d+)박스$/.exec(t))) return keepSpace(raw, m[1] + " boxes");
    if ((m = /^다음 팩 열기 \((\d+)\/(\d+)\)$/.exec(t))) return keepSpace(raw, "Open next pack (" + m[1] + "/" + m[2] + ")");
    if ((m = /^다음 팩 \((\d+)\/(\d+)\)$/.exec(t))) return keepSpace(raw, "Next pack (" + m[1] + "/" + m[2] + ")");
    if ((m = /^· (\d+)회$/.exec(t))) return keepSpace(raw, "· " + m[1] + " runs");
    if ((m = /^([가-힣 ]+) · (₩[\d,]+)$/.exec(t))) {
      var rl = DICT[m[1]];
      if (rl) return keepSpace(raw, rl + " · " + m[2]);
    }
    if ((m = /^입니다 · 미국 TCGplayer (.+?) · 환율 (.+?)원\. 국내 실거래·매입가는 더 낮을 수 있어 손익은 참고용입니다\.$/.exec(t)))
      return keepSpace(raw, " · US TCGplayer " + m[1] + " · rate " + m[2] + " KRW. Local trades and buy prices can be lower, so profit/loss is a reference only.");
    if ((m = /^결과 모아보기$/.exec(t))) return keepSpace(raw, "See all results");
    if ((m = /^★ 하이라이트 \((\d+)장\) ★$/.exec(t))) return keepSpace(raw, "★ Highlights (" + m[1] + " cards) ★");
    if ((m = /^· 남은 (\d+)팩$/.exec(t))) return keepSpace(raw, "· " + m[1] + " left");
    if ((m = /^전체 (\d+)장 더 보기$/.exec(t))) return keepSpace(raw, "Show " + m[1] + " more");
    if ((m = /^(\d+)장 더 보기$/.exec(t))) return keepSpace(raw, "Show " + m[1] + " more");
    if ((m = /^(\d+)팩 · 바로 까기$/.exec(t))) return keepSpace(raw, m[1] + " packs · open now");

    if ((m = /^내 MBTI 덱은 「(.+)」$/.exec(t))) {
      var dn = (NAMES && NAMES[m[1]]) || DICT[m[1]] || m[1];
      return keepSpace(raw, "My MBTI deck is 「" + dn + "」");
    }
    if ((m = /^(.+)에서 덱리스트 보기 →$/.exec(t))) {
      var site = DICT[m[1]] || m[1];
      return keepSpace(raw, "See the decklist on " + site + " →");
    }
    if (NAMES && NAMES[t]) return keepSpace(raw, NAMES[t]);
    if (DICT[t]) return keepSpace(raw, DICT[t]);
    return null;
  }

  function keepSpace(raw, out) {
    var lead = /^\s*/.exec(raw)[0];
    var trail = /\s*$/.exec(raw)[0];
    return lead + out + trail;
  }

  /** 내부 링크도 영어판으로 — /sim/* 와 홈(/)만. */
  function translateLinks(root) {
    if (!root || root.nodeType !== 1) return;
    var els = root.tagName === "A" ? [root] : root.querySelectorAll ? root.querySelectorAll("a") : [];
    for (var i = 0; i < els.length; i++) {
      var a = els[i];
      var href = a.getAttribute("href");
      if (!href) continue;
      if (href === "/") a.setAttribute("href", "/en");
      else if (href.indexOf("/sim/") === 0) a.setAttribute("href", "/en" + href);
    }
  }

  var ATTRS = ["alt", "title", "placeholder", "aria-label"];
  var seen = new WeakSet();

  function translateAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.tagName === "A") translateLinks(el);
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      var v = el.getAttribute && el.getAttribute(a);
      if (!v) continue;
      var t = v.trim();
      var out = NAMES && NAMES[t];
      if (!out && DICT[t]) out = DICT[t];
      if (out && out !== v) el.setAttribute(a, out);
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      if (root.parentNode && /^(SCRIPT|STYLE)$/.test(root.parentNode.nodeName)) return;
      if (seen.has(root)) return;
      var out = trText(root.nodeValue);
      if (out != null && out !== root.nodeValue) {
        seen.add(root);
        root.nodeValue = out;
      }
      return;
    }
    if (root.nodeType !== 1) return;
    if (/^(SCRIPT|STYLE)$/.test(root.nodeName)) return;
    translateAttrs(root);
    if (root.tagName === "A") translateLinks(root);
    var kids = root.childNodes;
    for (var i = 0; i < kids.length; i++) walk(kids[i]);
  }

  function start() {
    walk(document.body);
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === "childList") {
          for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
        } else if (m.type === "characterData") {
          walk(m.target);
        } else if (m.type === "attributes") {
          translateAttrs(m.target);
        }
      }
    });
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS,
    });
  }

  // 점검용 훅 (스크립트 점검에서 번역 누락을 찾는다) — 화면에는 영향 없음.
  window.__simTr = trText;

  if (document.body) loadNames(start);
  else
    document.addEventListener("DOMContentLoaded", function () {
      loadNames(start);
    });
})();

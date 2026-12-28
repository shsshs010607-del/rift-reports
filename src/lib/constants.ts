export const SITE = {
  name: "리바지지",
  nameEn: "RIBA.GG",
  description:
    "리프트바운드(Riftbound) TCG 정보 허브. 라이엇 공식 콘텐츠 API로 카드 원문을 받아오고, 덱 티어리스트, 카드 DB, 덱 시뮬레이터, 시세, 매장 대회 일정을 정리합니다.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://riba.gg",
  /** 리바지지 공식 디스코드 서버 초대 링크 (영구) */
  discord: "https://discord.gg/r6tAwdynQK" as string,
  /** 디스코드 신고/제보 게시판 (오역·버그·문의). 개발자 대상 신고는 전부 여기로. */
  discordReport: "https://discord.gg/r6tAwdynQK" as string,
  youtube: "#" as string,
  /** 리바지지 공식 인스타그램 (2026-12-13 개설, 크리에이터 프로필) */
  instagram: "https://www.instagram.com/ribagg.kr/" as string,
  /** 인스타 계정 아이디 — 화면 표기용 */
  instagramHandle: "@ribagg.kr" as string,
  /** 리바지지 공식 X(트위터). 확정 전 "#". */
  x: "#" as string,
  naverCafe: "https://cafe.naver.com/riftboundmarketplace" as string,
  /** 네이버 카페 거래 게시판(카드 판매) 바로가기 */
  naverCafeTrade: "https://cafe.naver.com/f-e/cafes/31788328/menus/14?viewType=L" as string,
  /** 네이버 카페 카드 판매 게시판 글쓰기 (레거시 URL — 신형 에디터로 리다이렉트) */
  naverCafeTradeWrite:
    "https://cafe.naver.com/ArticleWrite.nhn?clubid=31788328&menuid=14" as string,
  /** 네이버 카페 카드 판매 게시판 clubid/menuid (검색 링크 조립용) */
  naverCafeClubId: "31788328" as string,
  naverCafeTradeMenuId: "14" as string,
  /** 네이버 카페 부스터 박스 추첨 이벤트 글 — "이벤트응모" 태그 글은 여기로 안내. */
  naverCafeEvent: "https://cafe.naver.com/f-e/cafes/31788328/articles/9" as string,
  /**
   * 커뮤니티 카테고리 → 카페 게시판 매핑(교차 게시 버튼용).
   * 전용 게시판이 아직 없는 카테고리는 리프트바운드 게시판(menus/7)으로 통일.
   */
  naverCafeBoardByCategory: {
    report: "https://cafe.naver.com/f-e/cafes/31788328/menus/7?viewType=L",
    riftbound: "https://cafe.naver.com/f-e/cafes/31788328/menus/7?viewType=L",
    "deck-guide": "https://cafe.naver.com/f-e/cafes/31788328/menus/7?viewType=L",
    tournament: "https://cafe.naver.com/f-e/cafes/31788328/menus/7?viewType=L",
    recruit: "https://cafe.naver.com/f-e/cafes/31788328/menus/7?viewType=L",
  } as Record<string, string>,
  /** 리프트바운드 공식 채널 (Riot Games) */
  officialYoutube: "https://www.youtube.com/@riftbound" as string,
  officialSite: "https://riftbound.leagueoflegends.com/" as string,
  officialHowToPlay: "https://www.youtube.com/watch?v=2koNsAKsipc" as string,
  officialTwitter: "https://x.com/playriftbound" as string,
} as const;

/**
 * 홈에 노출할 리프트바운드 공식 새소식 요약 (수동 큐레이션, playriftbound.com 기준).
 * 새 소식은 여기 맨 위에 추가. date 는 "YYYY-MM-DD".
 */
export const RIFTBOUND_NEWS = [
  {
    tag: "대회",
    tagEn: "Event",
    title: "국내 매장 대회 정식 신청 시작",
    titleEn: "Store event registration opens in Korea",
    summary:
      "PlayRiftbound.com에서 스토어 예선·넥서스 나이트 신청이 열렸습니다. 스토어 예선은 코리아 메이저 진출자를 가리는 매장별 예선(상위 2명 진출), 넥서스 나이트는 매주 열리는 캐주얼 매장 대회입니다.",
    summaryEn:
      "Store Qualifier and Nexus Night registration is open on PlayRiftbound.com. Store Qualifiers send the top 2 players to the Korea Major; Nexus Night is a weekly casual store event.",
    date: "2026-09-15",
    url: "https://playriftbound.com/ko-KR/events/",
  },
  {
    tag: "공지",
    tagEn: "Notice",
    title: "새 단장한 PlayRiftbound.com 공개",
    titleEn: "The redesigned PlayRiftbound.com is live",
    summary: "대회 찾기·참가 신청을 위한 새 플랫폼이 9월 14일 정식 오픈합니다.",
    summaryEn: "A new platform for finding events and registering opened on September 14.",
    date: "2026-09-04",
    url: "https://playriftbound.com/ko-KR/news/announcements/introducing-the-new-playriftboundcom",
  },
  {
    tag: "공지",
    tagEn: "Notice",
    title: "벤데타 2.0 추첨 안내 (FAQ)",
    titleEn: "Vendetta 2.0 drawing FAQ",
    summary: "벤데타 제품 2차 추첨 방식에 대한 공식 안내입니다.",
    summaryEn: "Official guidance on the second Vendetta product drawing.",
    date: "2026-09-04",
    url: "https://playriftbound.com/ko-KR/news/announcements/product-drawing-faq/",
  },
  {
    tag: "대회",
    tagEn: "Event",
    title: "싱가포르 대회 top 8 덱 정리",
    titleEn: "Singapore event: the top 8 decks",
    summary: "케넨 위주였던 top 8을 아칼리 덱이 뚫고 우승했습니다.",
    summaryEn: "An Akali deck broke through a Kennen-heavy top 8 to take the title.",
    date: "2026-09-09",
    url: "https://playriftbound.com/en-us/news/organizedplay/singapores-top-decks",
  },
  {
    tag: "이벤트",
    tagEn: "Promo",
    title: "시크릿 가든 번들 오프라인 이벤트",
    titleEn: "Secret Garden Bundle store events",
    summary: "연말까지 시크릿 가든 번들을 만나볼 수 있는 매장·행사 안내.",
    summaryEn: "Stores and events where you can find the Secret Garden Bundle through the end of the year.",
    date: "2026-09-11",
    url: "https://playriftbound.com/en-us/news/announcements/secret-garden-bundle-events/",
  },
  {
    tag: "대회",
    tagEn: "Event",
    title: "LA, 올해 마지막 지역 예선",
    titleEn: "Los Angeles hosts the last Regional Qualifier",
    summary: "2026 시즌 마지막 지역 예선(Regional Qualifier)이 로스앤젤레스에서 열립니다.",
    summaryEn: "The final Regional Qualifier of the 2026 season takes place in Los Angeles.",
    date: "2026-09-11",
    url: "https://playriftbound.com/en-us/news/organizedplay/all-eyes-on-los-angeles",
  },
] as const;

/**
 * Google AdSense. 두 값이 모두 있어야 광고가 렌더된다 (없으면 아무것도 안 나옴).
 *   NEXT_PUBLIC_ADSENSE_CLIENT      = "ca-pub-0000000000000000"
 *   NEXT_PUBLIC_ADSENSE_FOOTER_SLOT = "0000000000"  (푸터 광고 단위 슬롯 ID)
 */
export const ADSENSE = {
  // 퍼블리셔 ID·슬롯 ID 는 공개 값이라 기본값으로 박아둔다. (env 로 덮어쓰기 가능)
  client: process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "ca-pub-5310171214105326",
  footerSlot: process.env.NEXT_PUBLIC_ADSENSE_FOOTER_SLOT ?? "2066782718",
  /**
   * 광고를 실제로 띄울 호스트 화이트리스트. 프리뷰(*.vercel.app)·localhost 에선
   * 로더 스크립트도, 광고 칸도 렌더하지 않는다 (AdSense 정책 + 콘솔 오류 방지).
   * 쉼표로 구분. 미설정 시 riba.gg 만 허용.
   */
  hosts: (process.env.NEXT_PUBLIC_ADSENSE_HOSTS ?? "riba.gg,www.riba.gg")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean),
} as const;

/**
 * Google Analytics 4 (gtag.js). 측정 ID는 비밀값이 아니라(모든 페이지 소스에 그대로
 * 노출) 기본값으로 박아둔다. env 로 덮어쓰기 가능.
 *   NEXT_PUBLIC_GA_ID = "G-XXXXXXXXXX"
 */
export const GA = {
  id: process.env.NEXT_PUBLIC_GA_ID ?? "G-YRZTJHB12X",
  /**
   * 실측정을 내보낼 호스트 화이트리스트 — AdSense 와 동일 취지.
   * 로컬 개발·Vercel 프리뷰 트래픽이 실 분석 데이터에 섞이는 걸 막는다.
   * 쉼표로 구분. 미설정 시 riba.gg 만 허용.
   */
  hosts: (process.env.NEXT_PUBLIC_GA_HOSTS ?? "riba.gg,www.riba.gg")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean),
} as const;

/** Kakao Map JavaScript 키. 없으면 지도 대신 목록만. (콘솔에서 웹 도메인 등록 필수) */
export const KAKAO_MAP_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY ?? "";

/** 상단바 1행 — 카드·덱·거래·커뮤니티 (플레이/참여 도구). */
export const NAV_PRIMARY: readonly {
  href: string;
  label: string;
  external?: boolean;
  children?: readonly { href: string; label: string }[];
}[] = [
  {
    href: "/cards",
    label: "카드 정보",
    children: [
      { href: "/cards", label: "카드 검색" },
      { href: "/cards/proxy", label: "프록시 출력" },
      { href: "report:", label: "오역 신고" },
    ],
  },
  { href: "/collection", label: "내 컬렉션" },
  {
    href: "/sim/deck",
    label: "덱 시뮬레이터",
    children: [
      { href: "/sim/deck", label: "덱 빌더" },
      { href: "/decks", label: "메타 덱" },
    ],
  },
  { href: "/tiers", label: "덱 티어리스트" },
  { href: "/trading", label: "트레이딩" },
  { href: "/community", label: "커뮤니티" },
  {
    href: "/sim/origins",
    label: "언박싱 시뮬레이터",
    external: true,
    children: [
      { href: "/sim/origins", label: "오리진 언박싱" },
      { href: "/sim/spiritforged", label: "스피릿포지드 언박싱" },
      { href: "/sim/promo", label: "넥서스 나이트 프로모" },
    ],
  },
];

/** 상단바 2행 — 소식·룰·용어·지역 (레퍼런스/오프라인). */
export const NAV_SECONDARY = [
  { href: "/reports", label: "소식" },
  { href: "/rules", label: "초보자 가이드" },
  { href: "/glossary", label: "용어" },
  { href: "/shops", label: "주변 매장" },
  { href: "/tournaments", label: "다가오는 대회" },
] as const;

/** 하위호환 — 푸터 등에서 참조. */
export const NAV_ITEMS = [...NAV_PRIMARY, ...NAV_SECONDARY] as const;

/** 대한민국 시/도 (카드샵 지역 필터). */
export const KR_SIDO_EN: Record<string, string> = {
  서울: "Seoul",
  부산: "Busan",
  대구: "Daegu",
  인천: "Incheon",
  광주: "Gwangju",
  대전: "Daejeon",
  울산: "Ulsan",
  세종: "Sejong",
  경기: "Gyeonggi",
  강원: "Gangwon",
  충북: "Chungbuk",
  충남: "Chungnam",
  전북: "Jeonbuk",
  전남: "Jeonnam",
  경북: "Gyeongbuk",
  경남: "Gyeongnam",
  제주: "Jeju",
};

export const KR_SIDO = [
  "서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종",
  "경기", "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주",
] as const;
export type KrSido = (typeof KR_SIDO)[number];

export const TIERS = ["S", "A", "B", "C", "Z"] as const;
export type Tier = (typeof TIERS)[number];

export const TIER_STYLES: Record<
  Tier,
  { label: string; badge: string; headerBg: string; dot: string }
> = {
  S: { label: "S", badge: "tier-badge tier-badge-s", headerBg: "bg-rose-50 text-rose-600", dot: "bg-rose-500" },
  A: { label: "A", badge: "tier-badge tier-badge-a", headerBg: "bg-orange-50 text-orange-600", dot: "bg-orange-500" },
  B: { label: "B", badge: "tier-badge tier-badge-b", headerBg: "bg-emerald-50 text-emerald-600", dot: "bg-emerald-500" },
  C: { label: "C", badge: "tier-badge tier-badge-c", headerBg: "bg-sky-50 text-sky-600", dot: "bg-sky-500" },
  Z: {
    label: "Z",
    badge: "tier-badge bg-surface-container text-on-surface-variant",
    headerBg: "bg-slate-100 text-slate-500",
    dot: "bg-slate-400",
  },
};

// 2026-09-23 게시판 개편: 유저 글쓰기를 없애고 정보 전달용 3개 게시판만 남긴다
// (새 글쓰기는 네이버 카페 자유게시판으로 안내). 덱 공략·구인구직은 탭에서 뺐지만
// 기존 글은 지우지 않았다 — /community/post/[id] 로 직접 들어가면 그대로 보인다.
export const COMMUNITY_CATEGORIES = [
  { slug: "report", label: "리프트 리포트", desc: "메타 분석 · 뉴스 · 번역" },
  { slug: "riftbound", label: "리프트바운드 게시판", desc: "자유 주제 · 잡담 · 질문" },
  { slug: "tournament", label: "매장 정보", desc: "매장 위치 · 매장 대회 · 이벤트 · 후기" },
] as const;

export type CommunityCategorySlug = (typeof COMMUNITY_CATEGORIES)[number]["slug"];

/** 인기글 탭 기준: 최근 N일 내 추천 M개 이상 */
export const POPULAR_POST = { days: 30, minLikes: 3 } as const;

export const POSTS_PER_PAGE = 30;

// ── 시세 (JustTCG) ──────────────────────────────────────
export const PRICE = {
  /** JustTCG 게임 식별자 (2026-09 확인). */
  justtcgGame: "riftbound-league-of-legends-trading-card-game",
  /**
   * 동기화 대상 세트 (JustTCG set id). 무료 플랜은 페이지당 20장 제한이라
   * 전체(11세트·1500장+)를 자주 돌리면 월 1,000콜을 넘긴다 → 주요 컨스트럭티드 세트만.
   * 프로모/실드 제외. 신규 세트 나오면 여기 추가.
   */
  sets: [
    // 시세 동기화는 한국 발매 세트(OGN·OGS·SFD)만 — 국내에 풀린 적 없는 3~5탄은 가격이 없다.
    // (카드 DB 스코프는 5탄까지다. 무료 플랜 월 1,000콜 제한 때문에도 세트를 더 늘리지 않는다.)
    "origins-riftbound-league-of-legends-trading-card-game",
    "origins-proving-grounds-riftbound-league-of-legends-trading-card-game",
    "spiritforged-riftbound-league-of-legends-trading-card-game",
  ],
  /**
   * 주요 세트(OGN·OGS·SFD) 외에 개별로 편입할 카드.
   * (OP 프로모(OPP) 야스오·징크스는 JustTCG 이미지·시세가 부정확해서 뺌 —
   *  야스오·징크스는 OGN 스탠다드판이 이미 시세표에 있음.)
   * `set` = JustTCG set id, `q` = 검색어, `names` = 편입할 카드명(정확히 일치). 항목당 1콜.
   */
  extraCards: [] as { set: string; q: string; names: string[] }[],
  /** 무료 플랜 페이지 크기 제한. */
  pageLimit: 20,
  /** 우리 DB 스냅샷 보관 기간(일). */
  historyDays: 90,
  /** 갱신 주기 참고값(시간) — 실제 스케줄은 .github/workflows/sync-prices.yml.
   *  OGN+OGS+SFD 약 1,500장 / 20 ≈ 78콜/회. 무료 1,000콜/월 → 3일마다 (약 10회/월, 780콜). */
  refreshHours: 72,
  /** "N시간 전 기준" 경고 임계값 — 3일 주기 + 하루 여유. */
  staleHours: 84,
} as const;

export const CARD_CONDITIONS = [
  { slug: "NM", label: "니어민트" },
  { slug: "LP", label: "라이트플레이" },
  { slug: "MP", label: "모더레이트플레이" },
  { slug: "HP", label: "헤비플레이" },
  { slug: "DM", label: "손상" },
] as const;

export const PRINT_LANGUAGES = [
  { slug: "en", label: "영어" },
  { slug: "ja", label: "일본어" },
  { slug: "zh", label: "중국어" },
  { slug: "ko", label: "한국어" },
] as const;

export const TOURNAMENT_STATUS = [
  { slug: "upcoming", label: "진행 예정" },
  { slug: "ongoing", label: "진행 중" },
  { slug: "finished", label: "종료" },
] as const;

// 리프트바운드 6개 영역 (Core Rules 134 기준)
export const CARD_DOMAINS = [
  { slug: "fury", label: "분노", en: "Fury", short: "R", color: "#e4483d" },
  { slug: "calm", label: "평정", en: "Calm", short: "G", color: "#3fa34d" },
  { slug: "mind", label: "정신", en: "Mind", short: "B", color: "#3b82f6" },
  { slug: "body", label: "신체", en: "Body", short: "O", color: "#e8863d" },
  { slug: "chaos", label: "혼돈", en: "Chaos", short: "P", color: "#a855f7" },
  { slug: "order", label: "질서", en: "Order", short: "Y", color: "#eab308" },
] as const;

export const CARD_TYPES = [
  { slug: "champion", label: "챔피언", en: "Champion" },
  { slug: "unit", label: "유닛", en: "Unit" },
  { slug: "spell", label: "주문", en: "Spell" },
  { slug: "gear", label: "도구", en: "Gear" },
  { slug: "rune", label: "룬", en: "Rune" },
  { slug: "battlefield", label: "전장", en: "Battlefield" },
  { slug: "legend", label: "레전드", en: "Legend" },
] as const;

/**
 * 지원 확장팩(세트) — playriftbound.com 공식 갤러리 set id 기준.
 *
 * 리프트바운드 **1탄부터 5탄까지** 전부를 취급한다:
 *   OGN(오리진) + OGS(증명의 전장) = 1탄, SFD(스피릿포지드) = 2탄,
 *   UNL(언리쉬드) = 3탄, VEN(벤데타) = 4탄, RAD(레디언스) = 5탄.
 * 이 목록이 카드 DB 에 실제로 담기는 세트를 결정한다 — cardService 가 여기 없는
 * 세트의 카드를 걸러낸다. 새 세트가 나오면 여기 추가 + `npm run sync:cards` 재실행.
 *
 * 3~5탄(UNL·VEN·RAD)은 아직 공식 한글이 없어서 영문 이름·효과 그대로 싣는다
 * (cardService 가 한글 이름이 없는 카드는 영문을 대표 이름으로 쓴다).
 *
 * ⚠️ 순서를 바꾸지 말 것 — 짧은 덱 코드의 세트 글자(A=OGN, B=OGS, C=SFD, D=UNL, E=VEN, F=RAD)가
 * 이 배열 순서로 정해진다(lib/deck/deck-code.ts).
 *
 * 미지원: LGC(Legacy · 아직 갤러리에 카드 없음) · OPP/PR/JDG 프로모
 */
export const CARD_SETS = [
  // label 은 playriftbound 공식 한글 세트명(ko-kr 갤러리): "오리진 - 주 세트" / "오리진 - 증명의 전장".
  { code: "OGN", label: "오리진", name: "Origins" },
  { code: "OGS", label: "증명의 전장", name: "Origins: Proving Grounds" },
  { code: "SFD", label: "스피릿포지드", name: "Spiritforged" },
  // 3~5탄 — 국내 미발매(공식 한글 없음), 영문 원문으로 수록.
  { code: "UNL", label: "언리쉬드", name: "Unleashed" },
  { code: "VEN", label: "벤데타", name: "Vendetta" },
  { code: "RAD", label: "레디언스", name: "Radiance" },
] as const;

/**
 * 한국 스탠다드 매장 대회에서 쓰는 세트 — 한국어판이 발매된 세트만.
 * 카드 DB 는 5탄까지 넓어졌지만, 국내 종이 대회는 아직 이 세 세트뿐이다.
 */
export const KO_STANDARD_SET_CODES = ["OGN", "OGS", "SFD"] as const;

/**
 * 리프트바운드 덱 구성 규칙.
 *  - 전설 1 · 선발 챔피언 1 · 주 덱 39장(카드 이름당 최대 3장) · 룬 덱 12 · 전장 3
 *  - 사이드덱은 0~10장 자유 (정확한 장수 제한 없음, 이름당 3장 제한은 주 덱과 합산).
 *  - 오프닝 핸드 4장, 멀리건 1회(최대 2장 덱 아래로).
 */
export const DECK_RULES = {
  mainMin: 39,
  mainMax: 39,
  sideCount: 10,
  maxCopies: 3,
  runeCount: 12,
  battlefieldCount: 3,
  legendCount: 1,
  openingHand: 4,
  mulliganMax: 2,
} as const;

/**
 * 게임상 희귀도 (필터용). 원형(기본) 인쇄판 기준.
 * 오버넘버드 · 프로모 · 쇼케이스는 별도 필터가 아니라 "변형 인쇄판(printing)"으로 취급 —
 * 기본 카드를 눌러 모달에서 비교한다. (CardPrinting.treatment)
 */
export const CARD_RARITIES = [
  { slug: "common", label: "일반", en: "Common" },
  { slug: "uncommon", label: "특별", en: "Uncommon" },
  { slug: "rare", label: "희귀", en: "Rare" },
  { slug: "epic", label: "서사", en: "Epic" },
] as const;

/** 변형 인쇄판 영문 표기 (/en 카드 모달). */
export const CARD_TREATMENTS_EN = {
  base: "Base",
  alt_art: "Alternate art",
  showcase: "Showcase",
  signature: "Signature",
  overnumbered: "Overnumbered",
  promo: "Promo",
} as const;

/** 변형 인쇄판 표기 (모달 비교용 라벨). */
export const CARD_TREATMENTS = {
  base: "기본",
  alt_art: "얼터네이트 아트",
  showcase: "쇼케이스",
  signature: "시그니처",
  overnumbered: "오버넘버드",
  promo: "프로모",
} as const;
export type CardTreatment = keyof typeof CARD_TREATMENTS;

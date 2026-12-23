export type NavItem = {
  href: string;
  label: string;
  labelEn: string;
  desc?: string;
  descEn?: string;
  /** 드롭다운에서 이 항목 앞에 구분선을 넣는다(같은 메뉴 안의 다른 성격 묶음). */
  divider?: boolean;
};
export type NavGroup = { label: string; labelEn: string; items: readonly NavItem[] };

/**
 * `public/sim/*.html` 정적 페이지가 next.config 리라이트로 서빙되는 주소.
 * 앱 라우터 페이지가 아니라서 <Link> 대신 새 탭(<a>)으로 연다.
 * (/sim/deck, /sim/cut-calculator 는 앱 라우터 페이지라 여기에 없다.)
 */
export const STATIC_SIM_PAGES: readonly string[] = [
  "/sim/origins",
  "/sim/spiritforged",
  "/sim/promo",
];

/**
 * 상단바 1열 — 드롭다운 없이 바로 보이는 핵심 메뉴.
 * 순서는 GA4 실제 조회수 순위(카드 DB → 티어리스트 → 덱 시뮬레이터 → 메타 덱 →
 * 2탄 언박싱 → 시세 → 리포트)를 그대로 따른다. 자주 쓰는 것이 왼쪽에 온다.
 */
export const PRIMARY_NAV: readonly NavItem[] = [
  { href: "/cards", label: "카드 DB", labelEn: "Card DB", desc: "카드 검색 · 필터", descEn: "Search & filters" },
  { href: "/tiers", label: "티어리스트", labelEn: "Tier list", desc: "레전드별 티어", descEn: "Tiers by legend" },
  { href: "/sim/deck", label: "덱 시뮬레이터", labelEn: "Deck builder", desc: "덱 구성 · 샘플 핸드", descEn: "Build & sample hand" },
  { href: "/decks", label: "메타 덱", labelEn: "Meta decks", desc: "대회 덱리스트", descEn: "Tournament decklists" },
  { href: "/sim/spiritforged", label: "2탄 언박싱", labelEn: "Set 2 unboxing", desc: "팩 · 박스 까기", descEn: "Open set 2 packs" },
  { href: "/trading", label: "시세", labelEn: "Prices", desc: "카드 시세 · 추이", descEn: "Prices & trends" },
  { href: "/reports", label: "리포트", labelEn: "Reports", desc: "메타 분석 · 대회 후기", descEn: "Meta analysis & recaps" },
];

/**
 * `더보기` 하나로 모은 보조 메뉴. 예전의 4개 드롭다운(가이드·카드덱·도구·매장대회)을
 * 여기로 통합했다. 핵심 기능은 1열에 다 나와 있고, 여기에는 가끔 쓰는 것만 남긴다.
 */
export const MORE_NAV: readonly NavGroup[] = [
  {
    label: "가이드",
    labelEn: "Guides",
    items: [
      { href: "/rules", label: "초보자 가이드", labelEn: "Beginner guide", desc: "규칙 · 진행", descEn: "Rules & flow" },
      { href: "/glossary", label: "용어사전", labelEn: "Glossary", desc: "공식 용어집", descEn: "Official terms" },
    ],
  },
  {
    label: "도구",
    labelEn: "Tools",
    items: [
      { href: "/sim/cut-calculator", label: "스위스 컷 계산기", labelEn: "Swiss cut calculator", desc: "컷 확률 · OMW", descEn: "Cut odds & OMW" },
      { href: "/cards/official", label: "공식 카드 원문", labelEn: "Official card index", desc: "라이엇 API · 미발매 세트", descEn: "Riot API · unreleased sets" },
      { href: "/collection", label: "내 컬렉션", labelEn: "My collection", desc: "보유 카드 관리", descEn: "Manage your cards" },
      { href: "/cards/proxy", label: "프록시 출력", labelEn: "Proxy print", desc: "덱 프록시 인쇄", descEn: "Print deck proxies" },
    ],
  },
  {
    label: "매장·대회",
    labelEn: "Events",
    items: [
      { href: "/events", label: "대회 일정", labelEn: "Event schedule", desc: "스토어 예선 · 넥서스 나이트", descEn: "Store qualifiers & Nexus Nights" },
      { href: "/shops", label: "주변 매장", labelEn: "Local stores", desc: "카드샵 찾기", descEn: "Find card shops" },
      { href: "/tournaments", label: "다가오는 대회", labelEn: "Upcoming events", desc: "매장 대회 일정", descEn: "Store event schedule" },
    ],
  },
];

/** 언어에 맞춘 1열 메뉴. */
export function primaryNav(lang: "ko" | "en"): {
  href: string;
  label: string;
  desc?: string;
}[] {
  return PRIMARY_NAV.map((i) => ({
    href: i.href,
    label: lang === "en" ? i.labelEn : i.label,
    desc: lang === "en" ? i.descEn : i.desc,
  }));
}

/** 언어에 맞춘 더보기 묶음. */
export function moreNav(lang: "ko" | "en"): {
  label: string;
  items: { href: string; label: string; desc?: string; divider?: boolean }[];
}[] {
  return MORE_NAV.map((g) => ({
    label: lang === "en" ? g.labelEn : g.label,
    items: g.items.map((i) => ({
      href: i.href,
      label: lang === "en" ? i.labelEn : i.label,
      desc: lang === "en" ? i.descEn : i.desc,
      divider: i.divider,
    })),
  }));
}

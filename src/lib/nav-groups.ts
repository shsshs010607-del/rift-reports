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
  "/sim/mbti",
];

/**
 * 상단바 — 큰 메뉴 4개. 라벨은 짧게(2~4자) 유지만 하고, 세부 페이지는
 * 드롭다운에 그대로 남긴다. href 가 ".html" 이거나 STATIC_SIM_PAGES 면 새 탭.
 */
export const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: "가이드",
    labelEn: "Guides",
    items: [
      { href: "/reports", label: "리포트", labelEn: "Reports", desc: "메타 분석 · 대회 후기", descEn: "Meta analysis & event recaps" },
      { href: "/rules", label: "초보자 가이드", labelEn: "Beginner guide", desc: "규칙 · 진행", descEn: "Rules & flow" },
      { href: "/glossary", label: "용어", labelEn: "Glossary", desc: "공식 용어집", descEn: "Official terms" },
    ],
  },
  {
    label: "카드·덱",
    labelEn: "Cards & decks",
    items: [
      { href: "/cards", label: "카드 검색", labelEn: "Card search", desc: "카드 DB · 필터", descEn: "Card DB & filters" },
      { href: "/decks", label: "메타 덱", labelEn: "Meta decks", desc: "대회 덱리스트", descEn: "Tournament decklists" },
      { href: "/tiers", label: "덱 티어리스트", labelEn: "Tier list", desc: "레전드별 티어", descEn: "Tiers by legend" },
      { href: "/sim/deck", label: "덱 빌더", labelEn: "Deck builder", desc: "덱 구성 · 샘플 핸드", descEn: "Build & sample hand" },
      { href: "/collection", label: "내 컬렉션", labelEn: "My collection", desc: "보유 카드 관리", descEn: "Manage your cards", divider: true },
      { href: "/trading", label: "트레이딩", labelEn: "Trading", desc: "시세 · 가격 추이", descEn: "Prices & trends" },
    ],
  },
  {
    label: "도구",
    labelEn: "Tools",
    items: [
      { href: "/sim/cut-calculator", label: "스위스 컷 계산기", labelEn: "Swiss cut calculator", desc: "컷 확률 · OMW", descEn: "Cut odds & OMW" },
      { href: "/cards/proxy", label: "프록시 출력", labelEn: "Proxy print", desc: "덱 프록시 인쇄", descEn: "Print deck proxies" },
      { href: "/sim/origins", label: "오리진 언박싱", labelEn: "Origins unboxing", desc: "1탄 팩·박스 까기", descEn: "Open set 1 packs" },
      { href: "/sim/spiritforged", label: "스피릿포지드 언박싱", labelEn: "Spiritforged unboxing", desc: "2탄 팩·박스 까기", descEn: "Open set 2 packs" },
      { href: "/sim/promo", label: "넥서스 나이트 프로모", labelEn: "Nexus Night promo", desc: "프로모 팩 까기", descEn: "Open promo packs" },
      { href: "/tiers?quiz=1", label: "MBTI 덱 찾기", labelEn: "MBTI deck finder", desc: "나에게 맞는 덱", descEn: "Find your deck" },
    ],
  },
  {
    label: "매장·대회",
    labelEn: "Events",
    items: [
      { href: "/shops", label: "주변 매장", labelEn: "Local stores", desc: "카드샵 찾기", descEn: "Find card shops" },
      { href: "/tournaments", label: "다가오는 대회", labelEn: "Upcoming events", desc: "매장 대회 일정", descEn: "Store event schedule" },
    ],
  },
];

/** 언어에 맞는 메뉴 묶음. */
export function navGroups(lang: "ko" | "en"): {
  label: string;
  items: { href: string; label: string; desc?: string; divider?: boolean }[];
}[] {
  return NAV_GROUPS.map((g) => ({
    label: lang === "en" ? g.labelEn : g.label,
    items: g.items.map((i) => ({
      href: i.href,
      label: lang === "en" ? i.labelEn : i.label,
      desc: lang === "en" ? i.descEn : i.desc,
      divider: i.divider,
    })),
  }));
}

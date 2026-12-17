import { localePath, pick, type Lang } from "@/lib/i18n";

/**
 * 리포트 안쪽 동선.
 *
 * 티어리스트·카드 정보·덱 시뮬레이터·홈은 방문자가 가장 많이 들어오는 입구인데,
 * 여기서 `/reports` 글로 나가는 링크가 없어서 글이 읽히지 않았다(2026-12-17 감사).
 * 그래서 화면마다 "이 카드/이 덱이면 이 글" 정도로만 짧게 이어 준다.
 *
 * - slug 는 **실제 발행된 글**과 1:1로 맞춘다. 없는 slug 를 넣으면 링크가 404가 된다.
 *   새 글을 발행하면 여기 한 줄만 추가하면 된다.
 * - 링크에 보이는 이름은 글 제목 전체가 아니라 한눈에 들어오는 짧은 말로 둔다.
 */
export type RelatedReport = {
  slug: string;
  ko: string;
  en: string;
};

export const REPORT_LINK = {
  /** 2탄 룬 12장 배분 */
  runeSplits: { slug: "spiritforged-rune-splits", ko: "룬 12장 배분", en: "Rune splits" },
  /** 2탄 전장 3칸 고르기 */
  battlefieldPicks: {
    slug: "spiritforged-battlefield-picks",
    ko: "전장 3칸 고르기",
    en: "Battlefield picks",
  },
  /** 2탄 전설 12종 */
  newLegends: {
    slug: "spiritforged-day-one-legends",
    ko: "2탄 전설 12종",
    en: "The 12 new legends",
  },
  /** 카이사 상대 사이드 */
  kaisaSide: {
    slug: "spiritforged-weekone-side",
    ko: "카이사 잡는 사이드",
    en: "Beating Kai'Sa",
  },
  /** 2탄 사이드 8칸 */
  sideboardEight: {
    slug: "atlanta-rq-sideboard",
    ko: "사이드 8칸 짜기",
    en: "Filling the sideboard",
  },
  /** 2탄 낱장 시세 */
  prices: {
    slug: "legacy-price-shift-spiritforged",
    ko: "2탄 낱장값",
    en: "Spiritforged prices",
  },
  /** 박스 vs 낱장 */
  buying: {
    slug: "spiritforged-day-one-buying",
    ko: "박스 vs 낱장",
    en: "Box or singles",
  },
  /** 2탄 커먼·언커먼 */
  lowRarity: {
    slug: "spiritforged-low-rarity-keepers",
    ko: "2탄 커먼·언커먼",
    en: "Low-rarity keepers",
  },
  /** 오리진 덱에 2탄 얹기 */
  originsSwaps: {
    slug: "spiritforged-origins-swaps",
    ko: "오리진 덱에 2탄 얹기",
    en: "Adding Spiritforged to Origins decks",
  },
  /** 한국 2탄 7장 금지 */
  banList: {
    slug: "spiritforged-kr-preview",
    ko: "2탄 7장 금지",
    en: "Seven cards banned",
  },
  /** 점수가 나오는 순간 */
  timing: {
    slug: "battlefield-timing",
    ko: "점수 나오는 순간",
    en: "When points happen",
  },
  /** 덱 빌딩 순서 */
  buildOrder: {
    slug: "deck-building-basics",
    ko: "덱 빌딩 순서",
    en: "Deck building order",
  },
  /** 오리진 메타 */
  originsMeta: {
    slug: "origins-meta-report",
    ko: "오리진 메타 읽기",
    en: "Reading the Origins meta",
  },
  /** 코리아 메이저 결산 */
  majorRecap: {
    slug: "origins-korea-major-recap",
    ko: "코리아 메이저 결산",
    en: "Korea Major recap",
  },
  /** 매장 대회 준비 */
  storeChecklist: {
    slug: "store-tournament-checklist",
    ko: "매장 대회 준비",
    en: "Store event checklist",
  },
} satisfies Record<string, RelatedReport>;

/** 내부 링크 주소 — /en 에서는 /en/reports/... 로 나간다. */
export function reportHref(report: RelatedReport, lang: Lang): string {
  return localePath(lang, `/reports/${report.slug}`);
}

/** 링크에 보이는 이름. */
export function reportLabel(report: RelatedReport, lang: Lang): string {
  return pick(lang, report.ko, report.en);
}

/** 덱 시뮬레이터 — 덱을 짜는 사람이 바로 이어서 읽을 글. */
export const SIM_REPORTS: RelatedReport[] = [
  REPORT_LINK.runeSplits,
  REPORT_LINK.battlefieldPicks,
  REPORT_LINK.buildOrder,
  REPORT_LINK.sideboardEight,
];

/** 카드 정보 — 목록 위에 한 줄로 두는 2탄 글. */
export const CARDS_PAGE_REPORTS: RelatedReport[] = [
  REPORT_LINK.prices,
  REPORT_LINK.battlefieldPicks,
  REPORT_LINK.lowRarity,
  REPORT_LINK.newLegends,
];

/** 티어리스트 — 덱 id 로 직접 이어지는 글. 여기 없으면 세트로 고른다. */
const TIER_REPORTS: Record<string, RelatedReport> = {
  kaisa: REPORT_LINK.kaisaSide,
  draven: REPORT_LINK.battlefieldPicks,
  irelia: REPORT_LINK.battlefieldPicks,
  annie: REPORT_LINK.majorRecap,
};

/**
 * 티어 타일 하나에 붙일 글.
 * 2탄(SFD) 레전드는 새 전설 정리로, 오리진·스타터 레전드는 오리진 덱에 2탄을 얹는 글로 보낸다.
 */
export function tierReportLink(deckId: string, setCode?: string): RelatedReport {
  return TIER_REPORTS[deckId] ?? (setCode === "SFD" ? REPORT_LINK.newLegends : REPORT_LINK.originsSwaps);
}

/**
 * 카드 하나에 붙일 글 — 타입·세트·희귀도만 본다.
 * 모달이 좁아서 두 개까지만 둔다(읽을 거리를 늘어놓으면 카드 정보가 밀린다).
 */
export function cardReportLinks(card: {
  setCode?: string;
  type?: string;
  rarity?: string;
  banned?: boolean;
}): RelatedReport[] {
  const spiritforged = card.setCode === "SFD";
  const out: RelatedReport[] = [];

  if (card.banned) out.push(REPORT_LINK.banList);
  if (card.type === "rune") out.push(REPORT_LINK.runeSplits);
  else if (card.type === "battlefield") {
    out.push(spiritforged ? REPORT_LINK.battlefieldPicks : REPORT_LINK.timing);
  } else if (card.type === "legend") {
    out.push(spiritforged ? REPORT_LINK.newLegends : REPORT_LINK.originsSwaps);
  } else if (spiritforged && (card.rarity === "common" || card.rarity === "uncommon")) {
    out.push(REPORT_LINK.lowRarity);
  } else {
    out.push(spiritforged ? REPORT_LINK.prices : REPORT_LINK.originsMeta);
  }

  // 밴 카드가 이미 앞에 섰으면 뒤는 하나만 더.
  return out.slice(0, card.banned ? 2 : 1);
}

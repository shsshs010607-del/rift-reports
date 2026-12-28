/**
 * 공식 콘텐츠 API 에 실리는 세트의 표시 정보.
 *
 * 카드 DB(constants.CARD_SETS)는 1~5탄 전체(OGN·OGS·SFD·UNL·VEN·RAD)를 담는다.
 * 3~5탄(UNL·VEN·RAD)은 아직 국내 미발매라 카드 DB 에도 영문으로만 실린다.
 * 여기서는 그 밖의 프로모 세트까지 포함해 "이 세트가 지금 어떤 상태인지"만 한국어로 표시한다.
 * 영문판 출시일은 라이엇 공식 발표(Products and Sets into 2027, 2026-08-03)와
 * 리프트바운드 위키 기준이고, 한국판 출시일은 실제 발매된 세트만 적는다(모르면 null = 미발매).
 */
export interface OfficialSetInfo {
  code: string;
  /** 한국어 세트명. 공식 한글명이 없는 세트는 사이트에서 쓰는 표기(음차)를 쓴다. */
  label: string;
  /** 영문 세트명. API 의 longName 과 같다. */
  labelEn: string;
  /** 영문판 출시일 (YYYY-MM-DD). */
  enRelease: string;
  /** 한국어판 출시일 — null 이면 아직 국내 발매 전. */
  krRelease: string | null;
}

export const OFFICIAL_SET_INFO: readonly OfficialSetInfo[] = [
  { code: "OGN", label: "오리진", labelEn: "Origins", enRelease: "2025-10-31", krRelease: "2026-09-18" },
  { code: "OGS", label: "증명의 전장", labelEn: "Proving Grounds", enRelease: "2025-10-31", krRelease: "2026-09-18" },
  { code: "SFD", label: "스피릿포지드", labelEn: "Spiritforged", enRelease: "2026-02-13", krRelease: "2026-12-11" },
  { code: "UNL", label: "언리쉬드", labelEn: "Unleashed", enRelease: "2026-05-08", krRelease: null },
  { code: "VEN", label: "벤데타", labelEn: "Vendetta", enRelease: "2026-07-31", krRelease: null },
  { code: "RAD", label: "레디언스", labelEn: "Radiance", enRelease: "2026-10-23", krRelease: null },
] as const;

const BY_CODE = new Map(OFFICIAL_SET_INFO.map((s) => [s.code, s]));

/** 세트 코드 → 표시 정보. 목록에 없는 새 세트는 API 이름으로 폴백. */
export function officialSetInfo(code: string, fallbackName?: string, fallbackLongName?: string): OfficialSetInfo {
  const known = BY_CODE.get(code.toUpperCase());
  if (known) return known;
  return {
    code: code.toUpperCase(),
    label: fallbackLongName || fallbackName || code.toUpperCase(),
    labelEn: fallbackLongName || fallbackName || code.toUpperCase(),
    enRelease: "",
    krRelease: null,
  };
}

/** 세트 표시 순서 — 발매 순(OGN → OGS → SFD → UNL → VEN → RAD). 목록 밖 세트는 뒤에 코드순. */
export function officialSetOrder(code: string): number {
  const i = OFFICIAL_SET_INFO.findIndex((s) => s.code === code.toUpperCase());
  return i >= 0 ? i : OFFICIAL_SET_INFO.length;
}

/** 카드 종류 표시 순서·라벨 (공식 API cardTypeIds 기준). */
export const OFFICIAL_TYPE_INFO: readonly { id: string; label: string; labelEn: string }[] = [
  { id: "legend", label: "레전드", labelEn: "Legends" },
  { id: "unit", label: "유닛", labelEn: "Units" },
  { id: "spell", label: "주문", labelEn: "Spells" },
  { id: "gear", label: "도구", labelEn: "Gear" },
  { id: "rune", label: "룬", labelEn: "Runes" },
  { id: "battlefield", label: "전장", labelEn: "Battlefields" },
] as const;

export function officialTypeLabel(id: string, lang: "ko" | "en"): string {
  const hit = OFFICIAL_TYPE_INFO.find((t) => t.id === id);
  if (hit) return lang === "en" ? hit.labelEn : hit.label;
  return id;
}

/** 희귀도 표시 — 공식 API rarityId. */
export function officialRarityLabel(id: string, lang: "ko" | "en"): string {
  const table: Record<string, { ko: string; en: string }> = {
    common: { ko: "일반", en: "Common" },
    uncommon: { ko: "특별", en: "Uncommon" },
    rare: { ko: "희귀", en: "Rare" },
    epic: { ko: "서사", en: "Epic" },
    showcase: { ko: "쇼케이스", en: "Showcase" },
    ultimate: { ko: "얼티밋", en: "Ultimate" },
    promo: { ko: "프로모", en: "Promo" },
  };
  const hit = table[id];
  if (!hit) return id || (lang === "en" ? "—" : "—");
  return lang === "en" ? hit.en : hit.ko;
}

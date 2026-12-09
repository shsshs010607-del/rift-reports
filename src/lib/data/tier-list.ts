import type { Tier } from "@/lib/types/database";

/**
 * 덱 티어리스트 데이터 (레전드 기준, 휴스턴 RQ 오리진 메타 반영).
 * - `legendEn`: 카드 서비스에서 레전드를 찾는 키 (localization.en.name, "(Starter)" 포함 정확 일치)
 * - 카드를 누르면 메타 덱(`/decks`) 또는 시뮬레이터(`/sim/deck`)로 이동
 */
export interface TierDeck {
  id: string;
  tier: Tier;
  name: string;
  nameEn?: string;
  subtitle: string;
  subtitleEn?: string;
  legendEn: string;
  keyCard: string;
  /**
   * 특정 meta_decks 행에 고정 연결 (id). 같은 레전드로 타일이 여럿일 때
   * (예: 마스터 이 "오로라 마이"/"미드레인지 마이") getBestMetaDeckByLegend 의
   * "레전드당 1개" 매칭 대신 정확히 이 덱을 쓰게 한다.
   */
  metaDeckId?: string;
}

const RAW_DECKS: TierDeck[] = [
  // ── S ──────────────────────────────────────────────
  {
    id: "annie",
    tier: "S",
    name: "애니",
    subtitle: "휴스턴 RQ 우승 · Top 8 절반 차지한 템포 화력",
    nameEn: "Annie",
    subtitleEn: "Houston RQ winner · tempo burn that took half the Top 8",
    legendEn: "Annie - Dark Child (Starter)",
    keyCard: "애니",
  },
  {
    id: "yi",
    tier: "S",
    name: "오로라 마이",
    subtitle: "휴스턴 RQ 준우승 · 눈부신 여명 램프",
    nameEn: "Aurora Yi",
    subtitleEn: "Houston RQ runner-up · Dazzling Aurora ramp",
    legendEn: "Master Yi - Wuju Bladesman (Starter)",
    keyCard: "마스터 이",
    metaDeckId: "cad062f9-1160-4b1f-b73b-2f0a4ec250e5",
  },
  {
    id: "yi-mid",
    tier: "S",
    name: "미드레인지 마이",
    subtitle: "휴스턴 Top 8 · 여명 뺀 안정형 미드레인지",
    nameEn: "Midrange Yi",
    subtitleEn: "Houston Top 8 · stable midrange without Aurora",
    legendEn: "Master Yi - Wuju Bladesman (Starter)",
    keyCard: "마스터 이",
    metaDeckId: "1b49b41e-6015-4c8a-a480-366b363d2ece",
  },
  {
    id: "kaisa",
    tier: "S",
    name: "카이사",
    subtitle: "Day 2 점유율 42% · 주문 연계 후반 캐리",
    nameEn: "Kai'Sa",
    subtitleEn: "42% of Day 2 · spell-driven late-game carry",
    legendEn: "Kai'Sa - Daughter of the Void",
    keyCard: "카이사",
  },

  // ── A ──────────────────────────────────────────────
  {
    id: "mf",
    tier: "A",
    name: "미스 포츈",
    subtitle: "Day 2 진출률 급상승 · 여명 기반 미드레인지",
    nameEn: "Miss Fortune",
    subtitleEn: "Day 2 surge · Aurora-based midrange",
    legendEn: "Miss Fortune - Bounty Hunter",
    keyCard: "미스 포츈",
  },
  {
    id: "teemo",
    tier: "A",
    name: "티모",
    subtitle: "Day 2 3명 진출 · 은신·전투 트릭 운영",
    nameEn: "Teemo",
    subtitleEn: "3 Day 2 finishes · stealth and combat tricks",
    legendEn: "Teemo - Swift Scout",
    keyCard: "티모",
  },

  // ── B ──────────────────────────────────────────────
  {
    id: "viktor",
    tier: "B",
    name: "빅토르",
    subtitle: "질서·정신 토큰 램프",
    nameEn: "Viktor",
    subtitleEn: "Order/Mind token ramp",
    legendEn: "Viktor - Herald of the Arcane",
    keyCard: "빅토르",
  },
  {
    id: "yasuo",
    tier: "B",
    name: "야스오",
    subtitle: "평정·혼돈 이동 반격",
    nameEn: "Yasuo",
    subtitleEn: "Calm/Chaos movement counterplay",
    legendEn: "Yasuo - Unforgiven",
    keyCard: "야스오",
  },
  {
    id: "darius",
    tier: "B",
    name: "다리우스",
    subtitle: "갈고리·녹서스 압박",
    nameEn: "Darius",
    subtitleEn: "Hook and Noxus pressure",
    legendEn: "Darius - Hand of Noxus",
    keyCard: "다리우스",
  },
  {
    id: "leesin",
    tier: "B",
    name: "리 신",
    subtitle: "신체·평정 전투 콤보",
    nameEn: "Lee Sin",
    subtitleEn: "Body/Calm combat combos",
    legendEn: "Lee Sin - Blind Monk",
    keyCard: "리 신",
  },
  {
    id: "volibear",
    tier: "B",
    name: "볼리베어",
    subtitle: "여명 기반 대형 유닛 램프",
    nameEn: "Volibear",
    subtitleEn: "Aurora-based big-unit ramp",
    legendEn: "Volibear - Relentless Storm",
    keyCard: "볼리베어",
  },

  // ── C ──────────────────────────────────────────────
  {
    id: "ahri",
    tier: "C",
    name: "아리",
    subtitle: "평정·정신 주문 컨트롤",
    nameEn: "Ahri",
    subtitleEn: "Calm/Mind spell control",
    legendEn: "Ahri - Nine-Tailed Fox",
    keyCard: "아리",
  },
  {
    id: "sett",
    tier: "C",
    name: "세트",
    subtitle: "신체·질서 투기장 미드레인지",
    nameEn: "Sett",
    subtitleEn: "Body/Order arena midrange",
    legendEn: "Sett - The Boss",
    keyCard: "세트",
  },
  {
    id: "leona",
    tier: "C",
    name: "레오나",
    subtitle: "평정·질서 방어 컨트롤",
    nameEn: "Leona",
    subtitleEn: "Calm/Order defensive control",
    legendEn: "Leona - Radiant Dawn",
    keyCard: "레오나",
  },
  {
    id: "jinx",
    tier: "C",
    name: "징크스",
    subtitle: "분노·혼돈 버리기 어그로",
    nameEn: "Jinx",
    subtitleEn: "Fury/Chaos discard aggro",
    legendEn: "Jinx - Loose Cannon",
    keyCard: "징크스",
  },
  {
    id: "lux",
    tier: "C",
    name: "럭스",
    subtitle: "정신·질서 주문 컨트롤",
    nameEn: "Lux",
    subtitleEn: "Mind/Order spell control",
    legendEn: "Lux - Lady of Luminosity (Starter)",
    keyCard: "럭스",
  },

  // ── Z ──────────────────────────────────────────────
  {
    id: "garen",
    tier: "Z",
    name: "가렌",
    subtitle: "여명 기반 데마시아 램프",
    nameEn: "Garen",
    subtitleEn: "Aurora-based Demacia ramp",
    legendEn: "Garen - Might of Demacia (Starter)",
    keyCard: "가렌",
  },
];

export const TIER_DECKS: TierDeck[] = RAW_DECKS;

export const TIER_META: Record<Tier, { label: string; note: string; noteEn: string }> = {
  S: { label: "S", note: "최상위", noteEn: "Top" },
  A: { label: "A", note: "우수", noteEn: "Strong" },
  B: { label: "B", note: "안정", noteEn: "Solid" },
  C: { label: "C", note: "유동", noteEn: "Fluid" },
  Z: { label: "Z", note: "비주류", noteEn: "Off-meta" },
};

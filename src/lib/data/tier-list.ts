import type { Tier } from "@/lib/types/database";

/**
 * 덱 티어리스트 데이터 (레전드 기준, 2탄 스피릿포지드 한국 메타 + 애틀랜타 RQ 반영).
 * - 기준: 한국 2탄은 글로벌 최초 금지 7장만 적용되고, 뒤에 나온 글로벌 금지
 *   (`속임수 덱`·`브린히르 썬더송`·`스텔라콘치기`·`존야의 모래시계`·`눈부신 오로라`)는
 *   아직 살아 있다. 이 환경은 2탄 마지막 RQ인 애틀랜타(2026-04)와 거의 같아서,
 *   애틀랜타 성적을 1차 근거로 쓰고 한국에서만 가능한 카드가 있는 덱을 한 칸 올렸다.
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
   * 특정 meta_decks 행에 고정 연결 (id). 지금은 쓰지 않는다 — 레전드당 한 타일이라
   * getBestMetaDeckByLegend 의 "레전드당 최상위 대회 덱" 매칭이면 충분하다.
   */
  metaDeckId?: string;
}

const RAW_DECKS: TierDeck[] = [
  // ── S ──────────────────────────────────────────────
  {
    id: "kaisa",
    tier: "S",
    name: "카이사",
    nameEn: "Kai'Sa",
    subtitle: "브린히르 썬더송과 속임수 덱이 아직 살아 있는 한국에서 가장 앞선 덱 · 애틀랜타 RQ 5위",
    subtitleEn: "Brynhir and Stacked Deck are still legal here · 5th at Atlanta RQ",
    legendEn: "Kai'Sa - Daughter of the Void",
    keyCard: "카이사",
  },
  {
    id: "draven",
    tier: "S",
    name: "드레이븐",
    nameEn: "Draven",
    subtitle: "애틀랜타 준우승, Top 8에 셋 · 리스트가 미드레인지 한 갈래로 정리돼 완성도가 높다",
    subtitleEn: "Atlanta runner-up, three in the Top 8 · one polished midrange build",
    legendEn: "Draven - Glorious Executioner",
    keyCard: "드레이븐",
  },
  {
    id: "irelia",
    tier: "S",
    name: "이렐리아",
    nameEn: "Irelia",
    subtitle: "애틀랜타 3위, Top 32에 여덟 · 스텔라콘치기와 존야의 모래시계가 그대로 남아 있다",
    subtitleEn: "3rd at Atlanta, eight in the Top 32 · Stellacorn Herder and Zhonya still legal",
    legendEn: "Irelia - Blade Dancer",
    keyCard: "이렐리아",
  },
  {
    id: "annie",
    tier: "S",
    name: "애니",
    nameEn: "Annie",
    subtitle: "애틀랜타 RQ 우승 · 초반 화력으로 후반을 오기 전에 끝내는 템포",
    subtitleEn: "Atlanta RQ winner · tempo burn that closes before the late game",
    legendEn: "Annie - Dark Child (Starter)",
    keyCard: "애니",
  },

  // ── A ──────────────────────────────────────────────
  {
    id: "yi",
    tier: "A",
    name: "마스터 이",
    nameEn: "Master Yi",
    subtitle: "애틀랜타 9위, Top 16에 셋 · 스텔라콘치기 램프가 살아 있어 해외보다 한 칸 편하다",
    subtitleEn: "9th at Atlanta, three in the Top 16 · Stellacorn ramp is still legal here",
    legendEn: "Master Yi - Wuju Bladesman (Starter)",
    keyCard: "마스터 이",
  },
  {
    id: "ezreal",
    tier: "A",
    name: "이즈리얼",
    nameEn: "Ezreal",
    subtitle: "볼로냐 RQ 우승, 애틀랜타 4위 · 상대 제거 주문을 흘리며 후반을 보는 컨트롤",
    subtitleEn: "Won Bologna RQ, 4th at Atlanta · control that slips past removal",
    legendEn: "Ezreal - Prodigal Explorer",
    keyCard: "이즈리얼",
  },
  {
    id: "azir",
    tier: "A",
    name: "아지르",
    nameEn: "Azir",
    subtitle: "릴 RQ 우승, 애틀랜타 27위 · 질서로 어느 상대에게나 답을 찾는 올라운더",
    subtitleEn: "Won Lille RQ, 27th at Atlanta · an Order all-rounder with an answer for everything",
    legendEn: "Azir - Emperor of the Sands",
    keyCard: "아지르",
  },
  {
    id: "sett",
    tier: "A",
    name: "세트",
    nameEn: "Sett",
    subtitle: "애틀랜타 7위 · 신체와 질서로 버티면서 싸움을 이기는 투기장 미드레인지",
    subtitleEn: "7th at Atlanta · Body/Order arena midrange that grinds out wins",
    legendEn: "Sett - The Boss",
    keyCard: "세트",
  },

  // ── B ──────────────────────────────────────────────
  {
    id: "lucian",
    tier: "B",
    name: "루시안",
    nameEn: "Lucian",
    subtitle: "애틀랜타 33위 · 화력과 신체로 초반 주도권을 먼저 잡는 템포",
    subtitleEn: "33rd at Atlanta · Fury/Body tempo that takes the early lead",
    legendEn: "Lucian - Purifier",
    keyCard: "루시안",
  },
  {
    id: "sivir",
    tier: "B",
    name: "시비르",
    nameEn: "Sivir",
    subtitle: "애틀랜타 59위 · 눈부신 오로라가 금지되지 않은 한국에서 토큰 물량이 더 잘 돈다",
    subtitleEn: "59th at Atlanta · Dazzling Aurora is legal here, so the token build runs cleaner",
    legendEn: "Sivir - Battle Mistress",
    keyCard: "시비르",
  },
  {
    id: "fiora",
    tier: "B",
    name: "피오라",
    nameEn: "Fiora",
    subtitle: "애틀랜타 43위 · 결투와 반격으로 상대 유닛을 하나씩 지우는 컨트롤",
    subtitleEn: "43rd at Atlanta · duels and ripostes that pick off units one by one",
    legendEn: "Fiora - Grand Duelist",
    keyCard: "피오라",
  },
  {
    id: "mf",
    tier: "B",
    name: "미스 포츈",
    nameEn: "Miss Fortune",
    subtitle: "애틀랜타 153위 · 광역 화력으로 전장을 한 번에 정리하는 미드레인지",
    subtitleEn: "153rd at Atlanta · midrange that clears the board with splash damage",
    legendEn: "Miss Fortune - Bounty Hunter",
    keyCard: "미스 포츈",
  },
  {
    id: "viktor",
    tier: "B",
    name: "빅토르",
    nameEn: "Viktor",
    subtitle: "애틀랜타 46위 · 질서와 정신으로 램프를 쌓아 후반을 크게 보는 컨트롤",
    subtitleEn: "46th at Atlanta · Order/Mind ramp that plays for a big late game",
    legendEn: "Viktor - Herald of the Arcane",
    keyCard: "빅토르",
  },
  {
    id: "ahri",
    tier: "B",
    name: "아리",
    nameEn: "Ahri",
    subtitle: "애틀랜타 31위 · 평정과 정신 주문으로 상대 계획을 계속 미루는 컨트롤",
    subtitleEn: "31st at Atlanta · Calm/Mind control that keeps delaying the opponent",
    legendEn: "Ahri - Nine-Tailed Fox",
    keyCard: "아리",
  },
  {
    id: "teemo",
    tier: "B",
    name: "티모",
    nameEn: "Teemo",
    subtitle: "애틀랜타 19위 · 은신과 함정으로 상대 계산을 흐리는 운영",
    subtitleEn: "19th at Atlanta · stealth and traps that muddy the opponent's math",
    legendEn: "Teemo - Swift Scout",
    keyCard: "티모",
  },
  {
    id: "jinx",
    tier: "B",
    name: "징크스",
    nameEn: "Jinx",
    subtitle: "애틀랜타 21위 · 손패를 버리면서 빨라지는 분노와 혼돈 어그로",
    subtitleEn: "21st at Atlanta · Fury/Chaos aggro that speeds up as it discards",
    legendEn: "Jinx - Loose Cannon",
    keyCard: "징크스",
  },
  {
    id: "darius",
    tier: "B",
    name: "다리우스",
    nameEn: "Darius",
    subtitle: "애틀랜타 30위 · 앞라인을 밀어붙여 상대 전설을 먼저 압박하는 어그로",
    subtitleEn: "30th at Atlanta · aggro that pushes the front line into their legend",
    legendEn: "Darius - Hand of Noxus",
    keyCard: "다리우스",
  },

  // ── C ──────────────────────────────────────────────
  {
    id: "volibear",
    tier: "C",
    name: "볼리베어",
    nameEn: "Volibear",
    subtitle: "애틀랜타 40위 · 큰 유닛으로 버티다 한 번에 판을 뒤집는 램프",
    subtitleEn: "40th at Atlanta · big-unit ramp that flips the game in one turn",
    legendEn: "Volibear - Relentless Storm",
    keyCard: "볼리베어",
  },
  {
    id: "leesin",
    tier: "C",
    name: "리 신",
    nameEn: "Lee Sin",
    subtitle: "애틀랜타 72위 · 전투 주문 콤보로 이득을 굴리는 템포",
    subtitleEn: "72nd at Atlanta · tempo that snowballs combat-spell combos",
    legendEn: "Lee Sin - Blind Monk",
    keyCard: "리 신",
  },
  {
    id: "reksai",
    tier: "C",
    name: "렉사이",
    nameEn: "Rek'Sai",
    subtitle: "애틀랜타 90위 · 공허 유닛을 깔고 상대 전장을 파고드는 어그로",
    subtitleEn: "90th at Atlanta · Void aggro that burrows into their battlefield",
    legendEn: "Rek'Sai - Void Burrower",
    keyCard: "렉사이",
  },
  {
    id: "rumble",
    tier: "C",
    name: "럼블",
    nameEn: "Rumble",
    subtitle: "애틀랜타 93위 · 화력과 정신 번으로 상대 전설을 태우는 덱",
    subtitleEn: "93rd at Atlanta · Fury/Mind burn aimed at the enemy legend",
    legendEn: "Rumble - Mechanized Menace",
    keyCard: "럼블",
  },
  {
    id: "jax",
    tier: "C",
    name: "잭스",
    nameEn: "Jax",
    subtitle: "애틀랜타 101위 · 무기를 키워 한 번의 싸움으로 끝내는 덱",
    subtitleEn: "101st at Atlanta · grows one weapon and ends it in a single fight",
    legendEn: "Jax - Grandmaster at Arms",
    keyCard: "잭스",
  },
  {
    id: "yasuo",
    tier: "C",
    name: "야스오",
    nameEn: "Yasuo",
    subtitle: "애틀랜타 128위 · 이동과 반격으로 상대 싸움을 되받아치는 컨트롤",
    subtitleEn: "128th at Atlanta · movement and counters that answer their attacks",
    legendEn: "Yasuo - Unforgiven",
    keyCard: "야스오",
  },

  // ── Z ──────────────────────────────────────────────
  {
    id: "ornn",
    tier: "Z",
    name: "오른",
    nameEn: "Ornn",
    subtitle: "애틀랜타 123위 · 장비로 벽을 쌓아 버티는 방어형",
    subtitleEn: "123rd at Atlanta · defensive gear that stacks into a wall",
    legendEn: "Ornn - Fire Below the Mountain",
    keyCard: "오른",
  },
  {
    id: "lux",
    tier: "Z",
    name: "럭스",
    nameEn: "Lux",
    subtitle: "애틀랜타 155위 · 정신과 질서 주문으로 정리하는 컨트롤",
    subtitleEn: "155th at Atlanta · Mind/Order spell control",
    legendEn: "Lux - Lady of Luminosity (Starter)",
    keyCard: "럭스",
  },
  {
    id: "leona",
    tier: "Z",
    name: "레오나",
    nameEn: "Leona",
    subtitle: "애틀랜타 317위 · 평정과 질서로 버티는 방어 컨트롤",
    subtitleEn: "317th at Atlanta · Calm/Order defensive control",
    legendEn: "Leona - Radiant Dawn",
    keyCard: "레오나",
  },
  {
    id: "renata",
    tier: "Z",
    name: "레나타 글라스크",
    nameEn: "Renata Glasc",
    subtitle: "애틀랜타 375위 · 상대 유닛을 빌려 쓰는 조합형 컨트롤",
    subtitleEn: "375th at Atlanta · combo control that borrows the opponent's units",
    legendEn: "Renata Glasc - Chem-Baroness",
    keyCard: "레나타 글라스크",
  },
  {
    id: "garen",
    tier: "Z",
    name: "가렌",
    nameEn: "Garen",
    subtitle: "애틀랜타 485위 · 눈부신 오로라를 앞세운 데마시아 램프",
    subtitleEn: "485th at Atlanta · Demacia ramp built on Dazzling Aurora",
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

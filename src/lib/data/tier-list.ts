import type { Tier } from "@/lib/types/database";

/**
 * 덱 티어리스트 데이터 (레전드 기준, 2탄 스피릿포지드 메타).
 * - 한 줄 설명은 `타입 · 애틀랜타 RQ 순위 · 핵심 운영` 순서다. 순위는 애틀랜타(2026-04)
 *   스탠딩이고, 운영 설명은 `/decks`에 올린 실제 덱리스트에 들어 있는 카드로 적었다.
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
    subtitle: "미드레인지 · 애틀랜타 5위 · 값싼 제거 주문으로 상대 전개를 끊는 덱",
    subtitleEn: "Midrange · 5th at Atlanta · cheap removal cuts the opponent's setup",
    legendEn: "Kai'Sa - Daughter of the Void",
    keyCard: "카이사",
  },
  {
    id: "draven",
    tier: "S",
    name: "드레이븐",
    nameEn: "Draven",
    subtitle: "템포 · 애틀랜타 2위 · 회전 도끼와 속임수 덱으로 유닛 교환을 이기는 덱",
    subtitleEn: "Tempo · 2nd at Atlanta · wins trades with Spinning Axe and Stacked Deck",
    legendEn: "Draven - Glorious Executioner",
    keyCard: "드레이븐",
  },
  {
    id: "irelia",
    tier: "S",
    name: "이렐리아",
    nameEn: "Irelia",
    subtitle: "템포 · 애틀랜타 3위 · 스텔라콘치기로 카드를 챙기며 8점을 닫는 덱",
    subtitleEn: "Tempo · 3rd at Atlanta · draws off Stellacorn moves and closes at 8",
    legendEn: "Irelia - Blade Dancer",
    keyCard: "이렐리아",
  },
  {
    id: "annie",
    tier: "S",
    name: "애니",
    nameEn: "Annie",
    subtitle: "어그로 · 애틀랜타 1위 · 2코 유닛과 쪼개기로 초반부터 8점을 미는 덱",
    subtitleEn: "Aggro · 1st at Atlanta · two-cost units and Assault push to 8 early",
    legendEn: "Annie - Dark Child (Starter)",
    keyCard: "애니",
  },

  // ── A ──────────────────────────────────────────────
  {
    id: "yi",
    tier: "A",
    name: "마스터 이",
    nameEn: "Master Yi",
    subtitle: "미드레인지 · 애틀랜타 9위 · 유물 사냥꾼에 장비를 붙여 키우는 덱",
    subtitleEn: "Midrange · 9th at Atlanta · an untargetable Ruin Runner carries the gear",
    legendEn: "Master Yi - Wuju Bladesman (Starter)",
    keyCard: "마스터 이",
  },
  {
    id: "ezreal",
    tier: "A",
    name: "이즈리얼",
    nameEn: "Ezreal",
    subtitle: "컨트롤 · 애틀랜타 4위 · 골드 토큰으로 자원을 벌며 고통의 대가로 지우는 덱",
    subtitleEn: "Control · 4th at Atlanta · gold tokens pay for Wages of Pain",
    legendEn: "Ezreal - Prodigal Explorer",
    keyCard: "이즈리얼",
  },
  {
    id: "azir",
    tier: "A",
    name: "아지르",
    nameEn: "Azir",
    subtitle: "미드레인지 · 애틀랜타 27위 · 모래 병사 토큰을 불려 전장을 넓히는 덱",
    subtitleEn: "Midrange · 27th at Atlanta · Desert's Call floods sand soldiers",
    legendEn: "Azir - Emperor of the Sands",
    keyCard: "아지르",
  },
  {
    id: "sett",
    tier: "A",
    name: "세트",
    nameEn: "Sett",
    subtitle: "미드레인지 · 애틀랜타 7위 · 투기장 술집과 대미 장식으로 유닛을 키우는 덱",
    subtitleEn: "Midrange · 7th at Atlanta · Arena Bar buffs set up the Challenge fight",
    legendEn: "Sett - The Boss",
    keyCard: "세트",
  },

  // ── B ──────────────────────────────────────────────
  {
    id: "lucian",
    tier: "B",
    name: "루시안",
    nameEn: "Lucian",
    subtitle: "템포 · 애틀랜타 33위 · 장비를 붙인 유닛을 옮겨 다니며 미는 덱",
    subtitleEn: "Tempo · 33rd at Atlanta · geared units move in with Relentless Pursuit",
    legendEn: "Lucian - Purifier",
    keyCard: "루시안",
  },
  {
    id: "sivir",
    tier: "B",
    name: "시비르",
    nameEn: "Sivir",
    subtitle: "램프 · 애틀랜타 59위 · 눈부신 오로라로 큰 유닛을 일찍 꺼내는 덱",
    subtitleEn: "Ramp · 59th at Atlanta · Dazzling Aurora cheats out big units",
    legendEn: "Sivir - Battle Mistress",
    keyCard: "시비르",
  },
  {
    id: "fiora",
    tier: "B",
    name: "피오라",
    nameEn: "Fiora",
    subtitle: "미드레인지 · 애틀랜타 43위 · 응수로 주문을 막고 도전으로 받아치는 덱",
    subtitleEn: "Midrange · 43rd at Atlanta · Riposte counters and Challenge answers",
    legendEn: "Fiora - Grand Duelist",
    keyCard: "피오라",
  },
  {
    id: "mf",
    tier: "B",
    name: "미스 포츈",
    nameEn: "Miss Fortune",
    subtitle: "램프 · 애틀랜타 153위 · 억겁의 카탈리스트로 자원을 불려 오로라까지 가는 덱",
    subtitleEn: "Ramp · 153rd at Atlanta · Catalyst of Aeons ramps into Dazzling Aurora",
    legendEn: "Miss Fortune - Bounty Hunter",
    keyCard: "미스 포츈",
  },
  {
    id: "viktor",
    tier: "B",
    name: "빅토르",
    nameEn: "Viktor",
    subtitle: "컨트롤 · 애틀랜타 46위 · 특이점과 제국의 법령으로 상대 유닛을 지우는 덱",
    subtitleEn: "Control · 46th at Atlanta · Singularity and Imperial Decree clear the board",
    legendEn: "Viktor - Herald of the Arcane",
    keyCard: "빅토르",
  },
  {
    id: "ahri",
    tier: "B",
    name: "아리",
    nameEn: "Ahri",
    subtitle: "컨트롤 · 애틀랜타 31위 · 매혹과 중심 잡기로 상대 전개를 늦추는 덱",
    subtitleEn: "Control · 31st at Atlanta · Charm and Find Your Center stall the setup",
    legendEn: "Ahri - Nine-Tailed Fox",
    keyCard: "아리",
  },
  {
    id: "teemo",
    tier: "B",
    name: "티모",
    nameEn: "Teemo",
    subtitle: "템포 · 애틀랜타 19위 · 숨겨진 카드와 정령 부름으로 토큰을 얹는 덱",
    subtitleEn: "Tempo · 19th at Atlanta · Hidden cards and Sprite Call add bodies",
    legendEn: "Teemo - Swift Scout",
    keyCard: "티모",
  },
  {
    id: "jinx",
    tier: "B",
    name: "징크스",
    nameEn: "Jinx",
    subtitle: "어그로 · 애틀랜타 21위 · 카드를 버리며 유닛을 살려 달리는 덱",
    subtitleEn: "Aggro · 21st at Atlanta · discards pay off and keep the units coming",
    legendEn: "Jinx - Loose Cannon",
    keyCard: "징크스",
  },
  {
    id: "darius",
    tier: "B",
    name: "다리우스",
    nameEn: "Darius",
    subtitle: "어그로 · 애틀랜타 30위 · 병력 소집으로 트리파르 병력을 불려 미는 덱",
    subtitleEn: "Aggro · 30th at Atlanta · Rally the Troops builds the Trifarian push",
    legendEn: "Darius - Hand of Noxus",
    keyCard: "다리우스",
  },

  // ── C ──────────────────────────────────────────────
  {
    id: "volibear",
    tier: "C",
    name: "볼리베어",
    nameEn: "Volibear",
    subtitle: "램프 · 애틀랜타 40위 · 천공 분열과 지옥불 카드레그린을 일찍 내는 덱",
    subtitleEn: "Ramp · 40th at Atlanta · Sky Splitter and Kadregrin land early",
    legendEn: "Volibear - Relentless Storm",
    keyCard: "볼리베어",
  },
  {
    id: "leesin",
    tier: "C",
    name: "리 신",
    nameEn: "Lee Sin",
    subtitle: "미드레인지 · 애틀랜타 72위 · 도전과 어림없다로 싸움을 골라 이기는 덱",
    subtitleEn: "Midrange · 72nd at Atlanta · Challenge and Not So Fast win the fights",
    legendEn: "Lee Sin - Blind Monk",
    keyCard: "리 신",
  },
  {
    id: "reksai",
    tier: "C",
    name: "렉사이",
    nameEn: "Rek'Sai",
    subtitle: "어그로 · 애틀랜타 90위 · 공허 토큰과 공허의 돌진으로 파고드는 덱",
    subtitleEn: "Aggro · 90th at Atlanta · Void Hatchlings and Void Rush dig in",
    legendEn: "Rek'Sai - Void Burrower",
    keyCard: "렉사이",
  },
  {
    id: "rumble",
    tier: "C",
    name: "럼블",
    nameEn: "Rumble",
    subtitle: "템포 · 애틀랜타 93위 · 메크를 키우고 예측기로 다음 카드를 챙기는 덱",
    subtitleEn: "Tempo · 93rd at Atlanta · Mechs grow while Forecaster sets the next turn",
    legendEn: "Rumble - Mechanized Menace",
    keyCard: "럼블",
  },
  {
    id: "jax",
    tier: "C",
    name: "잭스",
    nameEn: "Jax",
    subtitle: "미드레인지 · 애틀랜타 101위 · 뼈분쇄자와 야수화를 겹쳐 싸우는 덱",
    subtitleEn: "Midrange · 101st at Atlanta · stacked gear decides the fight",
    legendEn: "Jax - Grandmaster at Arms",
    keyCard: "잭스",
  },
  {
    id: "yasuo",
    tier: "C",
    name: "야스오",
    nameEn: "Yasuo",
    subtitle: "컨트롤 · 애틀랜타 128위 · 예지의 가면과 휘릭휘릭으로 싸움을 뒤집는 덱",
    subtitleEn: "Control · 128th at Atlanta · Mask of Foresight wins the lone fight",
    legendEn: "Yasuo - Unforgiven",
    keyCard: "야스오",
  },

  // ── Z ──────────────────────────────────────────────
  {
    id: "ornn",
    tier: "Z",
    name: "오른",
    nameEn: "Ornn",
    subtitle: "방어 컨트롤 · 애틀랜타 123위 · 천 갑옷과 수호 천사로 버티며 카드를 벌는 덱",
    subtitleEn: "Defensive control · 123rd at Atlanta · armor and Guardian Angel hold, Poro Snax draws",
    legendEn: "Ornn - Fire Below the Mountain",
    keyCard: "오른",
  },
  {
    id: "lux",
    tier: "Z",
    name: "럭스",
    nameEn: "Lux",
    subtitle: "컨트롤 · 애틀랜타 155위 · 혜성 낙하와 약자 도륙으로 유닛을 지우는 덱",
    subtitleEn: "Control · 155th at Atlanta · Falling Comet and Cull the Weak remove",
    legendEn: "Lux - Lady of Luminosity (Starter)",
    keyCard: "럭스",
  },
  {
    id: "leona",
    tier: "Z",
    name: "레오나",
    nameEn: "Leona",
    subtitle: "미드레인지 · 애틀랜타 317위 · 천공의 검으로 상대 유닛을 묶는 덱",
    subtitleEn: "Midrange · 317th at Atlanta · Zenith Blade stuns and holds the battlefield",
    legendEn: "Leona - Radiant Dawn",
    keyCard: "레오나",
  },
  {
    id: "renata",
    tier: "Z",
    name: "레나타 글라스크",
    nameEn: "Renata Glasc",
    subtitle: "콤보 · 애틀랜타 375위 · 적대적 인수로 상대 유닛을 빌려 쓰는 덱",
    subtitleEn: "Combo · 375th at Atlanta · Hostile Takeover borrows their unit",
    legendEn: "Renata Glasc - Chem-Baroness",
    keyCard: "레나타 글라스크",
  },
  {
    id: "garen",
    tier: "Z",
    name: "가렌",
    nameEn: "Garen",
    subtitle: "램프 · 애틀랜타 485위 · 미래의 대장간과 길들인 드래곤으로 크게 가는 덱",
    subtitleEn: "Ramp · 485th at Atlanta · Forge of the Future and Harnessed Dragon go big",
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

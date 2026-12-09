/**
 * 리프트바운드 용어집 — 공식 한국어 핵심 규칙(Core Rules, 최종 업데이트 2026-07-16,
 * playriftbound.com ko-kr) + 공식 카드 갤러리 한글판 카드 텍스트 기준으로 용어를 맞췄다.
 *
 * 한글 용어명(term)은 공식 확정 번역이다(`official: true`). 영문명(en)은 공식 canonical
 * 이므로 안정적이며, 화면에도 작게 항상 노출한다.
 *
 * 카드 검색 연동: `cardSearchable: true` 인 용어는 카드 DB 검색과 연결된다.
 *    - 용어집에서 "카드에서 찾기" → /cards?q=<en>
 *    - 카드 검색창에서 용어를 치면 해당 용어 설명으로 안내 (findGlossaryMatches)
 */

export type GlossaryCategory =
  | "기본"
  | "덱빌딩"
  | "자원"
  | "전투"
  | "키워드"
  | "구역";

export interface GlossaryTerm {
  /** 표시용 한글명. */
  term: string;
  /** 공식 영문 canonical 명. 항상 존재. */
  en: string;
  /** term(한글명)이 공식 확정 번역인지. */
  official?: boolean;
  /** 카드/룰 텍스트에 쓰이는 기호 (예: "[M]", "[E]"). */
  symbol?: string;
  category: GlossaryCategory;
  definition: string;
  /** 영문 정의 (/en/glossary). */
  definitionEn: string;
  /** 관련 용어 (term 또는 en 문자열). */
  related?: string[];
  /** 카드 텍스트에 등장 → 카드 검색과 연결. */
  cardSearchable?: boolean;
}

export const GLOSSARY: GlossaryTerm[] = [
  // ── 기본 ──────────────────────────────────────────────
  {
    term: "영역",
    en: "Domain",
    official: true,
    category: "기본",
    definition:
      "카드의 색 정체성. 6종: 분노(Fury·빨강·R), 평정(Calm·초록·G), 정신(Mind·파랑·B), 신체(Body·주황·O), 혼돈(Chaos·보라·P), 질서(Order·노랑·Y). 카드 오른쪽 아래 기호로 표시.",
    definitionEn:
      "A card's colour identity. Six domains: Fury (red · R), Calm (green · G), Mind (blue · B), Body (orange · O), Chaos (purple · P), Order (yellow · Y). Shown as a symbol at the bottom right of the card.",
    related: ["Domain Identity", "Power"],
    cardSearchable: true,
  },
  {
    term: "영역 정체성",
    en: "Domain Identity",
    official: true,
    category: "덱빌딩",
    definition:
      "챔피언 전설의 영역이 덱 전체의 정체성을 결정한다. 단일 영역 카드는 같은 영역 정체성에, 다중 영역 카드는 해당 영역을 모두 포함하는 정체성에만 넣을 수 있다.",
    definitionEn:
      "A champion legend's domain decides the identity of the whole deck. Single-domain cards may go into a deck with the same identity; multi-domain cards only into an identity that contains all of their domains.",
    related: ["Domain", "Champion Legend"],
  },
  {
    term: "위력",
    en: "Might",
    official: true,
    symbol: "[위력]",
    category: "전투",
    definition:
      "유닛의 전투 수치. 전투 기여도와 처치 판정에 쓰인다. 쌓인 피해가 Might 이상이면 처치. (이전 표기 [S])",
    definitionEn:
      "A unit's combat stat. Used for combat contribution and kill checks — a unit is killed when the damage on it is at least its Might. (Previously shown as [S].)",
    related: ["Damage", "Kill", "Mighty"],
    cardSearchable: true,
  },
  {
    term: "탈진 / 준비",
    en: "Exhausted / Ready",
    official: true,
    symbol: "[탈진]",
    category: "기본",
    definition:
      "지친 상태는 카드가 옆으로 눕혀진 상태로, 비용이나 이동으로 소모됨을 뜻한다. 각성 단계에 모두 준비 상태로 되돌아온다. 유닛은 기본적으로 지쳐서 등장한다.",
    definitionEn:
      "An exhausted card is turned sideways, meaning it has been spent on a cost or a move. Everything readies during the Awaken phase. Units enter exhausted by default.",
    related: ["Awaken Phase", "Accelerate"],
    cardSearchable: true,
  },
  {
    term: "게임 오브젝트",
    en: "Game Object",
    official: true,
    category: "기본",
    definition:
      "게임 효과를 만들거나 행동의 전제가 되는 모든 요소 — 유닛, 룬, 전설, 전장, 토큰, 체인 위의 능력, 버프 등.",
    definitionEn:
      "Anything that creates game effects or is a prerequisite for an action — units, runes, legends, battlefields, tokens, abilities on the chain, buffs and so on.",
  },
  {
    term: "토큰",
    en: "Token",
    official: true,
    category: "기본",
    definition:
      "효과로 생성되는 임시 게임 오브젝트. 카드가 아니므로 Legion 등 '카드를 플레이했는가'를 따지는 효과를 켜지 못한다. 보드를 떠나면 사라진다.",
    definitionEn:
      "A temporary game object created by an effect. It is not a card, so it does not turn on effects that check whether you 'played a card' (such as Legion). It disappears when it leaves the board.",
    related: ["Legion"],
    cardSearchable: true,
  },
  {
    term: "버프",
    en: "Buff",
    official: true,
    category: "기본",
    definition:
      "유닛에 붙는 지속 강화. 일부 카드는 '버프가 없으면 +1 [M] 버프를 준다'처럼 버프 유무를 참조한다. 유닛이 비보드 구역으로 가면 사라진다.",
    definitionEn:
      "A lasting enhancement attached to a unit. Some cards reference buffs ('if it has no buff, give it a +1 [M] buff'). Buffs are removed when the unit moves to a non-board zone.",
    related: ["Might"],
    cardSearchable: true,
  },

  // ── 덱빌딩 ────────────────────────────────────────────
  {
    term: "챔피언 전설",
    en: "Champion Legend",
    official: true,
    category: "덱빌딩",
    definition:
      "전설 구역에 두고 게임 내내 고정되는 카드. 덱의 영역 정체성과 챔피언 태그를 정한다. 이동·제거 불가.",
    definitionEn:
      "A card placed in the Legend zone and fixed for the whole game. It sets the deck's domain identity and champion tag. It cannot move or be removed.",
    related: ["Domain Identity", "Chosen Champion", "Legend Zone / Champion Zone"],
  },
  {
    term: "선발 챔피언",
    en: "Chosen Champion",
    official: true,
    category: "덱빌딩",
    definition:
      "덱 구성 시 고른, 전설과 같은 챔피언 태그를 가진 챔피언 유닛. 챔피언 구역에서 시작하며 일반 카드처럼 플레이할 수 있다. 같은 이름의 다른 사본도 모두 '선발 챔피언'으로 취급.",
    definitionEn:
      "The champion unit you picked when building the deck; it shares the legend's champion tag. It starts in the Champion zone and can be played like any card. Other copies with the same name also count as the chosen champion.",
    related: ["Champion Legend", "Legend Zone / Champion Zone"],
    cardSearchable: true,
  },
  {
    term: "주 덱",
    en: "Main Deck",
    official: true,
    category: "덱빌딩",
    definition:
      "39장. 유닛·도구·주문으로 구성. 같은 이름 카드는 최대 3장. 게임 중 비밀 정보. 카드 효과에서 '카드'는 주 덱 카드만 가리킨다.",
    definitionEn:
      "39 cards made of units, gear and spells, with at most 3 copies of any name. Hidden information during the game. 'Card' in card effects refers only to main-deck cards.",
    related: ["Rune Deck", "Signature"],
  },
  {
    term: "룬 덱",
    en: "Rune Deck",
    official: true,
    category: "덱빌딩",
    definition:
      "정확히 12장의 룬. 전설 영역 정체성에 맞아야 하며 주 덱과 분리해 셔플. 재활용된 룬은 룬 덱으로 돌아간다.",
    definitionEn:
      "Exactly 12 runes, matching the legend's domain identity and shuffled separately from the main deck. Recycled runes return to the rune deck.",
    related: ["Rune", "Channel", "Recycle"],
  },
  {
    term: "시그니처",
    en: "Signature",
    official: true,
    category: "덱빌딩",
    definition:
      "전설과 같은 챔피언 태그를 가진 시그니처 카드는 이름과 무관하게 덱에 총 3장까지. 챔피언 유닛이 아니며 챔피언 구역에 놓을 수 없다.",
    definitionEn:
      "Signature cards that share the legend's champion tag: at most 3 in total regardless of name. They are not champion units and cannot be placed in the Champion zone.",
    related: ["Main Deck", "Champion Legend"],
    cardSearchable: true,
  },
  {
    term: "태그",
    en: "Tag",
    official: true,
    category: "덱빌딩",
    definition:
      "챔피언·지역·세력·종족 등을 나타내는 분류. 자체 규칙은 없지만 카드 효과가 참조한다. 전설·챔피언 유닛·시그니처를 잇는 태그를 챔피언 태그라 한다.",
    definitionEn:
      "A classification for champions, regions, factions and species. Tags have no rules of their own, but card effects reference them. The tag linking a legend, champion units and signatures is the champion tag.",
    cardSearchable: true,
  },

  // ── 자원 ──────────────────────────────────────────────
  {
    term: "에너지",
    en: "Energy",
    official: true,
    category: "자원",
    definition:
      "카드 비용의 숫자 부분을 낸다. 영역(색)이 없다. 룬을 지치게 하면 1 생성. 턴이 끝나면 소멸.",
    definitionEn:
      "Pays the numeric part of a card's cost. It has no domain. Exhausting a rune creates 1 energy; it empties at end of turn.",
    related: ["Power", "Rune", "Rune Pool"],
    cardSearchable: true,
  },
  {
    term: "힘",
    en: "Power",
    official: true,
    symbol: "[아무색] / [자기색]",
    category: "자원",
    definition:
      "카드 비용의 색 기호를 낸다. 영역이 있다. 룬을 재활용하면 그 룬 영역의 힘 1 생성. [아무색]=아무 영역 힘, [자기색]=이 카드 영역의 힘.",
    definitionEn:
      "Pays the coloured symbols in a card's cost and has a domain. Recycling a rune creates 1 power of that rune's domain. [Any]=power of any domain, [This]=power of this card's domain.",
    related: ["Energy", "Recycle", "Domain"],
    cardSearchable: true,
  },
  {
    term: "룬",
    en: "Rune",
    official: true,
    category: "자원",
    definition:
      "자원을 만드는 카드. 매 턴 전개 단계에 2장씩 전개. 지치게 해서 에너지 1, 재활용해서 힘 1 — 같은 턴에 둘 다 가능. 룬 능력은 Reaction(언제든 사용).",
    definitionEn:
      "A card that makes resources. Channel 2 each turn in the Channel phase. Exhaust for 1 energy or recycle for 1 power — both in the same turn. Rune abilities are Reactions (usable at any time).",
    related: ["Energy", "Power", "Channel", "Recycle", "Seal"],
    cardSearchable: true,
  },
  {
    term: "전개",
    en: "Channel",
    official: true,
    category: "자원",
    definition:
      "룬 덱에서 룬을 보드로 가져오는 것. 매 턴 2장. 12장을 다 전개하면 더 이상 불가(패널티 없음).",
    definitionEn:
      "Bringing runes from the rune deck onto the board — 2 each turn. Once all 12 are channelled you cannot channel more (no penalty).",
    related: ["Rune", "Rune Deck"],
    cardSearchable: true,
  },
  {
    term: "재활용",
    en: "Recycle",
    official: true,
    category: "자원",
    definition:
      "카드를 덱으로 되돌려 섞는 것. 룬을 재활용하면 힘 1을 만들며 룬 덱으로 돌아간다(지친 룬도 가능). 주 덱 카드는 주 덱으로.",
    definitionEn:
      "Returning a card to its deck and shuffling. Recycling a rune makes 1 power and sends it back to the rune deck (even if exhausted). Main-deck cards go back to the main deck.",
    related: ["Power", "Rune", "Burn Out"],
    cardSearchable: true,
  },
  {
    term: "룬 구성",
    en: "Rune Pool",
    official: true,
    category: "자원",
    definition:
      "만들어 둔 에너지·힘이 담기는 임시 공간. 뽑기 단계 끝과 턴 끝(만료 절차)에 비워지며 남은 자원은 사라진다.",
    definitionEn:
      "A temporary space that holds energy and power you have made. It empties at the end of the Draw phase and at end of turn (expiry), and unused resources are lost.",
    related: ["Energy", "Power"],
  },
  {
    term: "인장",
    en: "Seal",
    official: true,
    category: "자원",
    definition:
      "에너지를 만들 수 없다. 지치게 해서 해당 영역 힘 1만 생성. 재활용이 아니므로 다음 턴 각성에 다시 준비되어 재사용 가능.",
    definitionEn:
      "Cannot make energy. Exhaust it for 1 power of its domain only. Because it is not recycling, it readies again in the next Awaken phase and can be reused.",
    related: ["Rune", "Power"],
    cardSearchable: true,
  },
  {
    term: "가속",
    en: "Accelerate",
    official: true,
    category: "키워드",
    definition:
      "추가 비용(에너지 1 + 유닛 영역 힘 1)을 내면 유닛이 지치지 않고 준비 상태로 등장한다.",
    definitionEn:
      "By paying an extra cost (1 energy plus 1 power of the unit's domain), the unit enters ready instead of exhausted.",
    related: ["Exhausted / Ready"],
    cardSearchable: true,
  },

  // ── 전투 ──────────────────────────────────────────────
  {
    term: "전장",
    en: "Battlefield",
    official: true,
    category: "구역",
    definition:
      "점수를 얻는 중립 목표 지점. 각각이 하나의 위치(Location). 통제를 두고 다툰다. 한 전장에는 최대 두 플레이어(서로 적대)의 유닛만 존재 가능.",
    definitionEn:
      "A neutral objective worth points; each one is a Location. Players contest control of it. Only units of up to two (mutually hostile) players can be at one battlefield.",
    related: ["Conquer", "Hold", "Control"],
    cardSearchable: true,
  },
  {
    term: "기지",
    en: "Base",
    official: true,
    category: "구역",
    definition:
      "플레이어마다 하나. 유닛·도구를 항상 플레이할 수 있는 자기 위치. 룬도 여기 놓인다. 다른 플레이어는 내 기지에 오브젝트를 둘 수 없다.",
    definitionEn:
      "One per player. Your own location where you can always play units and gear, and where runes are placed. Other players cannot put objects in your base.",
    related: ["Battlefield", "Recall"],
    cardSearchable: true,
  },
  {
    term: "통제",
    en: "Control",
    official: true,
    category: "전투",
    definition:
      "전장을 '통제'하는 상태. 유닛만 남기고 상대를 몰아내면 통제 확립. 점거·정복 점수의 기준.",
    definitionEn:
      "The state of controlling a battlefield. You establish control by driving the opponent out and leaving only your units. It is the basis for Hold and Conquer points.",
    related: ["Conquer", "Hold", "Battlefield"],
    cardSearchable: true,
  },
  {
    term: "정복",
    en: "Conquer",
    official: true,
    category: "전투",
    definition:
      "이번 턴 점수화하지 않았고 통제하지 않던 전장의 통제를 새로 얻으면 1점.",
    definitionEn:
      "Score 1 when you gain control of a battlefield you did not control and have not scored this turn.",
    related: ["Hold", "Control"],
    cardSearchable: true,
  },
  {
    term: "점거",
    en: "Hold",
    official: true,
    category: "전투",
    definition: "내 턴이 시작될 때(개시 단계) 통제 중인 전장 1개당 1점.",
    definitionEn:
      "Score 1 for each battlefield you control at the start of your turn (Beginning phase).",
    related: ["Conquer", "Control"],
    cardSearchable: true,
  },
  {
    term: "결전",
    en: "Showdown",
    official: true,
    category: "전투",
    definition:
      "플레이어들이 Action/Reaction 카드·능력을 번갈아 쓰는 창구. 빈 전장의 통제를 다투거나 전투가 시작될 때 열린다. 모두 패스하면 종료.",
    definitionEn:
      "A window where players alternate playing Action/Reaction cards and abilities — opened when contesting control of an empty battlefield or when combat begins. It ends when all players pass.",
    related: ["Combat", "Action", "Reaction", "Focus"],
    cardSearchable: true,
  },
  {
    term: "전투",
    en: "Combat",
    official: true,
    category: "전투",
    definition:
      "서로 다른 두 플레이어의 유닛이 같은 전장에 있을 때 발생. 결전을 포함한다. 양측이 상대 유닛 총 Might만큼 피해를 배분한다.",
    definitionEn:
      "Happens when units of two different players are at the same battlefield, and includes a showdown. Each side assigns damage equal to the total Might of the opposing units.",
    related: ["Showdown", "Damage", "Tie"],
    cardSearchable: true,
  },
  {
    term: "피해",
    en: "Damage",
    official: true,
    category: "전투",
    definition:
      "유닛에 임시로 쌓이는 값. Might 이상이면 처치. 매 전투 종료 시와 매 턴 종료 시 모두 회복된다.",
    definitionEn:
      "A value temporarily accumulated on a unit; at or above its Might the unit is killed. Damage is healed at the end of each combat and each turn.",
    related: ["Might", "Kill", "Heal"],
    cardSearchable: true,
  },
  {
    term: "처치",
    en: "Kill",
    official: true,
    category: "전투",
    definition:
      "유닛·도구가 폐기장으로 가는 것. 피해가 Might 이상이거나 직접 처치 효과로 발생.",
    definitionEn:
      "A unit or gear going to the trash — from damage at or above its Might, or from a direct kill effect.",
    related: ["Damage", "Trash", "Deathknell"],
    cardSearchable: true,
  },
  {
    term: "회복",
    en: "Heal",
    official: true,
    category: "전투",
    definition:
      "유닛에 쌓인 피해를 제거. 전투 정리와 턴 종료 정리에서 자동으로 일어난다.",
    definitionEn:
      "Remove accumulated damage from a unit. This happens automatically in combat cleanup and end-of-turn cleanup.",
    related: ["Damage"],
    cardSearchable: true,
  },
  {
    term: "귀환",
    en: "Recall",
    official: true,
    category: "전투",
    definition:
      "유닛을 자기 기지로 되돌리는 것. 이동이 아니다. 무승부 시 공격 유닛이 회수된다.",
    definitionEn:
      "Returning a unit to its own base. It is not a move. On a tie, the attacking unit is recalled.",
    related: ["Base", "Tie"],
    cardSearchable: true,
  },
  {
    term: "무승부",
    en: "Tie",
    official: true,
    category: "전투",
    definition:
      "전투에서 양측 유닛이 모두 죽거나 양측 모두 살아남는 결과. 공격 유닛은 기지로 회수되고 방어자가 통제 유지(점수 없음).",
    definitionEn:
      "A combat result where both sides' units die, or both sides survive. The attacker is recalled and the defender keeps control (no points).",
    related: ["Combat", "Recall"],
    cardSearchable: true,
  },
  {
    term: "소진",
    en: "Burn Out",
    official: true,
    category: "기본",
    definition:
      "주 덱이 비어 뽑기할 수 없을 때. 폐기장을 덱으로 재활용·셔플하고 상대 1명에게 1점을 준 뒤 뽑기한다. 재활용할 폐기장도 없으면 상대에게 무한 점수(패배).",
    definitionEn:
      "When the main deck is empty and you must draw: recycle and shuffle the trash into the deck, give one opponent 1 point, then draw. If the trash is empty too, the opponent scores without limit (you lose).",
    related: ["Recycle", "Draw"],
    cardSearchable: true,
  },
  {
    term: "뽑기",
    en: "Draw",
    official: true,
    category: "기본",
    definition: "주 덱 맨 위 카드를 손으로 가져온다. 매 턴 뽑기 단계에 1장.",
    definitionEn:
      "Take the top card of the main deck into your hand — 1 each turn in the Draw phase.",
    related: ["Burn Out"],
    cardSearchable: true,
  },
  {
    term: "이동",
    en: "Move",
    official: true,
    category: "전투",
    definition:
      "유닛을 위치 간에 옮기는 것. 기본 이동은 유닛을 지치게 해서 기지↔전장. 주문·능력에 의한 이동은 상태를 바꾸지 않는다(명시 없으면).",
    definitionEn:
      "Moving a unit between locations. A basic move exhausts the unit to go base↔battlefield. Movement from spells or abilities does not change its state unless stated.",
    related: ["Ganking", "Base", "Battlefield"],
    cardSearchable: true,
  },

  // ── 키워드 ────────────────────────────────────────────
  // 한글명(term)은 한국어판 카드에 인쇄된 표기. 카드 효과 텍스트의 [대괄호] 용어와 일치한다.
  {
    term: "행동",
    en: "Action",
    official: true,
    symbol: "[행동]",
    category: "키워드",
    definition:
      "내 턴 또는 결전(showdown) 중에 플레이할 수 있는 주문. 표기가 없는 주문은 내 주요 단계에만 낼 수 있다.",
    definitionEn:
      "A spell you can play on your turn or during a showdown. A spell with no such label can only be played in your main phase.",
    related: ["반응", "Showdown"],
    cardSearchable: true,
  },
  {
    term: "반응",
    en: "Reaction",
    official: true,
    symbol: "[반응]",
    category: "키워드",
    definition:
      "행동의 모든 조건에 더해, 체인이 있을 때(폐쇄 상태)에도 사용 가능. 체인 위 기존 항목보다 먼저 해결된다.",
    definitionEn:
      "In addition to all Action conditions, it can be played while a chain exists (a closed state). It resolves before the existing items on the chain.",
    related: ["행동", "Chain"],
    cardSearchable: true,
  },
  {
    term: "숨겨짐",
    en: "Hidden",
    official: true,
    symbol: "[숨겨짐]",
    category: "키워드",
    definition:
      "정상 비용 대신 이 표기의 비용을 내고, 내가 통제하는 전장에 카드를 뒷면으로 숨긴다. 숨긴 턴에는 플레이 불가, 이후 반응 시점에 공개하며 플레이한다. 유닛은 그 전장에 등장한다.",
    definitionEn:
      "Pay the hidden cost instead of the normal cost and hide the card face down at a battlefield you control. It cannot be played the turn it is hidden; later, reveal and play it at a reaction timing. Units enter at that battlefield.",
    related: ["Facedown Zone", "반응"],
    cardSearchable: true,
  },
  {
    term: "개입",
    en: "Ganking",
    official: true,
    symbol: "[개입]",
    category: "키워드",
    definition:
      "이 유닛은 전장에서 전장으로도 이동할 수 있다(기본 이동은 기지↔전장만 가능). 추가 이동 횟수를 주는 건 아니다.",
    definitionEn:
      "This unit can move from battlefield to battlefield (a basic move is base↔battlefield only). It does not grant extra moves.",
    related: ["Move"],
    cardSearchable: true,
  },
  {
    term: "죽음의 종소리",
    en: "Deathknell",
    official: true,
    symbol: "[죽음의 종소리]",
    category: "키워드",
    definition:
      "이 유닛이 처치될 때 발동하는 유발 스킬. 정리 단계에서 피해 회복 전에 관련 정보가 기록된다.",
    definitionEn:
      "A triggered skill that fires when this unit is killed. The relevant information is recorded in the cleanup phase before damage is healed.",
    related: ["Kill"],
    cardSearchable: true,
  },
  {
    term: "군단",
    en: "Legion",
    official: true,
    symbol: "[군단]",
    category: "키워드",
    definition:
      "이번 턴에 (이 카드 외에) 카드를 1장 이상 사용했으면 추가 효과를 얻는다. 토큰 생성·스킬 사용은 카드 사용이 아니라 켜지 않는다.",
    definitionEn:
      "Gain the extra effect if you have played one or more cards this turn (other than this one). Creating tokens or using skills is not playing a card, so it does not turn Legion on.",
    related: ["Token"],
    cardSearchable: true,
  },
  {
    term: "위력적",
    en: "Mighty",
    official: true,
    symbol: "[위력적]",
    category: "키워드",
    definition: "위력이 5 이상인 유닛은 '위력적'으로 취급된다. 별도 표기 없이 조건만 충족하면 된다.",
    definitionEn:
      "A unit with Might 5 or more counts as Mighty — no keyword needed, just meet the condition.",
    related: ["Might"],
    cardSearchable: true,
  },
  {
    term: "통찰",
    en: "Vision",
    official: true,
    symbol: "[통찰]",
    category: "키워드",
    definition: "주 덱 맨 위 카드를 보고, 원한다면 재활용할 수 있다.",
    definitionEn:
      "Look at the top card of your main deck and recycle it if you want.",
    related: ["Recycle"],
    cardSearchable: true,
  },
  {
    term: "굴절",
    en: "Deflect",
    official: true,
    symbol: "[굴절]",
    category: "키워드",
    definition:
      "상대가 주문으로 이 유닛을 대상으로 지정하려면 룬 1개를 추가로 지불해야 한다. [굴절 N] 이면 N개.",
    definitionEn:
      "To target this unit with a spell, the opponent must pay 1 extra rune. [Deflect N] means N runes.",
    cardSearchable: true,
  },
  {
    term: "보호막",
    en: "Shield",
    official: true,
    symbol: "[보호막 N]",
    category: "키워드",
    definition:
      "이 카드가 방어자일 때 위력이 +N 된다. 예: [보호막 2] → 방어 시 위력 +2.",
    definitionEn:
      "While this card is the defender, it gets +N Might. E.g. [Shield 2] → +2 Might when defending.",
    related: ["위력적", "Combat"],
    cardSearchable: true,
  },
  {
    term: "맹공",
    en: "Assault",
    official: true,
    symbol: "[맹공 N]",
    category: "키워드",
    definition:
      "이 카드가 공격자일 때 위력이 +N 된다. 예: [맹공 2] → 공격 시 위력 +2.",
    definitionEn:
      "While this card is the attacker, it gets +N Might. E.g. [Assault 2] → +2 Might when attacking.",
    related: ["보호막", "Combat"],
    cardSearchable: true,
  },
  {
    term: "탱커",
    en: "Tank",
    official: true,
    symbol: "[탱커]",
    category: "키워드",
    definition:
      "이 유닛이 있는 전장에서 아군 유닛이 받을 전투 피해를 이 유닛이 대신 받는다.",
    definitionEn:
      "At a battlefield with this unit, it takes combat damage that friendly units would take instead.",
    related: ["Damage", "보호막"],
    cardSearchable: true,
  },
  {
    term: "추가",
    en: "Add",
    official: true,
    symbol: "[추가]",
    category: "키워드",
    definition:
      "지정한 룬(자원)을 내 룬 구성에 넣는다. `[추가] :rb_rune_X:` 형태로 표기. 자원을 추가하는 능력에는 반응할 수 없다.",
    definitionEn:
      "Add the specified rune (resource) to your rune pool, written as `[Add] :rb_rune_X:`. Abilities that add resources cannot be responded to.",
    related: ["Rune Pool", "Channel"],
    cardSearchable: true,
  },
  {
    term: "일시적",
    en: "Temporary",
    official: true,
    symbol: "[일시적]",
    category: "키워드",
    definition: "이 카드는 이번 라운드가 끝나면 처치된다(폐기장으로 간다).",
    definitionEn:
      "This card is killed (goes to the trash) at the end of the current round.",
    related: ["Token", "Trash"],
    cardSearchable: true,
  },
  {
    term: "보너스 피해",
    en: "Bonus Damage",
    official: true,
    symbol: "[보너스 피해]",
    category: "키워드",
    definition: "주문·능력이 주는 각 피해 인스턴스를 지정된 값만큼 증가시킨다.",
    definitionEn:
      "Increases each damage instance dealt by the spell or ability by the given amount.",
    related: ["Damage"],
    cardSearchable: true,
  },
  {
    term: "기절",
    en: "Stun",
    official: true,
    symbol: "[기절]",
    category: "키워드",
    definition:
      "대상 유닛을 기절시킨다. 기절한 유닛은 이번 턴 전투의 피해 단계 동안 위력을 제공하지 못한다(전투에 있어도 위력 0으로 취급). 방어·처치 판정을 무력화하는 데 쓰인다.",
    definitionEn:
      "Stun the target unit. A stunned unit does not provide Might during the damage step of this turn's combat (counted as Might 0 even if it is in combat). Used to neutralise defence and kill checks.",
    related: ["Might", "Combat", "Damage"],
    cardSearchable: true,
  },
  {
    term: "예측",
    en: "Predict",
    official: true,
    symbol: "[예측]",
    category: "키워드",
    definition:
      "주 덱 맨 위 카드를 확인한 뒤, 그대로 두거나 덱 맨 아래로 보낸다. 통찰(Vision)과 함께 뽑기 품질을 끌어올리는 효과.",
    definitionEn:
      "Look at the top card of your main deck, then leave it or put it on the bottom. Like Vision, it improves draw quality.",
    related: ["Vision", "Draw", "Main Deck"],
    cardSearchable: true,
  },
  {
    term: "장착",
    en: "Equip",
    official: true,
    symbol: "[장착]",
    category: "키워드",
    definition:
      "장착 비용을 지불하고 내 유닛 1명에게 장비(도구) 카드를 부착한다. 장착한 유닛에게 능력치·능력을 부여하며, 장비 재부착으로 다른 유닛에게 옮길 수 있다.",
    definitionEn:
      "Pay the equip cost to attach a gear card to one of your units. The equipped unit gains its stats and abilities, and you can re-equip to move it to another unit.",
    related: ["Quick-Draw", "Energy"],
    cardSearchable: true,
  },
  {
    term: "빨리 뽑기",
    en: "Quick-Draw",
    official: true,
    symbol: "[빨리 뽑기]",
    category: "키워드",
    definition:
      "장비를 반응(Reaction) 타이밍에, 장착 비용 없이 내 유닛에게 즉시 장착한다. 전투 중 기습적으로 능력치를 붙이는 데 쓰인다.",
    definitionEn:
      "Equip a gear to your unit at Reaction timing with no equip cost. Used to add stats suddenly during combat.",
    related: ["Equip", "Reaction"],
    cardSearchable: true,
  },

  // ── 구역 ────────────────────────────────────────────────
  {
    term: "체인",
    en: "Chain",
    official: true,
    category: "구역",
    definition:
      "카드가 사용되거나 스킬이 활성화될 때 임시로 존재하는 비보드 구역. 한 번에 하나만. 가장 최근 항목이 먼저 해결된다(후입선출).",
    definitionEn:
      "A temporary non-board zone that exists while a card is played or a skill is activated. Only one at a time. The most recent item resolves first (last in, first out).",
    related: ["Showdown", "Reaction", "Priority"],
  },
  {
    term: "폐기장",
    en: "Trash",
    official: true,
    category: "구역",
    definition:
      "처치·버림·소모된 카드가 가는 곳. 순서 없음, 공개 정보. 소진 시 덱으로 재활용된다.",
    definitionEn:
      "Where killed, discarded and spent cards go. Unordered and public. It is recycled into the deck on a burn out.",
    related: ["Kill", "Burn Out", "Banishment"],
    cardSearchable: true,
  },
  {
    term: "추방",
    en: "Banishment",
    official: true,
    category: "구역",
    definition:
      "회수하기 더 어렵게 제거되거나, 효과 처리 중 임시로 카드를 잡아두는 공간. 공개 정보. 플레이하지 못한 카드가 남기도 한다.",
    definitionEn:
      "A space for cards removed in a way that is harder to recover, or held temporarily while an effect resolves. Public information. Cards that were not played can remain there.",
    related: ["Trash"],
    cardSearchable: true,
  },
  {
    term: "뒷면 표시 구역",
    en: "Facedown Zone",
    official: true,
    category: "구역",
    definition:
      "각 전장에 딸린 하위 공간. 최대 1장. 그 전장을 통제하는 플레이어만 카드를 숨길 수 있고, 통제를 잃으면 다음 정리에 폐기장으로 간다.",
    definitionEn:
      "A sub-zone attached to each battlefield, holding at most 1 card. Only the player controlling that battlefield can hide a card there; if control is lost, the card goes to the trash in the next cleanup.",
    related: ["Hidden", "Battlefield"],
  },
  {
    term: "전설 구역 / 챔피언 구역",
    en: "Legend Zone / Champion Zone",
    official: true,
    category: "구역",
    definition:
      "전설 구역은 챔피언 전설이 게임 내내 머무는 곳(이동 불가). 챔피언 구역은 선발 챔피언이 게임 시작 시 놓이는 곳으로, 여기서 일반 카드처럼 사용할 수 있다.",
    definitionEn:
      "The Legend zone is where the champion legend stays for the whole game (it cannot move). The Champion zone is where the chosen champion starts, and it can be played from there like a normal card.",
    related: ["Champion Legend", "Chosen Champion"],
  },
  {
    term: "집중",
    en: "Focus",
    official: true,
    category: "전투",
    definition:
      "결전(개방 상태)에서 적절한 시점에 행동할 수 있는 권한. 집중을 얻으면 우선권도 얻는다. 주문·능력을 쓰지 않고 패스하면 집중이 넘어간다.",
    definitionEn:
      "The right to act at the proper moment in a showdown (an open state). Gaining focus also grants priority. If you pass without playing a spell or ability, focus passes.",
    related: ["Showdown", "Priority"],
  },
  {
    term: "우선권",
    en: "Priority",
    official: true,
    category: "전투",
    definition:
      "재량 행동(카드 사용·스킬 활성화 등)을 할 수 있는 유일·배타적 권리. 내 주요 단계, 또는 집중을 얻었을 때, 또는 체인에서 내 항목 차례일 때 받는다.",
    definitionEn:
      "The sole, exclusive right to take discretionary actions (playing cards, activating skills and so on). You get it in your main phase, when you gain focus, or when your item is next on the chain.",
    related: ["Focus", "Chain"],
  },
];

export const GLOSSARY_CATEGORY_EN: Record<GlossaryCategory, string> = {
  기본: "Basics",
  덱빌딩: "Deckbuilding",
  자원: "Resources",
  전투: "Combat",
  키워드: "Keywords",
  구역: "Zones",
};

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  "기본",
  "덱빌딩",
  "자원",
  "전투",
  "키워드",
  "구역",
];

// ────────────────────────────────────────────────────────
//  검색 헬퍼 (카드 DB 페이지에서 재사용)
// ────────────────────────────────────────────────────────

function norm(s: string) {
  return s.toLowerCase().replace(/[\s[\]]+/g, "").replace(/\d+$/, "");
}

/** 카드 검색어가 용어집에 해당하면 그 용어들을 반환 (카드 페이지에서 "용어: XXX" 힌트로 노출). */
export function findGlossaryMatches(query: string): GlossaryTerm[] {
  const q = norm(query);
  if (q.length < 2) return [];
  return GLOSSARY.filter((t) => {
    const keys = [t.term, t.en, t.symbol ?? ""].map(norm).filter(Boolean);
    return keys.some((k) => k === q || k.includes(q) || q.includes(k));
  });
}

/** 카드 효과 텍스트에서 쓰이는 `[대괄호]` 용어 → 용어집 항목. (텍스트 렌더 시 링크용) */
export function glossaryByBracket(bracket: string): GlossaryTerm | undefined {
  const key = norm(bracket);
  return GLOSSARY.find((t) =>
    [t.term, t.en, t.symbol ?? ""].some((s) => s && norm(s) === key),
  );
}

/** 용어 → 카드 검색 쿼리스트링. 영문 canonical 로 카드 rules text 를 검색. */
export function glossaryToCardHref(t: GlossaryTerm, lang: "ko" | "en" = "ko"): string {
  return `${lang === "en" ? "/en" : ""}/cards?q=${encodeURIComponent(t.en)}`;
}

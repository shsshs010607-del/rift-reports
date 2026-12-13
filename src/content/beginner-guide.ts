/**
 * 리프트바운드 초보자 가이드 — 공식 Riftbound Core Rules(2026-10-09 개정) 기준.
 * 2탄 스피릿포지드 시즌(코리아 메이저·RQ)에 실제로 쓰는 규칙과 덱 구성을 담았다.
 * 정확한 판정은 항상 최신 Core Rules와 대회 규정을 따른다.
 */

export interface GuideStep {
  title: string;
  body: string;
  tip?: string;
}

export interface GuideSection {
  id: string;
  title: string;
  intro?: string;
  steps: GuideStep[];
}

/* ── 이기는 방법 ───────────────────────────────────────────── */

export const GAME_GOAL = {
  headline: "먼저 8점을 채우면 이깁니다",
  detail:
    "1대1은 8점, 2대2는 11점이 목표입니다. 점수는 거의 전부 전장에서 나옵니다. 8점 이상이면서 상대보다 점수가 많으면 정리 단계에서 게임이 끝납니다.",
  note: "8점을 채웠다고 바로 끝나는 건 아닙니다. 점수는 정리 단계에서 확인하고, 상대와 동점이면 한 번 더 앞서야 합니다.",
  ways: [
    {
      label: "점거",
      en: "Hold",
      tag: "가장 흔한 마무리",
      body: "내 개시 단계에 지키고 있는 전장 하나당 1점. 따로 신청하지 않아도 자동으로 들어갑니다.",
    },
    {
      label: "정복",
      en: "Conquer",
      tag: "마지막 점수는 조건부",
      body: "이번 턴에 아직 점수를 안 낸 전장을 새로 가져오면 1점. 마지막 점수를 이걸로 낼 때는 조건이 붙습니다.",
    },
    {
      label: "카드 효과",
      en: "Card effect",
      tag: "제한 없음",
      body: "카드가 시키는 점수는 마지막 점수 규칙과 상관없이 그대로 들어갑니다.",
    },
  ],
  lastPoint: {
    title: "마지막 1점은 조건이 다릅니다",
    body: "정복으로 마지막 점수를 만들려면, 그 턴에 모든 전장에서 이미 점수를 냈어야 합니다. 아니면 점수 대신 카드 1장을 뽑습니다. 점거와 카드 효과로 얻는 점수에는 이 조건이 없습니다.",
    example:
      "6점에서 턴을 시작했습니다. 개시 단계에 한 전장을 지키고 있어서 점거로 7점이 됩니다. 같은 턴에 나머지 전장을 정복하면 그 턴에 두 전장 모두 점수를 냈으니 8점으로 이깁니다. 한 곳만 가져왔다면 8점 대신 카드 1장을 뽑습니다.",
  },
};

/* ── 덱 구성 ─────────────────────────────────────────────── */

export interface DeckPart {
  key: "legend" | "champion" | "main" | "rune" | "battlefield";
  label: string;
  labelEn: string;
  count: number;
  note: string;
  noteEn: string;
  /** 덱 구성 바 색. */
  color: string;
}

export const DECK_PARTS: DeckPart[] = [
  {
    key: "legend",
    label: "챔피언 전설",
    labelEn: "Champion legend",
    count: 1,
    note: "덱의 영역 정체성을 정합니다. 게임 내내 전설 구역에 그대로 있습니다.",
    noteEn: "Sets your deck's domain identity. It stays in the Legend zone all game.",
    color: "#f5b544",
  },
  {
    key: "champion",
    label: "선발 챔피언",
    labelEn: "Chosen champion",
    count: 1,
    note: "전설과 같은 챔피언 태그를 가진 챔피언 유닛. 챔피언 구역에서 시작합니다.",
    noteEn: "A champion unit with the same champion tag as your legend. It starts in the Champion zone.",
    color: "#e8734a",
  },
  {
    key: "main",
    label: "주 덱",
    labelEn: "Main deck",
    count: 39,
    note: "유닛·도구·주문. 선발 챔피언과 합쳐 40장이 됩니다.",
    noteEn: "Units, gear and spells. With the chosen champion that makes 40 cards.",
    color: "#4f83f1",
  },
  {
    key: "rune",
    label: "룬 덱",
    labelEn: "Rune deck",
    count: 12,
    note: "전설의 영역에 맞는 룬만. 주 덱과 따로 섞어 둡니다.",
    noteEn: "Only runes in your legend's domains. Shuffled separately from the main deck.",
    color: "#34c08a",
  },
  {
    key: "battlefield",
    label: "전장",
    labelEn: "Battlefields",
    count: 3,
    note: "이름이 겹치면 안 됩니다. 1대1에서는 1장만 판에 나옵니다.",
    noteEn: "No duplicate names. A duel uses only one of them.",
    color: "#8f9bb3",
  },
];

export const DECK_TOTAL = {
  value: "56장",
  caption: "전설 1 + 챔피언 1 + 주 덱 39 + 룬 12 + 전장 3",
  sideboard: "대회에서는 사이드보드를 0~10장 따로 등록합니다. 대회 공지에 따라 8장으로 정해지는 경우도 있으니 참가 안내를 확인하세요.",
};

export const DECK_RULES: string[] = [
  "같은 이름의 카드는 주 덱과 사이드보드를 합쳐 3장까지 넣을 수 있습니다.",
  "주 덱 카드는 전설의 영역 정체성을 따라야 합니다. 두 영역 카드는 두 영역을 모두 가진 전설에만 들어갑니다.",
  "대회에서는 주 덱 40장(선발 챔피언 포함)을 정확히 맞춥니다.",
  "사이드보드는 게임 사이에 주 덱과 1장씩 바꿔 넣는 카드입니다. 첫 게임에서는 쓸 수 없습니다.",
];

/* ── 게임 준비 ───────────────────────────────────────────── */

export const SETUP_SECTION: GuideSection = {
  id: "setup",
  title: "게임 준비",
  intro: "두 사람이 마주 앉아 각자 자기 덱을 펼치고, 가운데에 전장을 놓으면 끝입니다.",
  steps: [
    {
      title: "전설과 챔피언 내려놓기",
      body: "챔피언 전설은 전설 구역에, 선발 챔피언은 챔피언 구역에 놓습니다.",
    },
    {
      title: "전장 고르기",
      body: "1대1은 각자 전장 3장 중 1장을 무작위로 골라 가운데에 나란히 놓습니다. 고르지 않은 2장은 이 게임에서 빠집니다.",
    },
    {
      title: "덱 섞기",
      body: "주 덱과 룬 덱을 따로 섞어 각자 자리에 뒷면으로 놓습니다.",
    },
    {
      title: "선공 정하기",
      body: "동전이나 주사위처럼 공정한 방법으로 정합니다.",
      tip: "후공은 첫 전개 단계에 룬을 1장 더 꺼냅니다.",
    },
    {
      title: "4장 뽑기",
      body: "각자 카드 4장을 뽑습니다.",
    },
    {
      title: "멀리건",
      body: "턴 순서대로 손에서 최대 2장을 골라 내려놓고, 그 수만큼 새로 뽑은 뒤 내려놓은 카드를 주 덱에 섞어 넣습니다.",
      tip: "손이 안 풀리면 2장까지 과감하게 바꾸세요. 초반 전개가 늦으면 그만큼 점수를 내줍니다.",
    },
  ],
};

/* ── 턴 순서 ─────────────────────────────────────────────── */

export interface TurnPhase {
  phase: string;
  short: string;
  /** 이 단계에서 내가 고르는 것이 있는지. */
  mode: "auto" | "choose";
  detail: string;
  tip?: string;
}

export const TURN_PHASES: TurnPhase[] = [
  {
    phase: "각성 단계",
    short: "Awaken",
    mode: "auto",
    detail: "탈진한 내 유닛·룬·도구를 모두 준비 상태로 되돌립니다. 이 단계에서 따로 고를 것은 없습니다.",
  },
  {
    phase: "개시 단계",
    short: "Beginning",
    mode: "auto",
    detail: "턴 시작에 걸린 효과를 처리하고, 내가 지키고 있는 전장마다 1점을 받습니다. 점거 점수가 여기서 들어갑니다.",
    tip: "점거 점수는 이 단계에서 자동으로 들어갑니다. 상대 턴에 전장을 지켜 두는 이유가 여기 있습니다.",
  },
  {
    phase: "전개 단계",
    short: "Channel",
    mode: "auto",
    detail: "룬 덱에서 룬 2장을 꺼내 준비 상태로 둡니다. 룬 덱은 12장이라 6턴이면 다 나옵니다.",
    tip: "후공은 첫 전개에서 룬을 1장 더 꺼냅니다.",
  },
  {
    phase: "뽑기 단계",
    short: "Draw",
    mode: "auto",
    detail: "카드 1장을 뽑습니다. 주 덱이 비었으면 폐기장을 섞어 새 덱을 만들고, 상대에게 1점을 준 뒤 뽑습니다(소진).",
  },
  {
    phase: "주요 단계",
    short: "Main",
    mode: "choose",
    detail:
      "하고 싶은 것을 마음대로 합니다. 카드 사용, 능력 사용, 유닛 이동, 전투 시작까지 횟수 제한이 없습니다. 남아 있던 에너지와 힘은 이 단계가 시작될 때 비워집니다.",
    tip: "내 턴에는 나만 행동합니다. 다만 결전이나 전투가 열리면 상대도 Action·Reaction 카드를 씁니다.",
  },
  {
    phase: "종료 단계",
    short: "Ending",
    mode: "auto",
    detail:
      "턴 끝 효과를 처리하고, 유닛 피해를 모두 회복하고, '이번 턴' 효과와 남은 자원을 지웁니다. 그다음 다음 사람 차례가 됩니다.",
  },
];

/* ── 자원 ───────────────────────────────────────────────── */

export const RESOURCES_SECTION: GuideSection = {
  id: "resources",
  title: "자원: 에너지와 힘",
  intro: "카드 왼쪽 위 숫자가 에너지 비용, 그 아래 색 기호가 힘 비용입니다. 둘 다 룬에서 나옵니다.",
  steps: [
    {
      title: "에너지: 룬을 탈진시킨다",
      body: "룬을 탈진시켜(옆으로 눕혀) 룬 구성에 에너지 1을 더합니다. 에너지는 영역이 없어서 숫자 비용은 아무 룬으로나 낼 수 있습니다.",
    },
    {
      title: "힘: 룬을 재활용한다",
      body: "룬을 재활용해(룬 덱 맨 아래로 되돌려) 그 룬 영역의 힘 1을 더합니다. 색 기호 비용은 그 영역 룬의 힘으로 내고, 이미 탈진한 룬도 재활용할 수 있습니다.",
      tip: "룬 하나로 같은 턴에 에너지 1과 힘 1을 둘 다 뽑을 수 있습니다.",
    },
    {
      title: "자원은 턴마다 새로",
      body: "만들어 둔 에너지와 힘은 주요 단계가 시작될 때와 턴이 끝날 때 비워집니다. 다음 턴으로 넘길 수 없습니다.",
    },
    {
      title: "가속",
      body: "에너지 1과 그 유닛 영역 힘 1을 더 내면 유닛이 탈진하지 않고 준비 상태로 나옵니다. 유닛은 보통 탈진한 채로 나옵니다.",
    },
  ],
};

/**
 * 자원 섹션 예시 카드 — 카이사, 진화(OGN-112/298).
 * 에너지 6에 정신 힘 1이라 탈진과 재활용을 한 카드에서 같이 보여 주기 좋다.
 * 힘 비용은 카드 DB 모델(Card)에 필드가 없어서 여기 상수로 둔다.
 */
export const RESOURCE_EXAMPLE = {
  /** 카드 DB id 후보 — 기본 인쇄판과 얼터아트. */
  cardIds: ["ogn-112-298", "ogn-112a-298"],
  energy: 6,
  power: 1,
  /** 힘 비용의 영역 — 카드 자신의 영역(mind = 정신). */
  domain: "mind",
} as const;

/** 룬 지불 도해 문구. `{energy}` `{power}` `{rest}` `{domain}` 은 값으로 채워 쓴다.
 *  `exampleLine` 은 조사(과/을) 때문예 숫자를 문장에 직접 썼다 — RESOURCE_EXAMPLE 을 바꾸면 문장도 같이 고칠 것. */
export const RESOURCE_UI = {
  runeTitle: "룬 한 장으로 에너지와 힘",
  runeLead: "룬은 매 턴 전개 단계에 2장씩 늘어납니다. 한 장을 탈진시키고 이어서 재활용하면 두 자원을 모두 뽑습니다.",
  exhaustLabel: "탈진",
  exhaustGloss: "Exhaust",
  exhaustHow: "옆으로 눕힌다",
  exhaustResult: "에너지 1",
  exhaustNote: "다음 턴 각성 단계에 다시 서고, 몇 번이든 되풀이됩니다.",
  recycleLabel: "재활용",
  recycleGloss: "Recycle",
  recycleHow: "룬 덱 맨 아래로 되돌린다",
  recycleResult: "{domain} 힘 1",
  recycleNote: "룬 덱으로 돌아가서 한동안 다시 쓸 수 없습니다.",
  exampleLabel: "예시 계산",
  exampleCost: "에너지 {energy} + {domain} 힘 {power}",
  exampleChips: ["{energy}장 모두 탈진 → 에너지 {energy}", "그중 {power}장 재활용 → {domain} 힘 {power}"],
  exampleLine:
    "룬은 매 턴 2장씩이라 정신 룬 6개는 3턴째에 모입니다. 그 턴에 에너지 6과 정신 힘 1을 지불하고 카드를 냅니다.",
  exampleNote: "탈진만 한 룬 {rest}개는 다음 턴에 다시 서고, 재활용한 1개는 룬 덱으로 돌아갑니다.",
};

/* ── 이동·전투 ───────────────────────────────────────────── */

export const COMBAT_SECTION: GuideSection = {
  id: "combat",
  title: "이동·전투·결전",
  steps: [
    {
      title: "기본 이동",
      body: "주요 단계에 유닛을 탈진시켜 기지와 전장 사이로 옮깁니다. 여러 유닛을 같은 곳으로 한 번에 옮겨도 됩니다. 탈진한 유닛은 이동할 수 없습니다.",
    },
    {
      title: "결전",
      body: "아무도 없는 전장으로 유닛을 옮기면 결전이 열립니다. 이때는 Action이나 Reaction이 붙은 카드와 능력만 번갈아 쓸 수 있고, 양쪽이 모두 패스하면 끝납니다.",
    },
    {
      title: "전투",
      body: "서로 다른 사람의 유닛이 같은 전장에 있으면 전투가 열립니다. 전투 안에서 결전도 함께 진행됩니다. 양쪽이 상대 유닛 위력의 합만큼 피해를 주고, 그 피해를 상대 유닛에게 나눠 배분합니다.",
    },
    {
      title: "피해와 처치",
      body: "유닛은 받은 피해가 위력 이상이면 처치됩니다. 피해는 전투가 끝날 때와 턴이 끝날 때 모두 회복됩니다.",
    },
    {
      title: "무승부",
      body: "양쪽 유닛이 다 죽거나 다 살아남으면 무승부입니다. 공격한 쪽 유닛은 기지로 돌아가고, 지키던 쪽이 전장을 계속 가집니다. 점수는 나지 않습니다.",
    },
  ],
};

/* ── 점수 ───────────────────────────────────────────────── */

export const SCORING_SECTION: GuideSection = {
  id: "scoring",
  title: "점수는 두 가지",
  steps: [
    {
      title: "한 전장에서 한 턴에 1점",
      body: "같은 전장에서는 점거든 정복이든 한 턴에 1점만 나옵니다. 두 번 얻을 수 없습니다.",
    },
    {
      title: "정복은 바로",
      body: "이번 턴에 아직 점수를 안 낸 전장을 가져오면 1점이 바로 들어갑니다.",
    },
    {
      title: "점거는 내 다음 턴 시작에",
      body: "전장을 지키고 있으면 다음 내 개시 단계에서 1점이 들어옵니다. 그래서 상대 턴에 버티는 것이 중요합니다.",
      tip: "정복으로 점수를 낸 전장도 계속 지키면 다음 턴에 점거로 한 번 더 점수를 얻습니다.",
    },
    {
      title: "마지막 1점",
      body: "정복으로 마지막 점수를 만들려면 그 턴에 모든 전장에서 이미 점수를 냈어야 합니다. 아니면 점수 대신 카드 1장을 뽑습니다. 점거로는 조건 없이 마지막 점수를 낼 수 있습니다.",
    },
  ],
};

/* ── 자주 하는 실수 ──────────────────────────────────────── */

export interface GuideMistake {
  title: string;
  body: string;
}

export const MISTAKES: GuideMistake[] = [
  {
    title: "8점을 채우면 바로 이기는 줄 안다",
    body: "점수는 정리 단계에서 확인하고, 상대보다 많아야 이깁니다. 7점에서 정복으로 마지막 점수를 만들려면 그 턴에 모든 전장에서 점수를 냈어야 하고, 아니면 점수 대신 카드 1장을 뽑습니다.",
  },
  {
    title: "방금 낸 유닛으로 바로 이동한다",
    body: "유닛은 탈진한 채로 나오고, 이동하려면 유닛을 탈진시켜야 합니다. 그래서 낸 직후에는 이동할 수 없습니다. 다음 턴 각성 뒤에 움직이거나, 가속을 붙여 준비 상태로 냅니다.",
  },
  {
    title: "에너지를 아껴 두면 다음 턴에 쓴다고 생각한다",
    body: "에너지와 힘은 주요 단계가 시작될 때와 턴이 끝날 때 비워집니다. 룬은 다음 턴 각성에 다시 서니, 그때 필요한 만큼 새로 만들면 됩니다.",
  },
  {
    title: "결전에서 아무 주문이나 쓴다",
    body: "결전과 전투 중에는 Action이나 Reaction이 붙은 카드만 쓸 수 있습니다. 표기가 없는 주문은 내 주요 단계에서만 낼 수 있습니다.",
  },
  {
    title: "유닛만 모으고 전장을 비워 둔다",
    body: "점수는 지키는 전장에서 나옵니다. 유닛을 기지에 쌓아 두면 상대가 전장을 가져가고, 다음 턴 상대가 점거로 점수를 얻습니다.",
  },
];

/* ── 다음에 할 것 ────────────────────────────────────────── */

export interface GuideNextStep {
  href: string;
  label: string;
  desc: string;
}

export const NEXT_STEPS: GuideNextStep[] = [
  { href: "/tiers", label: "2탄 1티어 덱", desc: "지금 이기는 덱부터 훑어보기" },
  { href: "/sim/deck", label: "덱 시뮬레이터", desc: "전설 고르고 40장 맞춰 보기" },
  { href: "/sim/spiritforged", label: "2탄 팩 까보기", desc: "카드 없이 뽑기부터" },
  { href: "/shops", label: "주변 매장", desc: "실제로 해 볼 곳 찾기" },
];

/** 자주 보는 키워드 — 용어집에서 이 항목만 골라 보여 준다. */
export const KEYWORD_NAMES = [
  "Accelerate",
  "Action",
  "Reaction",
  "Hidden",
  "Ganking",
  "Legion",
  "Mighty",
  "Deathknell",
];

/** 여섯 영역의 플레이 성향 — 한국어 원문. */
export const DOMAIN_TRAITS: Record<string, string> = {
  fury: "빠른 유닛과 직접 피해로 초반부터 누릅니다. 판이 길어지면 힘들어집니다.",
  calm: "룬을 늘리고 큰 유닛을 꺼냅니다. 후반에 힘이 실리는 쪽입니다.",
  mind: "카드를 뽑고 상대 손을 읽습니다. 반응 카드가 많습니다.",
  body: "유닛을 밀어 넣고 전장을 몸으로 지킵니다. 이동과 방어에 강합니다.",
  chaos: "무작위 효과와 과감한 카드가 많습니다. 잘 풀리면 판을 뒤집습니다.",
  order: "토큰을 만들고 여러 유닛을 한꺼번에 키웁니다. 수로 밀어붙입니다.",
};

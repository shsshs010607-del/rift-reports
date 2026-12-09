import type { GuideSection } from "@/content/beginner-guide";

/**
 * 초보자 가이드 영문판 — `beginner-guide.ts` 와 같은 구조.
 * 규칙 요약은 공식 영문 Core Rules 용어를 따른다.
 */

export const GAME_GOAL_EN = {
  headline: "Score 8 points first to win",
  detail:
    "You score by conquering or holding battlefields. 1v1 is first to 8 points; 2v2 is first to 11. If your final point would come from Conquer, you must already have scored every other battlefield that turn — otherwise draw a card instead.",
};

export const COMPONENTS_EN: { name: string; desc: string }[] = [
  { name: "1 champion legend", desc: "Sets your deck's domain identity. It stays in the Legend zone all game." },
  { name: "39-card main deck", desc: "Units, gear and spells — at most 3 of any name, following your domain identity." },
  { name: "1 chosen champion", desc: "A champion unit with the same champion tag as your legend. It starts in the Champion zone." },
  { name: "Exactly 12 runes", desc: "Runes matching your legend's domains, shuffled separately from the main deck." },
  {
    name: "3 battlefields",
    desc: "Included in the deck (no duplicate names). In 1v1 one is picked at random at setup, so two battlefields are played — one from each player.",
  },
];

export const SETUP_SECTION_EN: GuideSection = {
  id: "setup",
  title: "Setting up",
  steps: [
    { title: "1. Place your legend", body: "Put your champion legend in the Legend zone." },
    { title: "2. Place your chosen champion", body: "Put your chosen champion in the Champion zone." },
    {
      title: "3. Set up battlefields",
      body: "In 1v1 each player reveals one of their three battlefields at random (the other two sit out). Together they form the two battlefields in play.",
    },
    { title: "4. Shuffle", body: "Shuffle your main deck and rune deck separately and place them in their zones." },
    {
      title: "5. Decide first player",
      body: "Choose the first player at random. The other player goes second.",
      tip: "In 1v1 the second player channels one extra rune in their first Channel phase.",
    },
    { title: "6. Draw four", body: "Each player draws four cards." },
    {
      title: "7. Mulligan",
      body: "In turn order, set aside up to two cards from your hand, draw that many, then recycle the set-aside cards into your main deck and shuffle.",
      tip: "Don't be shy about swapping two cards with a clunky hand.",
    },
  ],
};

export const TURN_PHASES_EN: { phase: string; short: string; detail: string }[] = [
  {
    phase: "Awaken",
    short: "Awaken",
    detail: "Ready all of your readyable game objects you control — exhausted units, runes and gear stand back up.",
  },
  {
    phase: "Beginning · Hold",
    short: "Holding",
    detail: "At the start of your turn, score 1 for each battlefield you control (Hold). In team play you cannot score a battlefield your ally already holds this turn.",
  },
  {
    phase: "Channel",
    short: "Channel",
    detail: "Channel two runes from your rune deck. You cannot channel past 12. Runes enter ready.",
  },
  {
    phase: "Draw",
    short: "Draw",
    detail: "Draw one card. If your deck is empty, Burn Out: recycle and shuffle the trash into your deck, give one opponent 1 point, then draw. Your rune pool empties at the end of this phase.",
  },
  {
    phase: "Action",
    short: "Action",
    detail: "No fixed structure. Play cards, use abilities, move units, start combats — as much as you want. Only you act on your turn (a neutral open state).",
  },
  {
    phase: "End",
    short: "End",
    detail: "Resolve end-of-turn effects → cleanup (heal all unit damage) → expire 'this turn' effects, empty leftover energy and power → pass the turn.",
  },
];

export const RESOURCES_SECTION_EN: GuideSection = {
  id: "resources",
  title: "Resources — energy and power",
  intro: "The number at the top left of a cost is energy; the coloured symbol below it is power. Both come from runes.",
  steps: [
    {
      title: "Energy",
      body: "Pays the numeric cost. It has no domain. Exhaust a rune to make 1 energy.",
    },
    {
      title: "Power",
      body: "Pays coloured symbols. It has a domain. Recycle a rune to make 1 power of that rune's domain — exhausted runes can be recycled too.",
      tip: "One rune can give both in the same turn: exhaust it for 1 energy and recycle it for 1 power.",
    },
    {
      title: "Your rune pool empties",
      body: "Energy and power you make are lost at the end of the Draw phase and at end of turn. Make them when you need them.",
    },
    {
      title: "Accelerate",
      body: "Pay an extra 1 energy plus 1 power of the unit's domain to have the unit enter ready instead of exhausted.",
    },
  ],
};

export const COMBAT_SECTION_EN: GuideSection = {
  id: "combat",
  title: "Movement, combat and showdowns",
  steps: [
    {
      title: "Standard move",
      body: "In your main phase, exhaust a unit to move it base↔battlefield. You can move several units to the same destination together (they all exhaust). Exhausted units cannot make a standard move.",
    },
    {
      title: "Showdown",
      body: "Moving to an empty battlefield to contest control opens a showdown. Players alternate playing cards and abilities with Action/Reaction. It ends when everyone passes.",
    },
    {
      title: "Combat",
      body: "Combat happens when units of two different players are at the same battlefield, and includes a showdown. Each side assigns damage equal to the total Might of the opposing units.",
    },
    {
      title: "Damage and kills",
      body: "A unit with damage at or above its Might is killed. Damage is healed at the end of each combat and each turn.",
    },
    {
      title: "Ties",
      body: "If both sides' units die, or both sides survive, it is a tie. The attacker is recalled and the defender keeps control (no points).",
    },
  ],
};

export const SCORING_SECTION_EN: GuideSection = {
  id: "scoring",
  title: "Scoring",
  steps: [
    {
      title: "Conquer",
      body: "Score 1 when you gain control of a battlefield you did not control and have not scored this turn.",
    },
    {
      title: "Hold",
      body: "Score 1 for each battlefield you control at the start of your turn (automatic in the Beginning phase).",
    },
    {
      title: "The final point",
      body: "To win with a Conquer point, you must already have scored every other battlefield that turn — otherwise draw a card instead. A Hold point can win the game directly.",
    },
  ],
};

export const FIRST_GAME_TIPS_EN: string[] = [
  "Read your legend's ability and domains first — the whole deck's direction comes from there.",
  "You gain two runes a turn. Early resources are tight, so keep your curve low.",
  "Points come from battlefields. Hoarding units while giving up battlefields loses games.",
  "'This turn' buffs and damage disappear at end of turn — factor that in.",
  "Cards without Action/Reaction can only be played in your main phase, outside showdowns and combat.",
];

/** 컴포넌트 안 문구 */
export const GUIDE_UI_EN = {
  domainTraits: {
    fury: "Aggressive and bursty. Fast units, direct damage, Might spikes — short-game aggro.",
    calm: "Growth and resources. Energy acceleration, big units, healing — a long game.",
    mind: "Information and card advantage. Draw, Vision/Predict, reactions — control that reads the opponent.",
    body: "Combat and ground. Movement, conquest, shields — pressure pushed with bodies.",
    chaos: "Wild and random. High-risk, high-reward effects that flip the board.",
    order: "Discipline and legions. Tokens, mass buffs, formations — numbers that overwhelm.",
  } as Record<string, string>,
  boardZones: [
    {
      name: "Base",
      desc: "Your safe zone for units and gear. No combat, and opponents cannot put anything there. Channelled runes and your rune pool live here.",
    },
    {
      name: "Battlefield zone",
      desc: "The shared middle. Conquer or hold the battlefields here to score. In 1v1 there are two battlefields, one from each player's set of three.",
    },
    { name: "Battlefield", desc: "Each one is a Location. Move units base↔battlefield to contest control." },
    {
      name: "Facedown zone",
      desc: "A hidden slot attached to each battlefield. Only the player controlling it can hide one card face down; it is lost when control changes.",
    },
    { name: "Legend zone", desc: "Where your champion legend sits — fixed for the whole game." },
  ],
  offBoardZones: [
    { name: "Champion zone", desc: "Where your chosen champion starts; you play it from here like a normal card." },
    { name: "Main deck / rune deck", desc: "Shuffled separately and placed face down. Cards come from the main deck, resources from the rune deck." },
    { name: "Hand", desc: "Your drawn cards. Only you see them." },
    { name: "Trash", desc: "Where killed, discarded and spent cards go. One per player." },
    { name: "Banishment", desc: "Cards removed from the game by banish effects — harder to get back than the trash." },
    { name: "Chain", desc: "Where played cards and skills wait to resolve; the last one resolves first." },
  ],
  diagramIntro: "Players sit opposite each other and share the battlefield zone in the middle. Each spreads their own zones above and below it. (You are viewing from your side.)",
  opponent: "Opponent's side",
  opponentSub: "Legend · Champion · Base · decks · hand · trash",
  battlefieldZone: "⚔ Battlefield zone · shared (2 in 1v1)",
  battlefieldSlots: ["Battlefield A", "Battlefield B"],
  battlefieldSlotSub: "Conquer · combat · 1 facedown",
  myBase: "🟢 My base",
  myBaseSub: "Play and ready units and gear (safe, no combat) · rune pool",
  legendSlot: "Legend zone",
  legendSlotSub: "Legend fixed",
  championSlot: "Champion zone",
  championSlotSub: "Chosen champion starts",
  deckSlot: "Deck · trash",
  deckSlotSub: "Main/rune deck · banishment · hand",
  theBoard: "On the board",
  nonBoard: "Off the board",
  sections: {
    goal: "Goal",
    components: "What you need",
    domains: "The six domains",
    zones: "Board zones — where cards go",
    setup: "Setting up",
    turn: "Turn order",
    resources: "Resources",
    combat: "Movement & combat",
    scoring: "Scoring",
    keywords: "Common keywords",
    tips: "First-game tips",
  },
  buyCards: "Buy cards",
  buyCardsSub: "Find a store that carries Riftbound",
  store: "Stores",
  exampleCard: "Example",
  costLabel: "cost",
  costNote:
    "Top-left number = energy cost; the coloured symbol below it = power cost; bottom-right = domain.",
  allGlossary: "Open the full glossary →",
};

import type { GuideSection, GuideMistake, GuideNextStep, TurnPhase } from "@/content/beginner-guide";

/**
 * 초보자 가이드 영문판 — `beginner-guide.ts` 와 같은 구조.
 * 규칙 요약은 공식 영문 Core Rules(2026-10-09) 용어를 따른다.
 */

export const GAME_GOAL_EN = {
  headline: "Score 8 points first to win",
  detail:
    "A duel is first to 8 points; 2v2 is first to 11. Nearly every point comes from a battlefield. When a cleanup happens and you have at least 8 points with more than your opponent, the game ends.",
  note: "Hitting 8 does not end it on the spot. Points are checked in a cleanup, and if your opponent ties you there, you have to pull ahead again.",
  ways: [
    {
      label: "Hold",
      en: "Hold",
      tag: "The usual finish",
      body: "1 point for each battlefield you control when your turn begins. It comes in automatically in the Beginning phase.",
    },
    {
      label: "Conquer",
      en: "Conquer",
      tag: "The final point has a catch",
      body: "1 point when you take a battlefield you have not scored this turn. Taking your final point this way has a condition.",
    },
    {
      label: "Card effect",
      en: "Card effect",
      tag: "No restriction",
      body: "Points a card tells you to gain are not subject to the final-point rule.",
    },
  ],
  lastPoint: {
    title: "The last point works differently",
    body: "To take the final point by conquering, you must already have scored every battlefield this turn. Otherwise you draw a card instead. Hold points and card effects have no such condition.",
    example:
      "You start a turn on 6 points. You hold a battlefield, so the Beginning phase takes you to 7. If you conquer the other battlefield that same turn, you have scored both battlefields this turn and win on 8. If you only take one, you draw a card instead of scoring the final point.",
  },
};

export const DECK_TOTAL_EN = {
  value: "56 cards",
  caption: "1 legend + 1 champion + 39 main + 12 runes + 3 battlefields",
  sideboard:
    "In tournaments you register a sideboard of 0 to 10 cards. The July 2026 tournament rules update raised the cap from 8 to 10.",
};

export const DECK_RULES_EN: string[] = [
  "Up to 3 copies of any one card name across your main deck and sideboard.",
  "Every main deck card must fit your legend's domain identity. A two-domain card needs a legend that has both domains.",
  "In tournaments the main deck is exactly 40 cards, including the chosen champion.",
  "The sideboard swaps one for one with the main deck between games. You cannot use it in the first game.",
];

export const SETUP_SECTION_EN: GuideSection = {
  id: "setup",
  title: "Setting up",
  intro: "Two players sit opposite each other, lay out their decks and put the battlefields in the middle. That is the whole setup.",
  steps: [
    {
      title: "Place your legend and champion",
      body: "Put your champion legend in the Legend zone and your chosen champion in the Champion zone.",
    },
    {
      title: "Pick battlefields",
      body: "In a duel each player picks one of their three battlefields at random and places it in the middle. The other two sit out this game.",
    },
    {
      title: "Shuffle",
      body: "Shuffle the main deck and the rune deck separately and place each face down in its zone.",
    },
    {
      title: "Decide who goes first",
      body: "Use any fair random method.",
      tip: "The player going second channels one extra rune in their first Channel phase.",
    },
    {
      title: "Draw four",
      body: "Each player draws four cards.",
    },
    {
      title: "Mulligan",
      body: "In turn order, set aside up to two cards from your hand, draw that many, then shuffle the set-aside cards back into your main deck.",
      tip: "Swap two without hesitating if your hand does not work. A slow start hands your opponent points.",
    },
  ],
};

export const TURN_PHASES_EN: TurnPhase[] = [
  {
    phase: "Awaken",
    short: "Awaken",
    mode: "auto",
    detail: "Ready every exhausted unit, rune and gear you control. There is nothing to choose here.",
  },
  {
    phase: "Beginning",
    short: "Beginning",
    mode: "auto",
    detail: "Resolve start-of-turn effects, then score 1 for each battlefield you control. Hold points come in here.",
    tip: "Hold points arrive on their own in this phase. That is why holding a battlefield through your opponent's turn matters.",
  },
  {
    phase: "Channel",
    short: "Channel",
    mode: "auto",
    detail: "Channel two runes from your rune deck and put them in ready. With 12 runes in the deck, they are all out by turn six.",
    tip: "The player going second channels one extra rune the first time.",
  },
  {
    phase: "Draw",
    short: "Draw",
    mode: "auto",
    detail: "Draw one card. If your main deck is empty, shuffle your trash into a new deck, give an opponent 1 point, then draw (Burn Out).",
  },
  {
    phase: "Main",
    short: "Main",
    mode: "choose",
    detail:
      "Do whatever you like: play cards, use abilities, move units, start combats, as many times as you can pay for. Any energy and power left over are emptied when this phase begins.",
    tip: "Only you act on your turn, but once a showdown or combat opens your opponent can play Action and Reaction cards too.",
  },
  {
    phase: "Ending",
    short: "Ending",
    mode: "auto",
    detail:
      "Resolve end-of-turn effects, heal all unit damage, erase 'this turn' effects and empty your rune pool. Then the next player takes their turn.",
  },
];

export const RESOURCES_SECTION_EN: GuideSection = {
  id: "resources",
  title: "Resources: energy and power",
  intro: "The number at the top left of a cost is energy; the coloured symbol below it is power. Both come from runes.",
  steps: [
    {
      title: "Energy: exhaust a rune",
      body: "Exhaust a rune (turn it sideways) to add 1 energy to your rune pool. Energy has no domain, so any rune pays numeric costs.",
    },
    {
      title: "Power: recycle a rune",
      body: "Recycle a rune (put it at the bottom of the rune deck) to add 1 power of that rune's domain. Coloured symbols are paid with power of their own domain, and a rune that is already exhausted can still be recycled.",
      tip: "One rune can give both in the same turn: exhaust it for 1 energy, then recycle it for 1 power.",
    },
    {
      title: "It resets every turn",
      body: "Energy and power you make are emptied when the Main phase begins and again at end of turn. Nothing carries over.",
    },
    {
      title: "Accelerate",
      body: "Pay an extra 1 energy plus 1 power of the unit's domain to have the unit enter ready instead of exhausted. Units normally enter exhausted.",
    },
  ],
};

/** Rune payment diagram copy. `{energy}` `{power}` `{rest}` `{domain}` are filled at render time. */
export const RESOURCE_UI_EN = {
  runeTitle: "One rune, both resources",
  runeLead: "You channel two runes a turn. Exhaust a rune and then recycle it to take both resources from the one card.",
  exhaustLabel: "Exhaust",
  exhaustGloss: "",
  exhaustHow: "turn it sideways",
  exhaustResult: "1 energy",
  exhaustNote: "It readies again in your next Awaken phase, as often as you like.",
  recycleLabel: "Recycle",
  recycleGloss: "",
  recycleHow: "put it at the bottom of the rune deck",
  recycleResult: "1 {domain} power",
  recycleNote: "It goes back into the rune deck and is out of reach for a while.",
  exampleLabel: "Worked example",
  exampleCost: "{energy} energy + {power} {domain} power",
  exampleChips: ["exhaust all {energy} → {energy} energy", "recycle {power} of them → {power} {domain} power"],
  exampleLine:
    "You channel two runes a turn, so {energy} runes is your third turn. That turn you pay {energy} energy and {power} {domain} power and play the card.",
  exampleNote:
    "The {rest} runes you only exhausted ready again next turn; the one you recycled is back in the rune deck.",
};

export const COMBAT_SECTION_EN: GuideSection = {
  id: "combat",
  title: "Movement, combat and showdowns",
  steps: [
    {
      title: "Standard move",
      body: "In your Main phase, exhaust a unit to move it between your base and a battlefield. You can move several units to the same place at once. Exhausted units cannot move.",
    },
    {
      title: "Showdown",
      body: "Moving a unit to an empty battlefield opens a showdown. Only cards and abilities with Action or Reaction can be played, alternating players, until both pass.",
    },
    {
      title: "Combat",
      body: "Combat happens when units of two different players are at the same battlefield, and it includes a showdown. Each side deals damage equal to the total Might of the opposing units, split among them as they choose.",
    },
    {
      title: "Damage and kills",
      body: "A unit with damage at or above its Might is killed. Damage is healed at the end of combat and at the end of every turn.",
    },
    {
      title: "Ties",
      body: "If all units on both sides die, or all survive, it is a tie. The attacking units return to base and the defender keeps the battlefield. No points are scored.",
    },
  ],
};

export const SCORING_SECTION_EN: GuideSection = {
  id: "scoring",
  title: "Points come in two ways",
  steps: [
    {
      title: "Once per battlefield per turn",
      body: "Each battlefield pays each player at most 1 point per turn, whether by Hold or Conquer.",
    },
    {
      title: "Conquer is immediate",
      body: "Take control of a battlefield you have not scored this turn and 1 point comes in right away.",
    },
    {
      title: "Hold arrives next turn",
      body: "If you still control a battlefield when your next turn begins, the Beginning phase gives you 1 point. That is why surviving your opponent's turn matters.",
      tip: "A battlefield you conquered still pays a Hold point next turn if you keep it.",
    },
    {
      title: "The final point",
      body: "To make the last point by conquering, you must already have scored every battlefield this turn, or you draw a card instead. A Hold point wins with no condition.",
    },
  ],
};

export const MISTAKES_EN: GuideMistake[] = [
  {
    title: "Thinking 8 points wins immediately",
    body: "Points are checked in a cleanup and you need more than your opponent. At 7, a conquer only takes you to 8 if you have scored every battlefield this turn; otherwise you draw a card.",
  },
  {
    title: "Moving a unit the turn you play it",
    body: "Units enter exhausted, and moving exhausts them. So a unit you just played cannot move. Wait for your next Awaken, or use Accelerate to have it enter ready.",
  },
  {
    title: "Saving energy for next turn",
    body: "Energy and power are emptied when the Main phase begins and at end of turn. Runes ready again in your next Awaken, so make what you need then.",
  },
  {
    title: "Playing any spell during a showdown",
    body: "During showdowns and combat only cards with Action or Reaction can be played. Spells without those keywords are for your Main phase.",
  },
  {
    title: "Stacking units at base and leaving battlefields empty",
    body: "Points come from battlefields you hold. Hoarding units at base lets your opponent take battlefields and score Hold points on their turn.",
  },
];

export const NEXT_STEPS_EN: GuideNextStep[] = [
  { href: "/tiers", label: "Set 2 tier list", desc: "Start from the decks that win" },
  { href: "/sim/deck", label: "Deck builder", desc: "Pick a legend, build 40 cards" },
  { href: "/sim/spiritforged", label: "Open set 2 packs", desc: "Practise pulls without cards" },
  { href: "/shops", label: "Local stores", desc: "Find somewhere to play" },
];

/** 컴포넌트 안 문구 */
export const GUIDE_UI_EN = {
  domainTraits: {
    fury: "Fast units and direct damage that press early. It runs out of steam in a long game.",
    calm: "Ramps runes and drops big units. The deck that wins late.",
    mind: "Draws cards and reads the opponent's hand. Plenty of reaction cards.",
    body: "Pushes units into battlefields and holds them with bodies. Strong at moving and defending.",
    chaos: "Random effects and swingy cards. When it lands, it flips the board.",
    order: "Makes tokens and buffs many units at once. Wins with numbers.",
  } as Record<string, string>,
  boardZones: [
    {
      name: "Base",
      desc: "Your safe zone for units and gear. No combat, and opponents cannot put anything there. Channelled runes and your rune pool live here.",
    },
    {
      name: "Battlefield zone",
      desc: "The shared middle. Conquer or hold the battlefields here to score. A duel has two battlefields, one from each player's set of three.",
    },
    { name: "Battlefield", desc: "Each one is a location. Move units between your base and a battlefield to contest control." },
    {
      name: "Facedown zone",
      desc: "A hidden slot attached to each battlefield. Only the player controlling it can hide one card face down; it is lost when control changes.",
    },
    { name: "Legend zone", desc: "Where your champion legend sits, fixed for the whole game." },
  ],
  offBoardZones: [
    { name: "Champion zone", desc: "Where your chosen champion starts; you play it from here like a normal card." },
    { name: "Main deck / rune deck", desc: "Shuffled separately and placed face down. Cards come from the main deck, resources from the rune deck." },
    { name: "Hand", desc: "Your drawn cards. Only you see them." },
    { name: "Trash", desc: "Where killed, discarded and spent cards go. One per player." },
    { name: "Banishment", desc: "Cards removed from the game by banish effects, harder to get back than the trash." },
    { name: "Chain", desc: "Where played cards and skills wait to resolve; the last one resolves first." },
  ],
  diagramIntro:
    "Players sit opposite each other and share the battlefield zone in the middle. Each spreads their own zones above and below it. (You are viewing from your side.)",
  opponent: "Opponent's side",
  opponentSub: "Legend · Champion · Base · decks · hand · trash",
  battlefieldZone: "Battlefield zone · shared (2 in a duel)",
  battlefieldSlots: ["Battlefield A", "Battlefield B"],
  battlefieldSlotSub: "Conquer · combat · 1 facedown",
  myBase: "My base",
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
    goal: "How you win",
    deck: "Deck building",
    setup: "Setting up",
    turn: "Turn order",
    resources: "Resources",
    combat: "Movement & combat",
    scoring: "Scoring",
    board: "Board zones",
    domains: "The six domains",
    keywords: "Keywords you will see",
    mistakes: "Five common mistakes",
    next: "What to do next",
  },
  deckTitle: "A deck is 56 cards",
  deckLead: "Five piles, and each one has a fixed size. Build to these numbers and your deck is legal.",
  deckTotal: "Total",
  deckRules: "Rules that catch people out",
  sideboardLabel: "Sideboard",
  scoreTitle: "8 points, and the last one is different",
  scorePips: "points",
  scorePipNote: "Checked in a cleanup",
  lastPointLabel: "Final point",
  turnLead: "One turn runs in the same order every time. Tap a step to see what happens.",
  turnFlowNote: "ABCD before you act: Awaken, Beginning, Channel, Draw, then Main, then Ending.",
  mistakesLead: "Everyone hits at least one of these in their first games.",
  keywordsNote: "Tap a keyword to open the full glossary.",
  quickStart: "No cards yet?",
  exampleCard: "Example",
};

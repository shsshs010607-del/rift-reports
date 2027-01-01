import type { Lang } from "@/lib/i18n";

/**
 * 리포트 영문 표기.
 *
 * 리포트 본문과 제목은 Supabase `reports` 테이블의 한국어 한 벌뿐이다(영문 컬럼 없음).
 * 그래서 /en 에서는 slug 별 영문 제목·요약을 여기서 붙인다. 이 표에 없는 새 글은
 * 빈 placeholder 대신 한국어 원문 제목·요약을 그대로 쓰고, 본문이 한국어라는 사실을
 * 화면에 밝힌다. 새 글을 발행하면 이 표에 한 줄 추가하면 된다.
 */

/** 태그 한글 → 영문 */
export const REPORT_TAG_EN: Record<string, string> = {
  메타: "Meta",
  메타분석: "Meta report",
  대회: "Event",
  전략: "Strategy",
  덱빌딩: "Deck building",
  공지: "Notice",
  리뷰: "Review",
  가이드: "Guide",
  시세: "Prices",
  소식: "News",
};

export const REPORT_EN: Record<string, { title: string; excerpt?: string }> = {
  "riftbound-2027-tournament-newbie-guide": {
    title: "Riftbound tournaments in 2027: structure, LP tiers and tokens",
    excerpt:
      "How the 2027 Riftbound tournament ladder works, the two store-level tracks, and what LP tiers and tokens are.",
  },
  "spiritforged-irelia-draven-counter-guide": {
    title: "Irelia and Draven in Spiritforged: when to cut and what to sideboard",
    excerpt:
      "Cutting points and sideboard cards against the four Irelia and six Draven decks among 36 Spiritforged lists. Legend exhaustion, Calm rune timing and battlefields, checked against the official card text.",
  },
  "spiritforged-weekone-side": {
    title: "Beating Kai'Sa: sideboard picks for Spiritforged week one",
    excerpt:
      "Kai'Sa still looks like the deck to beat, so here is the sideboard plan: which cards stop her rune engine, what comes in against gear decks, and the eight-card side I would register.",
  },
  "spiritforged-kr-preview": {
    title: "Spiritforged lands in Korea on Dec 11 with seven cards banned",
    excerpt:
      "Seven cards are banned from day one in Korea, so the early Draven meta never happens here. I put the Korea Major numbers next to the new set to sketch the first week.",
  },
  "origins-korea-major-recap": {
    title: "Origins Korea Major top eight: five Kai'Sas and champion Annie",
    excerpt:
      "536 players and 11 rounds of Swiss. Kai'Sa held five of the eight playoff spots, but Annie won the final in three games. Results and field data.",
  },
  "store-tournament-checklist": {
    title: "Your first store event: deck checks and judging calls to know",
    excerpt:
      "Losing to a rules slip after building the deck is the worst feeling. What differs between Nexus Night and store qualifiers, how deck checks work, and the calls that come up most.",
  },
  "origins-meta-report": {
    title: "Origins S and A tier decks: where they score and where to block",
    excerpt:
      "A tier list only tells you a deck is strong. I went through the S and A decks card by card to find what to block and where they stall.",
  },
  "battlefield-timing": {
    title: "Conquer, hold and showdown: when points score and who retreats first",
    excerpt:
      "Eight-point games turn on order more than damage. When hold and conquer score, and who should back off first in a showdown, using real battlefield cards.",
  },
  "deck-building-basics": {
    title: "Building a Riftbound deck starts with runes, battlefields and domain",
    excerpt:
      "Pick cards first and you fill 39 slots fast, then lose the board by turn three. Runes, battlefields and domain identity come first.",
  },
  "riftbound-origin-kr-op-notice": {
    title: "Riftbound Origins launch and the Korean event season",
    excerpt:
      "From the Sept 18 launch to the December Korea Major: Nexus Nights, store qualifiers and open qualifier dates in one place.",
  },
  "spiritforged-day-one-buying": {
    title: "Spiritforged tomorrow: buy a box or singles?",
    excerpt:
      "What to buy and build first on Spiritforged day one: the expected value of a carton, the odds of finishing a deck, and decks you can run on a set budget.",
  },
  "spiritforged-day-one-legends": {
    title: "Twelve new legends, and what to bring to a store event this weekend",
    excerpt:
      "On release day: which of the twelve new legends are worth sleeving up this weekend, how Origins decks hold up with Spiritforged cards, and what the legends cost.",
  },
  "spiritforged-origins-swaps": {
    title: "Keep your Origins deck, add a few Spiritforged cards for the weekend",
    excerpt:
      "Second weekend of Spiritforged. Leave the 39 Origins cards alone and slot in a few on-colour Spiritforged cards — Kai'Sa, Annie, Master Yi and more.",
  },
  "atlanta-rq-sideboard": {
    title: "Spiritforged sideboard under the old eight-card rule: builds and swaps",
    excerpt:
      "In the Spiritforged meta the sideboard starts with gear removal and reaction cards. An eight-card build that costs 2,400 won at Korean shops, plus swaps by matchup.",
  },
  "spiritforged-low-rarity-keepers": {
    title: "Spiritforged commons and uncommons still in top eights at set five",
    excerpt:
      "109 of the 124 Spiritforged commons and uncommons are 300 won at Korean shops. These are the low-rarity cards still in top-eight lists in set five, with Korean prices.",
  },
  "legacy-price-shift-spiritforged": {
    title: "Korean Spiritforged singles: half of the base set at 300 won",
    excerpt:
      "Riot posted the Legacy store raffle schedule, so I repriced Spiritforged singles at Korean shops: half of the base set is 300 won, and only a handful pass 10,000 won.",
  },
  "spiritforged-battlefield-picks": {
    title: "Picking three battlefields in Spiritforged: rules and deck choices",
    excerpt:
      "Three battlefield slots are not one good pick. In 1v1 one of three comes up at random, and in best-of-three you choose first and still get a random one later. What the top decks pick and why.",
  },
  "spiritforged-rune-splits": {
    title: "Spiritforged rune splits: 7/5 in eight decks, 11/1 in one",
    excerpt:
      "Twelve runes usually go six and six across two domains, but among 36 tournament decks in the Spiritforged meta the split was 7/5 in eight decks, 8/4 in two and 11/1 in one.",
  },
  "spiritforged-gear-removal": {
    title: "Cards that stop a kill in Spiritforged: insurance, reactions, combat",
    excerpt:
      "You throw Hextech Ray at a 3-might unit and Guardian Angel tears instead, Zhonya's Hourglass flips, and Not So Fast cuts the spell. The cards that break a kill in Spiritforged come in three groups: insurance planted ahead of time, reaction cards from hand, and cards that change combat math. What each one stops and how to play around it.",
  },
  "spiritforged-final-point": {
    title: "At 7 points or more, conquering only scores on one condition",
    excerpt:
      "In a 1v1 game to 8 points, once you are at 7 or more, conquering only scores if you already scored from every battlefield this turn. Take one battlefield at 7 and you draw a card instead. How to finish by holding, the order for taking two battlefields in one turn, and the Spiritforged cards that score outside conquer.",
  },
  "spiritforged-deck-costs": {
    title: "Spiritforged deck costs at Korean shops: 67,800 to 360,900 won",
    excerpt:
      "We priced 36 Spiritforged tournament decks at Kindleshop (tcgrift.com) on December 20. A 56-card deck built from base printings runs from 67,800 to 360,900 won. Most of the cost sits in a few epics and rares, and 24 of the 36 decks need at least one out-of-stock card. Plus this week's domestic price moves and TCGplayer reference values.",
  },
  "spiritforged-opening-turns": {
    title: "Spiritforged chosen champions: 28 picks and how each turn plays",
    excerpt:
      "We went through the decklists of 36 Spiritforged tournament decks. Twenty-eight chosen champions showed up, and with two runes on the first turn only Teemo, Scout (2 cost) can be played by the player going first. Three-drops arrive on turn one going second, four-drops on turn two and five-drops on turn three. Two-cost cards make up 42.1% of the main decks, and here is how exhausting and recycling runes sets the curve.",
  },
  "spiritforged-draven-irelia-core": {
    title: "Common cards in Spiritforged decks: 13 for Draven, 11 for Irelia",
    excerpt:
      "We compared the 39-card main decks of the six Draven decks and the four Irelia decks among 36 Spiritforged tournament decks. Every Draven deck played the same 13 card types, filling 28 to 32 slots, and every Irelia deck played the same 11, filling 26 to 30. Here is what goes into the remaining slots and where two nearly identical decks diverge.",
  },
  "spiritforged-store-qualifier-bye": {
    title: "Store qualifier wins at 10 Korean stores grant a Korea Major round-one bye",
    excerpt:
      "Riot Games announced on December 22 a pilot that gives a round-one bye at the next Korea Major to winners of store qualifiers at 10 designated stores. Each of those qualifiers can seat up to 64 players. Here is the store list, the schedules already posted, the Long Sword and Guardian Angel promos for Top 32 and Top 8, and the conditions players need to know.",
  },
  "spiritforged-open-runes-guide": {
    title: "Reading open runes: response cards by domain in Spiritforged",
    excerpt:
      "The colours and number of open runes say more than the units on the battlefield. Built from the decks that showed up in 36 Spiritforged tournament lists, this guide covers the reactions, actions and sideboard cards to watch for in each domain, from Calm and Chaos to Fury, Body, Order and Mind.",
  },
  "spiritforged-store-qualifier-mistakes": {
    title: "Five rule mistakes to avoid at a Spiritforged store qualifier",
    excerpt:
      "Plenty of store qualifier matches are lost before the first game even starts. This guide goes through the official tournament rules and Korea's ban list: how decklists are submitted and locked, the seven banned cards, resetting your deck and sideboard between rounds, when a moved unit cannot be taken back, and why sideboard notes have to go away once you draw your first hand.",
  },
};

type Reportish = { slug: string; title: string; excerpt?: string | null; tag?: string | null };

/** 태그 표시 — /en 에서는 영문, 모르는 태그는 원문 유지 */
export function reportTag(tag: string | null | undefined, lang: Lang): string | null {
  if (!tag) return null;
  if (lang === "ko") return tag;
  return REPORT_TAG_EN[tag] ?? tag;
}

/** 제목 — /en 은 매핑, 없으면 한국어 원문 제목(빈 placeholder 제목을 만들지 않는다) */
export function reportTitle(report: Reportish, lang: Lang): string {
  if (lang === "ko") return report.title;
  return REPORT_EN[report.slug]?.title ?? report.title;
}

/** 요약 — /en 은 매핑, 없으면 한국어 원문 요약(본문이 한국어라는 안내는 화면에서 따로 한 번만 한다) */
export function reportExcerpt(report: Reportish, lang: Lang): string | null {
  if (lang === "ko") return report.excerpt ?? null;
  return REPORT_EN[report.slug]?.excerpt ?? report.excerpt ?? null;
}

/** 매핑에 없는 글 — /en 에서 본문이 한국어임을 알리는 문구 */
export function reportNeedsKoreanNotice(report: Reportish, lang: Lang): boolean {
  return lang === "en" && !REPORT_EN[report.slug];
}

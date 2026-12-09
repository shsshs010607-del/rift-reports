import type { Lang } from "@/lib/i18n";

/**
 * 리포트 영문 표기.
 *
 * 리포트 본문과 제목은 Supabase `reports` 테이블의 한국어 한 벌뿐이다(영문 컬럼 없음).
 * 그래서 /en 에서 한국어 제목이 그대로 새어 나가지 않도록 slug 별 영문 제목·요약을
 * 여기서 붙인다. 여기에 없는 새 글은 태그 영문 + 안내 문구로 대체하고, 본문이
 * 한국어라는 사실을 화면에 밝힌다. 새 글을 발행하면 이 표에 한 줄 추가하면 된다.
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
  "spiritforged-weekone-side": {
    title: "Beating Kai'Sa: sideboard picks for Spiritforged week one",
    excerpt:
      "Kai'Sa still looks like the deck to beat, so here is the sideboard plan: which cards stop her rune engine, what comes in against gear decks, and the eight-card side I would register.",
  },
  "spiritforged-kr-preview": {
    title: "Spiritforged lands in Korea on Dec 11 with seven cards already banned",
    excerpt:
      "Seven cards are banned from day one in Korea, so the early Draven meta never happens here. I put the Korea Major numbers next to the new set to sketch the first week.",
  },
  "origins-korea-major-recap": {
    title: "Five Kai'Sas in the top eight, and Annie took the trophy",
    excerpt:
      "536 players and 11 rounds of Swiss. Kai'Sa held five of the eight playoff spots, but Annie won the final in three games. Results and field data.",
  },
  "store-tournament-checklist": {
    title: "Your first store event: deck checks and the judging calls to avoid",
    excerpt:
      "Losing to a rules slip after building the deck is the worst feeling. What differs between Nexus Night and store qualifiers, how deck checks work, and the calls that come up most.",
  },
  "origins-meta-report": {
    title: "Reading the Origins meta: where the top decks actually score",
    excerpt:
      "A tier list only tells you a deck is strong. I went through the S and A decks card by card to find what to block and where they stall.",
  },
  "battlefield-timing": {
    title: "Conquer, hold, showdown: when points actually happen",
    excerpt:
      "Eight-point games turn on order more than damage. When hold and conquer score, and who should back off first in a showdown, using real battlefield cards.",
  },
  "deck-building-basics": {
    title: "Before the 39 cards: what to decide first in a Riftbound deck",
    excerpt:
      "Pick cards first and you fill 39 slots fast, then lose the board by turn three. Runes, battlefields and domain identity come first.",
  },
  "riftbound-origin-kr-op-notice": {
    title: "Riftbound Origins launch and the Korean event season",
    excerpt:
      "From the Sept 18 launch to the December Korea Major: Nexus Nights, store qualifiers and open qualifier dates in one place.",
  },
};

type Reportish = { slug: string; title: string; excerpt?: string | null; tag?: string | null };

/** 태그 표시 — /en 에서는 영문, 모르는 태그는 원문 유지 */
export function reportTag(tag: string | null | undefined, lang: Lang): string | null {
  if (!tag) return null;
  if (lang === "ko") return tag;
  return REPORT_TAG_EN[tag] ?? tag;
}

/** 제목 — /en 은 매핑, 없으면 태그 기반 영문 제목(한국어 노출 금지) */
export function reportTitle(report: Reportish, lang: Lang): string {
  if (lang === "ko") return report.title;
  const mapped = REPORT_EN[report.slug]?.title;
  if (mapped) return mapped;
  const tag = reportTag(report.tag, "en");
  return tag ? `New ${tag.toLowerCase()} report` : "New report";
}

/** 요약 — /en 은 매핑, 없으면 한국어 본문 안내 */
export function reportExcerpt(report: Reportish, lang: Lang): string | null {
  if (lang === "ko") return report.excerpt ?? null;
  const mapped = REPORT_EN[report.slug]?.excerpt;
  if (mapped) return mapped;
  return report.excerpt ? "This report is written in Korean." : null;
}

/** 매핑에 없는 글 — /en 에서 본문이 한국어임을 알리는 문구 */
export function reportNeedsKoreanNotice(report: Reportish, lang: Lang): boolean {
  return lang === "en" && !REPORT_EN[report.slug];
}

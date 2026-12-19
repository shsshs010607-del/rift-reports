import type { Lang } from "@/lib/i18n";

/**
 * 대회 영문 표기.
 *
 * 대회 이름·설명은 Supabase `tournaments` 테이블에 한국어 한 벌뿐이다(영문 컬럼 없음).
 * 그래서 /en 에서 한국어 제목이 그대로 새어 나가지 않도록 slug 별 영문 이름·제목·설명을
 * 여기서 붙인다. 표에 없는 대회는 원문 이름·설명을 그대로 쓰고, 상세 화면은 본문이
 * 한국어 원문이라는 안내를 이미 띄운다. 결산 글이 있는 큰 대회만 한 줄씩 추가하면 된다.
 */
export const TOURNAMENT_EN: Record<string, { name: string; title: string; description?: string }> = {
  "riftbound-korea-major-2026-12": {
    name: "Korea Major 2026",
    title: "Korea Major 2026 results: final standings, top 8 and bracket",
    description:
      "Riftbound Origins Korea Major, Dec 5-6 2026 at Yangjae aT Center in Seoul. 536 players registered, 518 made the final standings after 11 rounds of Swiss, then a top 8 playoff. Annie beat Kai'Sa 2-1 in the final.",
  },
};

/** 화면에 보이는 대회 이름(h1) — /en 은 매핑, 없으면 원문 이름 */
export function tournamentName(t: { slug: string; name: string }, lang: Lang): string {
  if (lang === "ko") return t.name;
  return TOURNAMENT_EN[t.slug]?.name ?? t.name;
}

/** 문서 title — /en 은 매핑, 없으면 원문 이름 */
export function tournamentTitle(t: { slug: string; name: string }, lang: Lang): string {
  if (lang === "ko") return t.name;
  return TOURNAMENT_EN[t.slug]?.title ?? t.name;
}

/** meta description — /en 은 매핑, 없으면 원문 설명 */
export function tournamentDescription(
  t: { slug: string; description?: string | null },
  lang: Lang,
): string | null {
  if (lang === "ko") return t.description ?? null;
  return TOURNAMENT_EN[t.slug]?.description ?? t.description ?? null;
}

/**
 * 대회 상세 페이지의 색인 여부.
 *
 * `/tournaments/[slug]` 는 자동 수집으로 만들어진 매장 일정이 많아 본문이 한두 줄인 경우가 있다.
 * 이런 페이지를 그대로 색인시키면 Google AdSense 심사에서 "가치가 별로 없는 콘텐츠"로 잡히고,
 * 검색 결과에도 빈약한 문서가 쌓인다. 그래서 본문(description)이 일정 길이 이상인 대회만
 * 색인 대상으로 두고, 짧은 페이지는 `noindex, follow` 로 열어 두되 사이트맵에서는 뺀다.
 *
 * 기준을 넘는 결산 글(예: 코리아 메이저 최종 순위·8강 대진)은 상태와 상관없이 색인된다.
 */
export const TOURNAMENT_INDEX_MIN_CHARS = 500;

/** 마크다운/HTML 표시 문자를 걷어낸 뒤 실제 글자 수를 센다. */
export function plainTextLength(text: string | null | undefined): number {
  if (!text) return 0;
  return text
    .replace(/<[^>]*>/g, " ")
    .replace(/[|>*#`~_=\-]/g, "")
    .replace(/\s+/g, "").length;
}

export function isTournamentIndexable(t: { description?: string | null } | null | undefined): boolean {
  return plainTextLength(t?.description) >= TOURNAMENT_INDEX_MIN_CHARS;
}

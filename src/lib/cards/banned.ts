/**
 * 한국 스탠다드 금지(밴) 카드 목록.
 *
 * card_id (Card.id, playriftbound id 예: "ogn-001-298") 를 추가하면:
 *  - 카드 이미지에 "밴" 배지가 붙고
 *  - 태그 목록에 "밴" 이 추가되어 검색/필터로 잡힌다 (/cards?q=밴)
 *
 * ─ 지금 목록: 한국 스탠다드 7장 (2026-12-11 스피릿포지드 한국 출시일부터 적용)
 *   라이엇 코리아 공지 기준. 카드 4장 + 전장 3장.
 *   같은 이름의 카드는 인쇄판(얼터아트 등)까지 모두 금지라 변형 id 도 함께 넣는다.
 *
 *   | 카드                     | card_id                            |
 *   | 공격 예고                | sfd-122-221 (Called Shot)          |
 *   | 드레이븐 - 토벌자        | sfd-020-221, sfd-020a-221 (Vanquisher) |
 *   | 싸우거나 도망치거나      | ogn-168-298 (Fight or Flight)      |
 *   | 고철 더미                | ogn-182-298 (Scrapheap)            |
 *   | 꿈꾸는 나무 (전장)       | ogn-292-298 (The Dreaming Tree)    |
 *   | 힘의 오벨리스크 (전장)   | ogn-284-298 (Obelisk of Power)     |
 *   | 약탈자의 노 (전장)       | ogn-285-298 (Reaver's Row)         |
 *
 * 글로벌 금지 목록(한국 미적용)은 넣지 않는다 — 한국은 별도 목록으로 운영된다.
 */
export const BANNED_CARD_IDS: ReadonlySet<string> = new Set<string>([
  "sfd-122-221", // 공격 예고 (Called Shot)
  "sfd-020-221", // 드레이븐 - 토벌자 (Draven, Vanquisher)
  "sfd-020a-221", // 드레이븐 - 토벌자 얼터아트
  "ogn-168-298", // 싸우거나 도망치거나 (Fight or Flight)
  "ogn-182-298", // 고철 더미 (Scrapheap)
  "ogn-292-298", // 꿈꾸는 나무 (The Dreaming Tree) — 전장
  "ogn-284-298", // 힘의 오벨리스크 (Obelisk of Power) — 전장
  "ogn-285-298", // 약탈자의 노 (Reaver's Row) — 전장
]);

/** 밴 카드 태그 라벨 (subtypes 에 주입 + 필터). */
export const BAN_TAG = "밴";

export function isBanned(id: string | null | undefined): boolean {
  return id != null && BANNED_CARD_IDS.has(id);
}

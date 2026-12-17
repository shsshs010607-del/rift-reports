/**
 * 조회수 표시 기준.
 *
 * 새 글은 조회수가 두세 자리에서 시작한다. 목록·상세에 "조회 2"가 그대로 보이면
 * 아무도 안 읽은 글처럼 보여 사이트 전체의 신뢰를 깎는다. 그래서 기준 미만이면
 * 숫자를 아예 그리지 않고, 넘어서면 실제 값을 그대로 보여준다(부풀리지 않는다).
 */
export const MIN_VIEWS_TO_SHOW = 50;

export function shouldShowViewCount(n: number | null | undefined): boolean {
  return typeof n === "number" && n >= MIN_VIEWS_TO_SHOW;
}

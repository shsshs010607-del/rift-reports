/**
 * 카드 아트 방향 판별.
 *
 * 라이엇 CDN 카드 이미지는 세트·언어에 따라 가로/세로가 뒤섞여 있다.
 *  - 1탄(OGN) 한글판: `…-1488x2079.png`  → 가로 카드인데 세로로 90도 돌아간 원본
 *  - 2탄(SFD) 영문판: `…-744x1039.png`   → 같은 식으로 세로로 돌아간 원본
 * 그래서 전장(가로) 카드는 "원본 픽셀이 세로"면 화면에서 90도 돌려 정방향 가로로 그린다.
 * 파일명에 `-{W}x{H}` 규격이 그대로 들어 있어서 URL 만으로 판별할 수 있다(측정·깜빡임 없음).
 */

export type CardOrientation = "portrait" | "landscape";

/** CDN 파일명 끝의 `-1488x2079.png` 에서 원본 픽셀 크기를 읽는다. 규격이 없으면 null. */
export function artSize(url: string | null | undefined): { width: number; height: number } | null {
  if (!url) return null;
  const m = /-(\d{2,5})x(\d{2,5})\.(?:png|jpe?g|webp|avif)(?:[?#]|$)/i.exec(url);
  if (!m) return null;
  const width = Number(m[1]);
  const height = Number(m[2]);
  if (!width || !height) return null;
  return { width, height };
}

/**
 * 전장(가로) 카드인데 원본 이미지가 세로로 돌아가 있어 90도 돌려야 하는지.
 * 세로 카드(portrait)는 아트가 아무리 길어도 돌리지 않는다.
 */
export function artIsSideways(
  orientation: CardOrientation | string | null | undefined,
  url: string | null | undefined,
): boolean {
  if (orientation !== "landscape") return false;
  const size = artSize(url);
  return Boolean(size && size.height > size.width);
}

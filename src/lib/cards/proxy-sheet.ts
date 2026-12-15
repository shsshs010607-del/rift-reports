import type { Card, Locale } from "@/lib/types/card";
import { artIsSideways } from "@/lib/cards/art";

/**
 * 여러 카드를 A4 인쇄 시트 PNG(들)로 렌더한다.
 *  - A4 210×297mm @ 300DPI
 *  - 세로 카드: 63×88mm, 3열 × 3행 = 페이지당 9장
 *  - 가로(전장) 카드: 88×63mm, 2열 × 4행 = 페이지당 8장 (실제 카드 비율 그대로)
 *  - 카드 사이 컷 가이드 라인, same-origin 프록시로 캔버스 오염 방지
 */

const DPI = 300;
const MM = DPI / 25.4;
const PAGE_W = Math.round(210 * MM);
const PAGE_H = Math.round(297 * MM);
const CARD_W = Math.round(63 * MM);
const CARD_H = Math.round(88 * MM);
/** 세로 카드 페이지당 9장(3×3), 가로(전장) 카드 페이지당 8장(2×4). */
const PER_PAGE_PORTRAIT = 9;
const PER_PAGE_LANDSCAPE = 8;

function proxied(src: string) {
  return `/api/card-image?url=${encodeURIComponent(src)}`;
}

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = proxied(src);
  });
}

const artOf = (c: Card, locale: Locale) =>
  (locale === "ko" ? c.localization.ko?.imageUrl : null) ??
  c.localization.en.imageUrl ??
  c.imageUrl ??
  null;

export type ProxyEntry = { card: Card; qty: number };

/** 대상 사각형을 꽉 채우도록(cover) 그린다. */
function fillCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const s = Math.max(w / img.width, h / img.height);
  const dw = img.width * s;
  const dh = img.height * s;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

/** 카드 한 장을 슬롯에 그린다. 원본이 90도 돌아가 있으면 정방향으로 돌려 그린다. */
function drawCard(
  ctx: CanvasRenderingContext2D,
  card: Card,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  sideways: boolean,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (img) {
    if (sideways) {
      // 회전 뒤 그리는 영역은 가로·세로가 뒤바뀐 h × w 가 된다.
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(Math.PI / 2);
      fillCover(ctx, img, -h / 2, -w / 2, h, w);
      ctx.restore();
    } else {
      fillCover(ctx, img, x, y, w, h);
    }
  } else {
    ctx.fillStyle = "#e5e7eb";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#111827";
    ctx.font = "bold 28px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(card.name, x + w / 2, y + h / 2);
  }
  ctx.restore();
}

/** 한 페이지를 만들어 페이지 위에 카드 배치 + 컷 가이드를 그린다. */
function renderPage(
  cells: { card: Card; img: HTMLImageElement | null; sideways: boolean }[],
  cols: number,
  cardW: number,
  cardH: number,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas 2d context 없음");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  const rows = Math.max(1, Math.ceil(cells.length / cols));
  const gridW = cardW * cols;
  const gridH = cardH * rows;
  const ox = Math.round((PAGE_W - gridW) / 2);
  const oy = Math.round((PAGE_H - gridH) / 2);

  cells.forEach((c, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    drawCard(ctx, c.card, c.img, ox + col * cardW, oy + row * cardH, cardW, cardH, c.sideways);
  });

  // 컷 가이드 (그리드 경계선을 종이 끝까지 연장)
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 1;
  for (let c = 0; c <= cols; c++) {
    const gx = ox + c * cardW;
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, PAGE_H);
    ctx.stroke();
  }
  for (let r = 0; r * cardH <= gridH; r++) {
    const gy = oy + r * cardH;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(PAGE_W, gy);
    ctx.stroke();
  }

  return canvas;
}

export async function renderProxySheets(
  entries: ProxyEntry[],
  locale: Locale = "ko",
): Promise<Blob[]> {
  // 카드를 수량만큼 펼친다
  const flat: Card[] = [];
  for (const e of entries) for (let i = 0; i < Math.max(1, e.qty); i++) flat.push(e.card);
  if (flat.length === 0) return [];

  // 필요한 아트를 미리 로드 (중복 제거)
  const uniq = new Map<string, Promise<HTMLImageElement | null>>();
  for (const c of flat) {
    const src = artOf(c, locale);
    if (src && !uniq.has(src)) uniq.set(src, loadImg(src));
  }
  const imgBySrc = new Map<string, HTMLImageElement | null>();
  await Promise.all([...uniq.entries()].map(async ([s, p]) => imgBySrc.set(s, await p)));

  const cellOf = (card: Card) => {
    const src = artOf(card, locale);
    return {
      card,
      img: src ? imgBySrc.get(src) ?? null : null,
      sideways: artIsSideways(card.orientation, src),
    };
  };

  const portrait = flat.filter((c) => c.orientation !== "landscape");
  const landscape = flat.filter((c) => c.orientation === "landscape");

  const pages: HTMLCanvasElement[] = [];
  // 세로 카드 · 3열 3행 (63×88mm)
  for (let i = 0; i < portrait.length; i += PER_PAGE_PORTRAIT) {
    pages.push(renderPage(portrait.slice(i, i + PER_PAGE_PORTRAIT).map(cellOf), 3, CARD_W, CARD_H));
  }
  // 가로(전장) 카드 · 2열 4행 (88×63mm)
  for (let i = 0; i < landscape.length; i += PER_PAGE_LANDSCAPE) {
    pages.push(renderPage(landscape.slice(i, i + PER_PAGE_LANDSCAPE).map(cellOf), 2, CARD_H, CARD_W));
  }

  const blobs: Blob[] = [];
  for (const page of pages) {
    const blob = await new Promise<Blob>((resolve, reject) => {
      page.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob 실패"))), "image/png");
    });
    blobs.push(blob);
  }
  return blobs;
}

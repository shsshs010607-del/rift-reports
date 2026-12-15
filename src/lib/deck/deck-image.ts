import type { ResolvedDeck } from "@/lib/types/deck";
import type { Card } from "@/lib/types/card";
import { artIsSideways } from "@/lib/cards/art";

/**
 * 완성한 덱을 네이버 카페 등에 올리기 좋은 PNG 한 장으로 렌더한다.
 * 카드 이미지는 same-origin(/_next/image) 프록시로 불러와 캔버스가 오염되지 않게 한다.
 */

const FONT = '"Pretendard Variable", Pretendard, "Noto Sans KR", system-ui, sans-serif';

function proxied(src: string, w: number) {
  // next.config.mjs의 imageSizes([96, 192, 384])에 맞춰 384로 요청 (256 등 없는 w는 Next/Vercel에서 400 Bad Request 반환)
  const validW = w <= 192 ? 192 : 384;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${validW}&q=75`;
}

function loadImg(src: string, w: number): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = proxied(src, w);
  });
}

const artOf = (c: Card) => c.localization.en.imageUrl ?? c.imageUrl ?? null;

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderDeckImage(
  rd: ResolvedDeck,
  opts: { deckName: string; code?: string | null; siteUrl?: string },
): Promise<Blob> {
  const W = 1400;
  const PAD = 44;
  const COLS = 10;
  const GAP = 12;
  const CW = Math.floor((W - PAD * 2 - GAP * (COLS - 1)) / COLS); // ~112
  const CH = Math.round(CW * 1.4); // 5:7

  const main = [...rd.sections.main].sort(
    (a, b) => (a.card.cost ?? 99) - (b.card.cost ?? 99) || a.card.name.localeCompare(b.card.name, "ko"),
  );
  const bf = rd.sections.battlefield;
  const rune = rd.sections.rune;

  const side = [...rd.side].sort(
    (a, b) => (a.card.cost ?? 99) - (b.card.cost ?? 99) || a.card.name.localeCompare(b.card.name, "ko"),
  );

  const mainRows = Math.max(1, Math.ceil(main.length / COLS));
  const sideRows = Math.ceil(side.length / COLS);
  const headerH = 108;
  const heroH = rd.legend || rd.champion ? CH + 78 : 0;
  const mainH = 44 + mainRows * (CH + 22) + 8 + (side.length ? 44 + sideRows * (CH + 22) + 8 : 0);
  const extraH = bf.length || rune.length ? 44 + Math.round(CW * 0.72) + 40 : 0;
  const footerH = 64;
  const H = headerH + heroH + mainH + extraH + footerH + PAD;

  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.textBaseline = "top";

  // 배경 (OP.GG / Dark 톤)
  ctx.fillStyle = "#121218";
  ctx.fillRect(0, 0, W, H);

  const counts = {
    main: main.reduce((s, e) => s + e.qty, 0),
    rune: rune.reduce((s, e) => s + e.qty, 0),
    bf: bf.reduce((s, e) => s + e.qty, 0),
    side: side.reduce((s, e) => s + e.qty, 0),
  };

  // ── 헤더 ──
  ctx.fillStyle = "#1e1e2d";
  rr(ctx, PAD, PAD, W - PAD * 2, 64, 16);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 30px ${FONT}`;
  ctx.fillText(opts.deckName || "새 덱", PAD + 22, PAD + 15, W - PAD * 2 - 260);
  ctx.fillStyle = "#94a3b8";
  ctx.font = `700 18px ${FONT}`;
  ctx.textAlign = "right";
  ctx.fillText(
    `메인 ${counts.main} · 룬 ${counts.rune} · 전장 ${counts.bf}${counts.side ? ` · 사이드 ${counts.side}` : ""}`,
    W - PAD - 22,
    PAD + 22,
  );
  ctx.textAlign = "left";

  let y = PAD + 64 + 20;

  // ── 전설 · 챔피언 ──
  if (heroH) {
    ctx.fillStyle = "#f1f5f9";
    ctx.font = `800 20px ${FONT}`;
    ctx.fillText("전설 · 선발 챔피언", PAD, y);
    y += 30;
    const heroes: { card: Card; label: string }[] = [];
    if (rd.legend) heroes.push({ card: rd.legend, label: "전설" });
    if (rd.champion) heroes.push({ card: rd.champion, label: "챔피언" });
    const hw = CW * 1.7;
    for (let i = 0; i < heroes.length; i++) {
      const { card, label } = heroes[i];
      const x = PAD + i * (hw + 20);
      const src = artOf(card);
      if (src) {
        const img = await loadImg(src, 384);
        if (img) {
          ctx.save();
          rr(ctx, x, y, hw, CH, 12);
          ctx.clip();
          drawArtUpright(ctx, img, card, x, y, hw, CH, "top");
          ctx.restore();
        }
      }
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      rr(ctx, x, y, hw, CH, 12);
      ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.font = `700 15px ${FONT}`;
      ctx.fillText(label, x + 2, y + CH + 6);
      ctx.fillStyle = "#f8fafc";
      ctx.font = `800 16px ${FONT}`;
      ctx.fillText(trim(ctx, card.name, hw), x + 2, y + CH + 26);
    }
    y += CH + 78;
  }

  // ── 주 덱 ──
  ctx.fillStyle = "#f1f5f9";
  ctx.font = `800 20px ${FONT}`;
  ctx.fillText(`주 덱 ${counts.main}`, PAD, y);
  y += 34;
  await drawGrid(ctx, main, PAD, y, CW, CH, COLS, GAP);
  y += mainRows * (CH + 22) + 10;

  // ── 사이드덱 ──
  if (side.length) {
    ctx.fillStyle = "#f1f5f9";
    ctx.font = `800 20px ${FONT}`;
    ctx.fillText(`사이드덱 ${counts.side}`, PAD, y);
    y += 34;
    await drawGrid(ctx, side, PAD, y, CW, CH, COLS, GAP);
    y += sideRows * (CH + 22) + 10;
  }

  // ── 전장 · 룬 ──
  if (extraH) {
    ctx.fillStyle = "#f1f5f9";
    ctx.font = `800 20px ${FONT}`;
    ctx.fillText(`전장 ${counts.bf} · 룬 ${counts.rune}`, PAD, y);
    y += 30;
    const lh = Math.round(CW * 0.72);
    let x = PAD;
    for (const e of [...bf, ...rune]) {
      const src = artOf(e.card);
      const isLand = e.card.orientation === "landscape";
      // 전장 카드는 실제 카드 비율(가로 7:5)로 그린다.
      const w = isLand ? Math.round(lh * 1.4) : Math.round(lh / 1.4);
      if (src) {
        const img = await loadImg(src, 384);
        if (img) {
          ctx.save();
          rr(ctx, x, y, w, lh, 10);
          ctx.clip();
          drawArtUpright(ctx, img, e.card, x, y, w, lh, "center");
          ctx.restore();
        }
      }
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      rr(ctx, x, y, w, lh, 10);
      ctx.stroke();
      badge(ctx, x + w - 6, y + 6, `×${e.qty}`);
      x += w + GAP;
      if (x > W - PAD - 80) {
        x = PAD;
        y += lh + 12;
      }
    }
    y += lh + 24;
  }

  // ── 푸터 ──
  const brand = `리바지지 · ${opts.siteUrl ?? "riba.gg"}`;
  ctx.font = `800 16px ${FONT}`;
  const brandW = ctx.measureText(brand).width;
  ctx.textAlign = "right";
  ctx.fillStyle = "#38bdf8";
  ctx.fillText(brand, W - PAD, H - PAD - 8);
  ctx.textAlign = "left";
  if (opts.code) {
    // 덱 코드는 길어서 브랜드 글자와 겹친다 — 남는 폭에 맞춰 자른다.
    ctx.fillStyle = "#94a3b8";
    ctx.font = `600 15px ${FONT}`;
    const label = "덱 코드  ";
    const room = W - PAD * 2 - brandW - 32 - ctx.measureText(label).width;
    ctx.fillText(label + trim(ctx, opts.code, room), PAD, H - PAD - 8);
  }

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob 실패"))), "image/png");
  });
}

async function drawGrid(
  ctx: CanvasRenderingContext2D,
  items: { card: Card; qty: number }[],
  x0: number,
  y0: number,
  cw: number,
  ch: number,
  cols: number,
  gap: number,
) {
  for (let i = 0; i < items.length; i++) {
    const { card, qty } = items[i];
    const cx = x0 + (i % cols) * (cw + gap);
    const cy = y0 + Math.floor(i / cols) * (ch + 22);
    const src = artOf(card);
    if (src) {
      const img = await loadImg(src, 384);
      if (img) {
        ctx.save();
        rr(ctx, cx, cy, cw, ch, 8);
        ctx.clip();
        drawArtUpright(ctx, img, card, cx, cy, cw, ch, "top");
        ctx.restore();
      }
    }
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    rr(ctx, cx, cy, cw, ch, 8);
    ctx.stroke();
    if (typeof card.cost === "number") {
      ctx.fillStyle = "rgba(15,23,42,0.9)";
      ctx.beginPath();
      ctx.arc(cx + 13, cy + 13, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "800 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(card.cost), cx + 13, cy + 6);
      ctx.textAlign = "left";
    }
    badge(ctx, cx + cw - 4, cy + 4, `×${qty}`);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `600 11px ${FONT}`;
    ctx.fillText(trim(ctx, card.name, cw + 6), cx, cy + ch + 4);
  }
}

function badge(ctx: CanvasRenderingContext2D, right: number, top: number, text: string) {
  ctx.font = "800 13px sans-serif";
  const w = ctx.measureText(text).width + 10;
  ctx.fillStyle = "#2563eb";
  rr(ctx, right - w, top, w, 20, 6);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.fillText(text, right - w / 2, top + 3);
  ctx.textAlign = "left";
}

/** 90도 돌아간 원본이면 정방향으로 돌려 그리고, 아니면 그대로 채워 그린다. */
function drawArtUpright(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  card: Card,
  x: number,
  y: number,
  w: number,
  h: number,
  /** center: 가운데 크롭 · top: 위쪽(아트)만 크롭 */
  mode: "center" | "top",
) {
  const draw = mode === "top" ? coverDrawTop : coverDraw;
  if (!artIsSideways(card.orientation, artOf(card))) {
    draw(ctx, img, x, y, w, h);
    return;
  }
  // 회전 뒤 그리는 영역은 가로·세로가 뒤바뀐 h × w 가 된다.
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(Math.PI / 2);
  draw(ctx, img, -h / 2, -w / 2, h, w);
  ctx.restore();
}

function coverDraw(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const ir = img.width / img.height;
  const dr = w / h;
  let sw = img.width,
    sh = img.height,
    sx = 0,
    sy = 0;
  if (ir > dr) {
    sw = img.height * dr;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / dr;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/** 세로 카드에서 위쪽(아트)만 크롭 */
function coverDrawTop(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const dr = w / h;
  let sw = img.width;
  let sh = img.width / dr;
  if (sh > img.height) {
    sh = img.height;
    sw = img.height * dr;
  }
  const sx = (img.width - sw) / 2;
  ctx.drawImage(img, sx, Math.round(img.height * 0.06), sw, sh, x, y, w, h);
}

function trim(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + "…").width > max) t = t.slice(0, -1);
  return t + "…";
}

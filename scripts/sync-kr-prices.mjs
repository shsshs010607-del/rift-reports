/**
 * 국내 샵(킨들샵 · TCGRIFT) 싱글 판매가 → data/kr-shop-prices.json
 *
 *   npm run sync:kr-prices
 *
 * 카드 목록 페이지(OGN·SFD·OGS)에서 카드 슬러그를 모은 뒤, 카드 상세 페이지의
 * "판매 정보" 표에서 한글 판매가(일반·포일·스페셜 포일)와 재고를 읽어 저장한다.
 * 키는 카드 DB 인쇄판 키와 같은 형식("OGN-001", "OGN-007a", "SFD-227*", "SFD-T03").
 * 표 머리의 "시세 YYYY-MM-DD 기준"을 asOf 로 남긴다.
 *
 * 상세 페이지 680여 건을 순서대로(요청 간 120ms) 읽는다 — 사이트에 부담이 가지 않게 동시 요청은 하지 않는다.
 */
import { writeFileSync } from "node:fs";

const BASE = "https://tcgrift.com";
const SETS = ["OGN", "SFD", "OGS"];
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const OUT = new URL("../data/kr-shop-prices.json", import.meta.url);
const DELAY_MS = 120;

const limitArg = process.argv.find((a) => a.startsWith("--limit="));
const LIMIT = limitArg ? Number(limitArg.split("=")[1]) : Infinity;
const RESUME = process.argv.includes("--resume");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** "227*" → "227*", "57a" → "057a", "R02a" → "R02a", "T03" → "T03" — src/lib/cards/print-key.ts 와 같은 규칙. */
function normToken(tok) {
  const t = tok.trim();
  let m = /^(\d+)([a-z*]*)$/i.exec(t);
  if (m) return m[1].padStart(3, "0") + m[2].toLowerCase();
  m = /^([a-z]+)(\d+)([a-z]?)$/i.exec(t);
  if (m) return m[1].toUpperCase() + m[2].padStart(2, "0") + (m[3] ?? "").toLowerCase();
  return t.toUpperCase();
}

async function get(path) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(BASE + path, {
        headers: { "User-Agent": UA, "Accept-Language": "ko-KR,ko;q=0.9" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      if (attempt === 3) throw err;
      await sleep(1500 * attempt);
    }
  }
}

/** 목록 페이지 → [{ slug, code }] */
function parseList(html) {
  const out = [];
  const re = /<a class="card[^"]*" href="(\/card\.php\?slug=[^"]+)">([\s\S]*?)<\/a>/g;
  let m;
  while ((m = re.exec(html))) {
    const slug = /slug=([^"&]+)/.exec(m[1])?.[1];
    const code = /<span>([A-Z]+ #[^<]+)<\/span>/.exec(m[2])?.[1];
    if (slug && code) out.push({ slug, code: code.trim() });
  }
  return out;
}

/** 상세 페이지 → [{ lang, finish, qty, price }] (한글 행만) */
function parseDetail(html) {
  const table = /<table class="prices">([\s\S]*?)<\/table>/.exec(html)?.[1];
  if (!table) return [];
  const rows = [];
  const trRe = /<tr>([\s\S]*?)<\/tr>/g;
  let tr;
  while ((tr = trRe.exec(table))) {
    const tds = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) =>
      x[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(),
    );
    if (tds.length < 5 || tds[0] !== "한글") continue;
    const finish = tds[1]; // 일반 | 포일 | 스페셜 포일
    const qty = /\d/.test(tds[3]) ? Number(tds[3].replace(/\D/g, "")) : 0;
    const price = Number(tds[4].replace(/[^\d]/g, "")) || 0;
    if (price <= 0) continue; // 판매 중지(0원) 행은 담지 않는다
    const kind = finish === "일반" ? "normal" : finish.startsWith("스페셜") ? "special" : "foil";
    rows.push({ kind, price, qty });
  }
  return rows;
}

async function main() {
  let prev = { prints: {}, asOf: null };
  if (RESUME) {
    try {
      prev = JSON.parse(await (await import("node:fs/promises")).readFile(OUT, "utf8"));
    } catch {
      /* 첫 실행 */
    }
  }

  const cards = [];
  let asOf = null;
  for (const set of SETS) {
    let page = 1;
    let seen = 0;
    for (;;) {
      const qs = `set%5B0%5D=${set}${page > 1 ? `&page=${page}` : ""}`;
      const html = await get(`/cards.php?${qs}`);
      if (!asOf) asOf = /시세 (\d{4}-\d{2}-\d{2}) 기준/.exec(html)?.[1] ?? null;
      const rows = parseList(html);
      for (const r of rows) cards.push({ ...r, set });
      seen += rows.length;
      const hasNext = /rel="next"/.test(html);
      console.log(`  목록 ${set} p${page} +${rows.length} (누적 ${seen})`);
      if (!rows.length || !hasNext) break;
      page += 1;
      await sleep(400);
    }
  }
  console.log(`  카드 ${cards.length}장 (시세 ${asOf} 기준)`);

  const prints = RESUME ? { ...prev.prints } : {};
  let fetched = 0;
  for (const c of cards) {
    const [set, num] = c.code.split(" #");
    const key = `${set}-${normToken(num)}`;
    if (fetched >= LIMIT) break;
    if (RESUME && prints[key]) continue;
    const html = await get(`/card.php?slug=${c.slug}`);
    const rows = parseDetail(html);
    if (rows.length > 0) {
      const entry = {};
      for (const r of rows) entry[r.kind] = [r.price, r.qty];
      prints[key] = entry;
    }
    fetched += 1;
    await sleep(DELAY_MS);
    if (fetched % 100 === 0) console.log(`  상세 ${fetched}건 …`);
  }

  // 키 정렬 — 사람이 diff 보기 편하게
  const sorted = Object.fromEntries(Object.keys(prints).sort().map((k) => [k, prints[k]]));
  const out = {
    _source: "킨들샵(TCGRIFT) 싱글 판매가 — https://tcgrift.com/cards.php",
    _note:
      "국내 샵 한글판 싱글 판매가(원)와 재고. 값은 [판매가, 재고수량]이고 재고 0은 품절. 일반·포일·스페셜 포일 순으로 담고, 판매 중지(0원) 행은 뺀다.",
    asOf,
    capturedAt: new Date().toISOString(),
    prints: sorted,
  };
  writeFileSync(OUT, JSON.stringify(out, null, 0) + "\n");
  console.log(`[sync-kr-prices] 저장 완료 — ${Object.keys(sorted).length}개 인쇄판 → data/kr-shop-prices.json`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

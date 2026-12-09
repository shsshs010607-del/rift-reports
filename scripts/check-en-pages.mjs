/**
 * /en 페이지 실제 렌더 점검 — 보이는 텍스트에 한글이 얼마나 남는지, 제목·버튼이 영어인지 확인.
 * 실행: node scripts/check-en-pages.mjs (next start 가 떠 있어야 함)
 */
import { chromium } from "playwright";

const BASE = process.env.BASE ?? "http://localhost:3105";
const PATHS = [
  "/en",
  "/en/about",
  "/en/contact",
  "/en/cards",
  "/en/decks",
  "/en/tiers",
  "/en/reports",
  "/en/rules",
  "/en/glossary",
  "/en/shops",
  "/en/trading",
  "/en/tournaments",
  "/en/sim/deck",
  "/en/sim/cut-calculator",
  "/sim/cut-calculator",
  "/en/sim/origins",
  "/en/sim/spiritforged",
  "/en/sim/promo",
  "/en/sim/mbti",
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

for (const path of PATHS) {
  const errors = [];
  page.removeAllListeners("pageerror");
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 120)));
  const res = await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 45000 }).catch((e) => null);
  await page.waitForTimeout(1200);
  const info = await page.evaluate(() => {
    const text = document.body.innerText || "";
    const ko = (text.match(/[가-힣]/g) || []).length;
    const h1 = document.querySelector("h1")?.innerText?.replace(/\s+/g, " ").slice(0, 80) ?? "";
    const lang = document.documentElement.lang;
    const sampleKo = (text.match(/[^\n]*[가-힣][^\n]*/g) || []).slice(0, 3).map((s) => s.trim().slice(0, 60));
    return { ko, h1, lang, sampleKo };
  });
  console.log(
    `${res?.status() ?? "ERR"} ${path} | lang=${info.lang} | ko=${info.ko} | h1="${info.h1}"` +
      (info.sampleKo.length ? ` | ko: ${JSON.stringify(info.sampleKo)}` : "") +
      (errors.length ? ` | JSERR: ${errors[0]}` : ""),
  );
}

await browser.close();

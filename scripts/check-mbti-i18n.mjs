/**
 * MBTI 시뮬레이터 문구 번역 점검 — mbti.html 안의 한글 문자열이 사전으로 바뀌는지.
 * 실행: node scripts/check-mbti-i18n.mjs
 */
import { readFileSync } from "node:fs";
import vm from "node:vm";

const names = JSON.parse(readFileSync("public/sim/card-names-en.json", "utf8"));
const ctx = {
  location: { pathname: "/en/sim/mbti", search: "" },
  document: { documentElement: {}, body: null, querySelector: () => null, addEventListener: () => {}, title: "" },
  MutationObserver: class { observe() {} },
  XMLHttpRequest: class {
    open() {}
    send() { this.onload && this.onload(); }
    get responseText() { return JSON.stringify(names); }
  },
  console,
};
ctx.window = ctx;
vm.runInNewContext(readFileSync("public/sim/mbti-en.js", "utf8"), ctx);
vm.runInNewContext(readFileSync("public/sim/i18n.js", "utf8"), ctx);
const tr = ctx.window.__simTr;

const html = readFileSync("public/sim/mbti.html", "utf8");
const lits = new Set();
for (const m of html.matchAll(/'([^'\\\n]{2,120})'|"([^"\\\n]{2,120})"/g)) {
  const t = m[1] ?? m[2];
  if (/[가-힣]/.test(t)) lits.add(t);
}
const missing = [...lits].filter((t) => tr(t) == null && !/[<>{}=;]|function|var |getElementById/.test(t));
console.log("literals", lits.size, "missing", missing.length);
for (const m of missing) console.log("  MISS:", m.slice(0, 80));

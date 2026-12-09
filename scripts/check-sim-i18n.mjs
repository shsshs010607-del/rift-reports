/**
 * 정적 시뮬레이터 영어 번역 커버리지 점검 — HTML 의 한글 텍스트 노드가 사전으로 모두 바뀌는지.
 * 실행: node scripts/check-sim-i18n.mjs
 */
import { readFileSync } from "node:fs";
import vm from "node:vm";

function extract(file) {
  const s = readFileSync(file, "utf8");
  // `.guide-ko` 는 /en 에서 CSS 로 숨기는 한국어 전용 블록이라 번역 대상이 아니다.
  // (같은 내용을 `.guide-en` 에 영어로 따로 둔다.)
  const s2 = s
    .replace(/<div class="guide-ko"[\s\S]*?<\/div>/g, "")
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<style[\s\S]*?<\/style>/g, "");
  const body = s2.slice(s2.indexOf("<body"));
  const out = [];
  for (const m of body.matchAll(/>([^<>]+)</g)) {
    const t = m[1].split(/\s+/).filter(Boolean).join(" ");
    if (/[가-힣]/.test(t)) out.push(t);
  }
  return [...new Set(out)];
}

const names = JSON.parse(readFileSync("public/sim/card-names-en.json", "utf8"));

function load(file) {
  const code = readFileSync("public/sim/i18n.js", "utf8");
  const ctx = {
    location: { pathname: file, search: "" },
    document: {
      documentElement: {},
      body: null,
      querySelector: () => null,
      addEventListener: () => {},
      title: "",
    },
    MutationObserver: class { observe() {} },
    XMLHttpRequest: class {
      open() {}
      send() {
        this.onload && this.onload();
      }
      get responseText() {
        return JSON.stringify(names);
      }
    },
    console,
  };
  ctx.window = ctx;
  if (file.includes("mbti")) {
    const extra = readFileSync("public/sim/mbti-en.js", "utf8");
    vm.runInNewContext(extra, ctx);
  }
  vm.runInNewContext(code, ctx);
  // loadNames 는 body 가 없으면 DOMContentLoaded 를 기다린다 — 여기선 직접 한 번 돌린다.
  return ctx.window.__simTr;
}

let bad = 0;
for (const [html, path] of [
  ["public/sim/origins.html", "/en/sim/origins"],
  ["public/sim/spiritforged.html", "/en/sim/spiritforged"],
  ["public/sim/promo.html", "/en/sim/promo"],
]) {
  const tr = load(path);
  const texts = extract(html);
  const missing = texts.filter((t) => tr(t) == null);
  console.log(`${path}: ${texts.length - missing.length}/${texts.length} translated`);
  for (const m of missing) console.log("   MISS:", m.slice(0, 90));
  bad += missing.length;
}
console.log("missing total", bad);

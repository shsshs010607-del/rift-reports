/**
 * 라이엇 공식 콘텐츠 API 연동 테스트.
 *
 *   npm run test:riot                       (스냅샷 + 라이브 호출 — RIOT_API_KEY 있으면)
 *   BASE_URL=http://localhost:3000 npm run test:riot   (＋ 우리 /api/riot/content 응답까지)
 *
 * 확인하는 것
 *   A. 스냅샷(data/riot-content.json) 구조 — 세트 6개, 카드 수, 필수 필드, 카드 번호 중복, 이미지 비율
 *   B. 라이엇 API 라이브 호출 — 200 OK, 버전·세트·카드 파싱 (키는 출력하지 않는다)
 *   C. (선택) 우리 API 라우트 — 요약/세트/카드 조회 계약
 */
import { readFileSync } from "node:fs";

import {
  sortRiotCards,
  summarizeRiotContent,
  toRiotContent,
  type RiotContent,
  type RiotRawContent,
} from "../src/lib/riot/normalize";

const SNAPSHOT = new URL("../data/riot-content.json", import.meta.url);
const BASE = (process.env.RIOT_CONTENT_BASE ?? "https://americas.api.riotgames.com").replace(/\/+$/, "");
const EXPECTED_SETS = ["OGN", "OGS", "SFD", "UNL", "VEN", "RAD"];

let failures = 0;
function check(label: string, ok: boolean, detail = "") {
  console.log(`${ok ? "  ✓" : "  ✗"} ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
}

function loadEnv() {
  try {
    for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    /* ignore */
  }
}

function checkSnapshot() {
  console.log("\nA. 스냅샷 (data/riot-content.json)");
  let snapshot: RiotContent;
  try {
    snapshot = JSON.parse(readFileSync(SNAPSHOT, "utf8")) as RiotContent;
  } catch (err) {
    check("스냅샷 파일 읽기", false, err instanceof Error ? err.message : String(err));
    return null;
  }

  const summary = summarizeRiotContent(snapshot);
  check("세트 6개", summary.setCount === 6, summary.sets.map((s) => s.code).join(","));
  check(
    "기대 세트 포함",
    EXPECTED_SETS.every((code) => summary.sets.some((s) => s.code === code)),
    EXPECTED_SETS.join(","),
  );
  check("카드 1,000장 이상", summary.cardCount >= 1000, `${summary.cardCount}장`);
  check("버전 표기", /^\d+\.\d+\.\d+$/.test(snapshot.version), snapshot.version);
  check("라이엇 갱신시각 표기", !Number.isNaN(Date.parse(snapshot.lastUpdated)), snapshot.lastUpdated);

  const all = snapshot.sets.flatMap((s) => s.cards);
  const bad = all.filter((c) => !c.id || !c.publicCode || !c.name || !c.setCode);
  check("필수 필드(id·publicCode·name·setCode)", bad.length === 0, bad.slice(0, 3).map((c) => c.id).join(","));

  const codes = new Set(all.map((c) => c.publicCode));
  check("카드 번호 중복 없음", codes.size === all.length, `${codes.size}/${all.length}`);

  const withImage = all.filter((c) => c.imageUrl).length;
  check("이미지 90% 이상 매칭", withImage / all.length >= 0.9, `${withImage}/${all.length}`);

  const withText = all.filter((c) => c.text.length > 0).length;
  check("룰 텍스트 있는 카드 70% 이상", withText / all.length >= 0.7, `${withText}/${all.length}`);

  // 정렬 함수가 기본판을 앞에 두는지
  const ogn = snapshot.sets.find((s) => s.code === "OGN");
  if (ogn) {
    const sorted = sortRiotCards(ogn.cards);
    const firstAlt = sorted.findIndex((c) => c.isAlt);
    const lastBase = sorted.reduce((n, c, i) => (c.isAlt ? n : i), -1);
    check("기본판 먼저 정렬", firstAlt === -1 || firstAlt > lastBase, `firstAlt=${firstAlt}, lastBase=${lastBase}`);
    check("OGN 기본 298장", ogn.baseCount === 298, `${ogn.baseCount}`);
  }

  return snapshot;
}

async function checkLive() {
  console.log("\nB. 라이엇 API 라이브 호출");
  const key = process.env.RIOT_API_KEY?.trim();
  if (!key) {
    console.log("  - RIOT_API_KEY 없음 — 건너뜀 (스냅샷 테스트만 수행)");
    return null;
  }

  const url = `${BASE}/riftbound/content/v1/contents?locale=en`;
  const started = Date.now();
  const res = await fetch(url, {
    headers: { "X-Riot-Token": key, Accept: "application/json" },
    signal: AbortSignal.timeout(30_000),
  });
  check("HTTP 200", res.ok, `${res.status} ${res.statusText} (${Date.now() - started}ms)`);
  if (!res.ok) return null;

  const json = (await res.json()) as RiotRawContent & { data?: RiotRawContent };
  const raw = json.data ?? json;
  const content = toRiotContent(raw, "en", {});
  const summary = summarizeRiotContent(content);

  check("버전 파싱", /^\d+\.\d+\.\d+$/.test(summary.version), summary.version);
  check("세트 6개 이상", summary.setCount >= 6, summary.sets.map((s) => s.code).join(","));
  check("카드 1,000장 이상", summary.cardCount >= 1000, `${summary.cardCount}장`);
  check(
    "기대 세트 모두 포함",
    EXPECTED_SETS.every((code) => summary.sets.some((s) => s.code === code)),
    summary.sets.map((s) => `${s.code}:${s.cardCount}`).join(" "),
  );

  const sample = content.sets.find((s) => s.code === "OGN")?.cards[0];
  check("카드 필드 파싱", !!sample && !!sample.publicCode && !!sample.setCode, sample?.publicCode ?? "");
  return content;
}

async function checkOwnApi() {
  const base = process.env.BASE_URL?.replace(/\/+$/, "");
  console.log(`\nC. 우리 API 라우트${base ? ` (${base})` : ""}`);
  if (!base) {
    console.log("  - BASE_URL 없음 — 건너뜀");
    return;
  }

  const summaryRes = await fetch(`${base}/api/riot/content`, { signal: AbortSignal.timeout(30_000) });
  check("GET /api/riot/content 200", summaryRes.ok, String(summaryRes.status));
  const summary = (await summaryRes.json()) as {
    ok: boolean;
    source: string;
    version: string;
    setCount: number;
    cardCount: number;
  };
  check("요약 응답 ok", summary.ok === true);
  check("요약 응답 세트 6개", summary.setCount === 6, `${summary.setCount}`);
  check("요약 응답 카드 수", summary.cardCount >= 1000, `${summary.cardCount}`);
  console.log(`  · source=${summary.source} version=${summary.version}`);

  const setRes = await fetch(`${base}/api/riot/content?set=UNL`, { signal: AbortSignal.timeout(30_000) });
  check("GET ?set=UNL 200", setRes.ok, String(setRes.status));
  const setJson = (await setRes.json()) as { set?: { code: string }; cards?: { publicCode: string }[] };
  check("UNL 세트 응답", setJson.set?.code === "UNL", setJson.set?.code ?? "");
  check("UNL 카드 200장 이상", (setJson.cards?.length ?? 0) >= 200, String(setJson.cards?.length ?? 0));

  const cardCode = setJson.cards?.[0]?.publicCode;
  if (cardCode) {
    const cardRes = await fetch(`${base}/api/riot/content?card=${encodeURIComponent(cardCode)}`, {
      signal: AbortSignal.timeout(30_000),
    });
    check(`GET ?card=${cardCode} 200`, cardRes.ok, String(cardRes.status));
  }
}

async function main() {
  loadEnv();
  checkSnapshot();
  await checkLive();
  await checkOwnApi();

  console.log(failures === 0 ? "\n[test-riot] 통과" : `\n[test-riot] 실패 ${failures}건`);
  if (failures > 0) process.exit(1);
}

main().catch((err) => {
  console.error("[test-riot] 예외:", err instanceof Error ? err.message : err);
  process.exit(1);
});

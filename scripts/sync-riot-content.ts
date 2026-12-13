/**
 * 라이엇 공식 콘텐츠 API → 로컬 스냅샷(`data/riot-content.json`) 갱신.
 *
 *   RIOT_API_KEY=... npm run sync:riot          (키는 vault/환경변수에서만 — 출력 금지)
 *
 * ─ 무엇을 하나
 *   1) `GET /riftbound/content/v1/contents?locale=en` — 세트·카드 원문·버전.
 *   2) playriftbound.com 공식 갤러리(en-us)에서 publicCode → 카드 이미지 URL 을 맞춘다.
 *      (라이엇 API 의 media.url 은 기준 호스트가 문서화되지 않아 그대로 쓸 수 없다.)
 *   3) 두 결과를 정규화해 스냅샷으로 저장. 페이지·API 라우트는 라이브 호출이 실패하면 이 파일을 쓴다.
 *
 * ─ 안전장치
 *   카드가 0장이거나 세트가 6개 미만이면 쓰지 않고 실패한다(빈 스냅샷으로 사이트를 망가뜨리지 않게).
 */
import { writeFileSync } from "node:fs";
import { readFileSync } from "node:fs";

import {
  summarizeRiotContent,
  toRiotContent,
  type RiotRawContent,
} from "../src/lib/riot/normalize";

const BASE = (process.env.RIOT_CONTENT_BASE ?? "https://americas.api.riotgames.com").replace(/\/+$/, "");
const LOCALE = process.env.RIOT_CONTENT_LOCALE ?? "en";
const GALLERY = process.env.OPENSOURCE_CARDS_ENDPOINT ?? "https://playriftbound.com";
const OUT = new URL("../data/riot-content.json", import.meta.url);
const MIN_SETS = 6;

function loadEnv() {
  try {
    for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    /* .env.local 없으면 CI 환경변수만 쓴다 */
  }
}

/** 라이엇 API — 키는 헤더로만. 본문/로그에 절대 찍지 않는다. */
async function fetchContent(): Promise<RiotRawContent> {
  const key = process.env.RIOT_API_KEY?.trim();
  if (!key) throw new Error("RIOT_API_KEY 가 없습니다 (.env.local 또는 CI secret)");
  const url = `${BASE}/riftbound/content/v1/contents?locale=${encodeURIComponent(LOCALE)}`;
  const res = await fetch(url, {
    headers: { "X-Riot-Token": key, Accept: "application/json" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Riot Content API ${res.status} ${res.statusText}`);
  // 실제 응답은 { data: { game, version, lastUpdated, sets } } 로 한 겹 감싸져 온다.
  const json = (await res.json()) as RiotRawContent & { data?: RiotRawContent };
  return json.data ?? json;
}

/** playriftbound 공식 갤러리(en-us) → publicCode → 카드 이미지 URL. 실패해도 동기화는 계속한다. */
async function fetchImageIndex(): Promise<Record<string, string>> {
  const url = `${GALLERY}/en-us/card-gallery/`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const html = await res.text();
    const match = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(html);
    if (!match) throw new Error("__NEXT_DATA__ 없음");
    const data = JSON.parse(match[1]);
    const blades: { fragmentId?: string; cards?: { items?: unknown[] } }[] =
      data?.props?.pageProps?.page?.blades ?? [];
    const gallery = blades.find((b) => b.fragmentId === "card-gallery");
    const items = (gallery?.cards?.items ?? []) as {
      publicCode?: string;
      cardImage?: { url?: string };
    }[];
    const map: Record<string, string> = {};
    for (const c of items) if (c.publicCode && c.cardImage?.url) map[c.publicCode] = c.cardImage.url;
    return map;
  } catch (err) {
    console.warn(`  ⚠ 갤러리 이미지 인덱스 실패(${err instanceof Error ? err.message : err}) — 이미지 없이 저장`);
    return {};
  }
}

async function main() {
  loadEnv();

  console.log(`  Riot Content API ${BASE} (locale=${LOCALE}) …`);
  const raw = await fetchContent();
  console.log(`  응답 version=${raw.version} lastUpdated=${raw.lastUpdated} sets=${raw.sets?.length ?? 0}`);

  console.log(`  갤러리 이미지 인덱스 ${GALLERY}/en-us/card-gallery/ …`);
  const images = await fetchImageIndex();
  console.log(`  이미지 ${Object.keys(images).length}장 매칭`);

  const content = toRiotContent(raw, LOCALE, images);
  const summary = summarizeRiotContent(content);

  if (summary.setCount < MIN_SETS) throw new Error(`세트가 ${summary.setCount}개뿐 — 스냅샷 갱신 중단`);
  if (summary.cardCount < 1000) throw new Error(`카드가 ${summary.cardCount}장뿐 — 스냅샷 갱신 중단`);

  const withImages = content.sets.reduce((n, s) => n + s.cards.filter((c) => c.imageUrl).length, 0);
  const payload = {
    _source: `${BASE}/riftbound/content/v1/contents?locale=${LOCALE}`,
    _generated: new Date().toISOString().slice(0, 10),
    _note:
      "라이엇 공식 콘텐츠 API 스냅샷. 갱신은 `npm run sync:riot` (RIOT_API_KEY 필요). " +
      "이미지는 playriftbound 공식 갤러리(cmsassets.rgpub.io)에서 publicCode 로 맞춘 값.",
    ...content,
  };

  writeFileSync(OUT, JSON.stringify(payload));

  for (const s of summary.sets) {
    console.log(
      `  ${s.code.padEnd(4)} ${String(s.longName).padEnd(18)} 카드 ${String(s.cardCount).padStart(4)} (기본 ${s.baseCount}, 변형 ${s.cardCount - s.baseCount})`,
    );
  }
  console.log(
    `[sync-riot] ${summary.setCount}세트 · ${summary.cardCount}장(이미지 ${withImages}) → data/riot-content.json`,
  );
}

main().catch((err) => {
  console.error("[sync-riot] 실패:", err instanceof Error ? err.message : err);
  process.exit(1);
});

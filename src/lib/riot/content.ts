import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  toRiotContent,
  type RiotCard,
  type RiotContent,
  type RiotContentResult,
  type RiotRawContent,
  type RiotSet,
} from "./normalize";

/**
 * 라이엇 공식 리프트바운드 콘텐츠 API(`riftbound-content-v1`) 클라이언트.
 *
 *   GET {base}/riftbound/content/v1/contents?locale=en
 *   Header: X-Riot-Token: <RIOT_API_KEY>
 *
 * ─ 지금 무엇에 쓰나
 *   사이트의 **한국어 카드 DB(/cards)는 그대로 playriftbound ko-kr 갤러리**를 쓴다.
 *   공식 API 는 베타라 `locale=en` 만 200 을 주므로, 여기서는 영문 원문(카드명·룰 텍스트·
 *   수록 세트·버전)을 받아 **공식 원문 페이지(/cards/official)** 와 공개 API(`/api/riot/content`)에 쓴다.
 *   한국 한글화가 열리면 `RIOT_CONTENT_LOCALE` 만 바꿔 같은 파이프라인을 쓸 수 있다.
 *
 * ─ 왜 스냅샷 폴백이 있나
 *   빌드·재생성 시점에 API 가 죽어 있거나 키가 없는 프리뷰 배포에서도 페이지가 비지 않도록,
 *   `npm run sync:riot` 로 만든 `data/riot-content.json` 을 그대로 읽어 쓴다.
 *
 * ─ 비밀값
 *   키는 서버에서만 읽고 응답·로그·HTML 어디에도 남기지 않는다. (에러 메시지에 키를 넣지 말 것)
 */

export type { RiotCard, RiotContent, RiotContentResult, RiotSet };
export type RiotContentSource = RiotContentResult["source"];
export { summarizeRiotContent, sortRiotCards } from "./normalize";


export const RIOT_CONTENT_DEFAULT_BASE = "https://americas.api.riotgames.com";
/** API 재검증 주기 — 하루 4회면 카드 원문 갱신에 충분하다. */
export const RIOT_CONTENT_REVALIDATE = 60 * 60 * 6;

export function riotApiKey(): string | undefined {
  return process.env.RIOT_API_KEY?.trim() || undefined;
}

export function riotLocale(): string {
  return process.env.RIOT_CONTENT_LOCALE?.trim() || "en";
}

function riotBase(): string {
  return (process.env.RIOT_CONTENT_BASE?.trim() || RIOT_CONTENT_DEFAULT_BASE).replace(/\/+$/, "");
}

/** 라이엇 콘텐츠 API 원본 호출. 실패하면 던진다(키는 메시지에 넣지 않는다). */
export async function fetchRiotRawContent(
  locale = riotLocale(),
  revalidateSeconds = RIOT_CONTENT_REVALIDATE,
): Promise<RiotRawContent> {
  const key = riotApiKey();
  if (!key) throw new Error("RIOT_API_KEY 가 없습니다 (서버 환경변수로 넣어야 합니다)");

  const url = `${riotBase()}/riftbound/content/v1/contents?locale=${encodeURIComponent(locale)}`;
  const res = await fetch(url, {
    headers: { "X-Riot-Token": key, Accept: "application/json" },
    next: { revalidate: revalidateSeconds, tags: ["riot-content"] },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Riot Content API ${res.status} ${res.statusText}`);
  // 실제 응답은 { data: { game, version, lastUpdated, sets } } 로 한 겹 감싸져 온다.
  const json = (await res.json()) as RiotRawContent & { data?: RiotRawContent };
  return json.data ?? json;
}

// ── 스냅샷 (`npm run sync:riot`) ───────────────────────────────────

interface RiotSnapshot extends RiotContent {
  _source?: string;
  _generated?: string;
  _note?: string;
}

function snapshotPath(): string {
  return path.join(process.cwd(), "data", "riot-content.json");
}

/** 스냅샷은 이미 정규화된 모델이다(cards 에 imageUrl 포함). */
async function readSnapshot(): Promise<RiotContent | null> {
  try {
    const raw = JSON.parse(await readFile(snapshotPath(), "utf8")) as Partial<RiotSnapshot>;
    if (!Array.isArray(raw.sets) || raw.sets.length === 0) return null;
    return {
      game: raw.game ?? "riftbound",
      version: raw.version ?? "",
      lastUpdated: raw.lastUpdated ?? "",
      locale: raw.locale ?? "en",
      sets: raw.sets as RiotSet[],
    };
  } catch {
    return null;
  }
}

/**
 * 카드 이미지 인덱스 — publicCode → 이미지 URL.
 * 라이엇 API 의 `media.url` 은 상대 경로인데 기준 호스트가 문서에 없다
 * (RiotGames/developer-relations#1093, 2026-12 기준 미해결). 그래서 스냅샷을 만들 때
 * 라이엇 공식 사이트(playriftbound, cmsassets.rgpub.io) 이미지로 맞춰 저장해 두고 그걸 쓴다.
 */
async function imageIndex(): Promise<Record<string, string>> {
  const snapshot = await readSnapshot();
  const map: Record<string, string> = {};
  for (const set of snapshot?.sets ?? []) {
    for (const card of set.cards) if (card.imageUrl) map[card.publicCode] = card.imageUrl;
  }
  return map;
}

// ── 공개 진입점 ────────────────────────────────────────────────────

function emptyContent(): RiotContent {
  return { game: "riftbound", version: "", lastUpdated: "", locale: riotLocale(), sets: [] };
}

/**
 * 공식 콘텐츠 조회 — 라이브 → 스냅샷 순.
 * 절대 던지지 않는다(페이지/라우트가 빈 상태를 그릴 수 있게). 실패 사유는 `warning`.
 */
export async function getRiotContent(): Promise<RiotContentResult> {
  const fetchedAt = new Date().toISOString();
  let warning: string | undefined;

  try {
    const raw = await fetchRiotRawContent();
    const content = toRiotContent(raw, riotLocale(), await imageIndex());
    if (content.sets.some((s) => s.cardCount > 0)) return { content, source: "live", fetchedAt };
    warning = "Riot Content API 응답에 카드가 없습니다";
  } catch (err) {
    warning = err instanceof Error ? err.message : String(err);
  }

  const snapshot = await readSnapshot();
  if (snapshot) return { content: snapshot, source: "snapshot", warning, fetchedAt };

  return { content: emptyContent(), source: "empty", warning, fetchedAt };
}

/** 세트 코드로 한 세트만. */
export async function getRiotSet(code: string): Promise<{
  set: RiotSet | null;
  source: RiotContentResult["source"];
  content: RiotContent;
  fetchedAt: string;
  warning?: string;
}> {
  const { content, source, fetchedAt, warning } = await getRiotContent();
  const upper = code.trim().toUpperCase();
  return { set: content.sets.find((s) => s.code === upper) ?? null, source, content, fetchedAt, warning };
}

/** 정렬된 카드 목록 (기본 인쇄판 먼저). */
export function orderedRiotCards(set: RiotSet): RiotCard[] {
  const base = (a: RiotCard, b: RiotCard) =>
    Number(a.isAlt) - Number(b.isAlt) ||
    (a.collectorNumber ?? 0) - (b.collectorNumber ?? 0) ||
    a.id.localeCompare(b.id, "en");
  return [...set.cards].sort(base);
}

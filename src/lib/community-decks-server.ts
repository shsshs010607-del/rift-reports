import "server-only";

import { z } from "zod";

import { CARD_DOMAINS, DECK_RULES } from "@/lib/constants";
import { isBanned } from "@/lib/cards/banned";
import {
  buildDeckRefMaps,
  decodeDeck,
  decodeDeckCode,
  encodeDeck,
  encodeDeckCode,
  parseDeckCodeRefs,
} from "@/lib/deck/deck-code";
import { resolveDeck, sideCount, validateDeck, zoneCounts } from "@/lib/deck/deck-model";
import { parseDecklist } from "@/lib/deck/deck-text";
import { resolveCardText, type Card } from "@/lib/types/card";
import type { Deck } from "@/lib/types/deck";
import type { Database } from "@/lib/types/database";
import {
  COMMUNITY_DECK_DESC_MAX,
  COMMUNITY_DECK_TITLE_MAX,
  COMMUNITY_REPORT_REASONS,
  sanitizeCommunityQuery,
  type CommunityCardInfo,
  type CommunityDeckItem,
  type CommunityDeckLegendFacet,
  type CommunityDeckSort,
  type CommunityLegendInfo,
} from "@/lib/community-decks";

/**
 * /api/community-decks 서버 전용 스키마·검증·파서.
 * 입력 검증은 여기서 한 번만 하고, API 라우트는 결과를 그대로 쓴다.
 * 덱의 전설·영역·장수·금지 카드 여부는 클라이언트 값을 믿지 않고
 * 카드 DB와 덱 코드 디코더로 서버에서 다시 계산한다.
 */

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const stripControlChars = (v: string) => v.replace(CONTROL_CHARS, "");

export const communityDeckCreateSchema = z.object({
  title: z.preprocess(
    (v) => (typeof v === "string" ? stripControlChars(v) : v),
    z
      .string({ invalid_type_error: "제목을 입력해 주세요." })
      .trim()
      .min(1, "제목을 입력해 주세요.")
      .max(COMMUNITY_DECK_TITLE_MAX, `제목은 ${COMMUNITY_DECK_TITLE_MAX}자까지 쓸 수 있습니다.`),
  ),
  description: z
    .preprocess(
      (v) => (typeof v === "string" ? stripControlChars(v) : v),
      z.string().trim().max(COMMUNITY_DECK_DESC_MAX, `메모는 ${COMMUNITY_DECK_DESC_MAX}자까지 쓸 수 있습니다.`),
    )
    .optional()
    .nullable(),
  /** 덱 코드(rr1.…), 공유 링크, 구형 base64 덱 코드, 또는 텍스트 덱리스트. */
  deckInput: z.preprocess(
    (v) => (typeof v === "string" ? stripControlChars(v) : v),
    z
      .string({ invalid_type_error: "덱 코드를 붙여넣어 주세요." })
      .trim()
      .min(8, "덱 코드를 붙여넣어 주세요.")
      .max(8000, "덱리스트가 너무 깁니다."),
  ),
});

export const communityDeckReportSchema = z.object({
  reason: z
    .enum(COMMUNITY_REPORT_REASONS, {
      errorMap: () => ({ message: "신고 사유가 올바르지 않습니다." }),
    })
    .optional(),
});

export type CommunityDeckCreateInput = z.infer<typeof communityDeckCreateSchema>;

/** zod 오류 중 첫 번째 메시지를 사용자에게 보여 줄 한 줄로. */
export function firstZodMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "입력값을 확인해 주세요.";
}

/** DB BEFORE INSERT 트리거가 올려 보내는 30개 상한 초과 오류. */
export function isCommunityLimitError(error: unknown): boolean {
  if (!error) return false;
  const e = error as { code?: string; message?: string };
  return /community_decks_limit_reached/i.test(e.message ?? "");
}

/** 테이블이 아직 없거나 스키마 캐시에 없을 때(마이그레이션 미적용)를 구분한다. */
export function isMissingCommunityTable(error: unknown): boolean {
  if (!error) return false;
  const e = error as { code?: string; message?: string };
  if (e.code === "42P01" || e.code === "PGRST205") return true;
  return /community_deck.*(does not exist|schema cache)|Could not find the table/i.test(e.message ?? "");
}

export type CommunityDeckListParams = {
  legend?: string;
  domain?: string;
  q: string;
  sort: CommunityDeckSort;
  page: number;
  limit: number;
};

/** /api/community-decks GET 의 searchParams 를 검증·정규화한다. 잘못된 값은 기본값으로 돌린다. */
export function parseCommunityDeckListParams(sp: URLSearchParams): CommunityDeckListParams {
  const get = (k: string) => (sp.get(k) ?? "").trim();

  const legendRaw = get("legend").toUpperCase();
  const legend = /^[A-Z]\d{1,4}$/.test(legendRaw) ? legendRaw : undefined;

  const domainRaw = get("domain");
  const domain = CARD_DOMAINS.some((d) => d.slug === domainRaw) ? domainRaw : undefined;

  const sort: CommunityDeckSort = get("sort") === "likes" ? "likes" : "latest";

  const pageNum = Number.parseInt(get("page"), 10);
  const page = Number.isFinite(pageNum) && pageNum > 0 ? Math.min(pageNum, 500) : 1;

  const limitNum = Number.parseInt(get("limit"), 10);
  const limit = Number.isFinite(limitNum) && limitNum > 0 ? Math.min(limitNum, 24) : 12;

  return {
    legend,
    domain,
    q: sanitizeCommunityQuery(sp.get("q")),
    sort,
    page,
    limit,
  };
}

export type CommunityDeckRow = Database["public"]["Tables"]["community_decks"]["Row"];

/**
 * DB 행 → API 응답·화면용 유저 덱.
 * 내부 필드(user_id·report_count)는 밖으로 내보내지 않고, 보는 사람의 id 와 비교한 is_owner 만 남긴다.
 */
export function toCommunityDeckItem(
  row: CommunityDeckRow,
  viewerId: string | null,
  isLiked: boolean,
  legendName: string | null,
): CommunityDeckItem {
  const { user_id, report_count: _reportCount, ...rest } = row;
  void _reportCount;
  return {
    ...rest,
    domains: rest.domains ?? [],
    legend_name: legendName,
    is_owner: viewerId !== null && user_id === viewerId,
    is_liked: isLiked,
  };
}

/** 카드 목록 → 전설 ref 색인 (전설 이름·아트·영역). */
export function buildLegendIndex(cards: Card[], refById: Map<string, string>): Record<string, CommunityLegendInfo> {
  const out: Record<string, CommunityLegendInfo> = {};
  for (const c of cards) {
    if (c.type !== "legend") continue;
    const ref = refById.get(c.id);
    if (!ref || out[ref]) continue;
    out[ref] = {
      n: resolveCardText(c, "ko").name,
      en: c.localization.en.name,
      ko: c.localization.ko?.name ?? c.name,
      img: c.imageUrl ?? c.localization.en.imageUrl ?? null,
      domains: c.domains,
    };
  }
  return out;
}

/** 카드 목록 + 필요한 ref 집합 → ref 별 이름·타입 (클라이언트 미리보기용). */
export function buildCardInfoIndex(
  cards: Card[],
  refById: Map<string, string>,
  refs: Set<string>,
): Record<string, CommunityCardInfo> {
  const out: Record<string, CommunityCardInfo> = {};
  for (const c of cards) {
    const ref = refById.get(c.id);
    if (!ref || !refs.has(ref)) continue;
    out[ref] = {
      n: resolveCardText(c, "ko").name,
      en: c.localization.en.name,
      ko: c.localization.ko?.name ?? c.name,
      t: c.type,
    };
  }
  return out;
}

/** 유저 덱 코드들이 쓰는 ref 집합. */
export function collectUsedRefs(deckCodes: string[]): Set<string> {
  const used = new Set<string>();
  for (const code of deckCodes) {
    const parsed = parseDeckCodeRefs(code);
    if (!parsed) continue;
    if (parsed.legendRef) used.add(parsed.legendRef);
    if (parsed.championRef) used.add(parsed.championRef);
    for (const e of parsed.main) used.add(e.ref);
    for (const e of parsed.side) used.add(e.ref);
  }
  return used;
}

// ── 덱 입력 해석·검증 ───────────────────────────────────────────────────────

/** 덱리스트 텍스트의 카드 이름 비교용 정규화 (시뮬레이터 가져오기와 같은 규칙). */
function normDeckName(s: string): string {
  return s
    .toLowerCase()
    .replace(/\((starter|입문자)\)/g, "")
    .replace(/[,\-–]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildTextLookup(cards: Card[]): Map<string, Card> {
  const map = new Map<string, Card>();
  const put = (name: string | undefined | null, card: Card) => {
    if (!name) return;
    const key = normDeckName(name);
    if (!key) return;
    const prev = map.get(key);
    if (!prev) map.set(key, card);
  };
  for (const c of cards) {
    if (c.supertype === "token") continue;
    put(c.name, c);
    put(c.localization.en.name, c);
    put(c.localization.ko?.name, c);
  }
  return map;
}

export type CommunityDeckMeta = {
  legendCode: string;
  legendName: string;
  domains: string[];
  mainCount: number;
  sideCount: number;
  hasBanned: boolean;
};

export type ParsedDeckInput =
  | { ok: true; deck: Deck; deckCode: string; meta: CommunityDeckMeta }
  | { ok: false; error: string };

const SHORT_CODE_IN_URL_RE = /[?&]d=(rr1\.[A-Za-z0-9._-]+)/;
const SHORT_CODE_TOKEN_RE = /(rr1\.[A-Za-z0-9._-]+)/;
const LONG_CODE_IN_URL_RE = /[?&]deck=([A-Za-z0-9_-]+)/;
const LONG_CODE_TOKEN_RE = /^([A-Za-z0-9_-]{16,})$/;

/**
 * 덱 입력(짧은 덱 코드·공유 링크·구형 base64·텍스트 덱리스트)을 카드 DB 로 풀어
 * 규칙을 검증하고, 서버가 계산한 메타와 정규화된 덱 코드를 돌려준다.
 * 클라이언트가 보낸 전설·영역·장수·금지 여부는 전혀 쓰지 않는다.
 */
export function parseDeckInput(raw: string, cards: Card[]): ParsedDeckInput {
  const text = raw.trim();
  if (!text) return { ok: false, error: "덱 코드를 붙여넣어 주세요." };

  const pool = new Map(cards.map((c) => [c.id, c]));
  const { refById, idByRef } = buildDeckRefMaps(cards);
  const fail = (error: string): ParsedDeckInput => ({ ok: false, error });

  let deck: Deck | null = null;

  // 1) 짧은 덱 코드 (rr1.…) — 공유 링크 안에 있어도 인식
  const shortCode = text.match(SHORT_CODE_IN_URL_RE)?.[1] ?? text.match(SHORT_CODE_TOKEN_RE)?.[1];
  if (shortCode) {
    const refs = parseDeckCodeRefs(shortCode);
    if (!refs) return fail("덱 코드를 해석하지 못했습니다. 코드를 다시 확인해 주세요.");
    // 카드 DB에 없는 ref 는 조용히 버리지 않고 거절한다(장수가 몰래 줄어드는 것 방지).
    const missing: string[] = [];
    if (refs.legendRef && !idByRef.has(refs.legendRef)) missing.push(refs.legendRef);
    if (refs.championRef && !idByRef.has(refs.championRef)) missing.push(refs.championRef);
    for (const e of [...refs.main, ...refs.side]) if (!idByRef.has(e.ref)) missing.push(e.ref);
    if (missing.length) {
      return fail(`덱 코드에 카드 DB에 없는 카드가 있습니다: ${[...new Set(missing)].slice(0, 4).join(", ")}`);
    }
    deck = decodeDeckCode(shortCode, idByRef);
    if (!deck) return fail("덱 코드를 해석하지 못했습니다. 코드를 다시 확인해 주세요.");
  }

  // 2) 구형 base64 덱 코드 / 공유 링크(?deck=)
  if (!deck) {
    const longCode = text.match(LONG_CODE_IN_URL_RE)?.[1] ?? text.match(LONG_CODE_TOKEN_RE)?.[1];
    if (longCode) {
      const decoded = decodeDeck(longCode);
      if (decoded) {
        const ids = [
          decoded.legendId,
          decoded.championId,
          ...decoded.entries.map((e) => e.id),
          ...(decoded.side ?? []).map((e) => e.id),
        ].filter((id): id is string => Boolean(id));
        const unknown = ids.filter((id) => !pool.has(id));
        if (unknown.length) {
          return fail(`덱 코드에 카드 DB에 없는 카드가 있습니다: ${[...new Set(unknown)].slice(0, 3).join(", ")}`);
        }
        deck = decoded;
      }
    }
  }

  // 3) 텍스트 덱리스트 (리프트아틀라스 형식·한글/영문 카드명)
  if (!deck) {
    const parsed = parseDecklist(text);
    const lookup = buildTextLookup(cards);
    const find = (name: string | null): Card | null => (name ? lookup.get(normDeckName(name)) ?? null : null);

    const missing: string[] = [];
    let legendCard: Card | null = null;
    let championCard: Card | null = null;
    if (parsed.legendName) {
      const card = find(parsed.legendName);
      if (card && card.type === "legend") legendCard = card;
      else missing.push(parsed.legendName);
    }
    if (parsed.championName) {
      const card = find(parsed.championName);
      if (card && card.type === "champion") championCard = card;
      else missing.push(parsed.championName);
    }

    const entries = new Map<string, number>();
    const side = new Map<string, number>();
    for (const line of parsed.lines) {
      const card = find(line.name);
      if (!card) {
        if (missing.length < 20) missing.push(line.name);
        continue;
      }
      if (card.type === "legend") {
        legendCard = card;
        continue;
      }
      if (line.section === "side") side.set(card.id, (side.get(card.id) ?? 0) + line.qty);
      else entries.set(card.id, (entries.get(card.id) ?? 0) + line.qty);
    }

    if (missing.length) {
      return fail(`못 찾은 카드: ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? " 외" : ""}`);
    }
    if (!legendCard && !championCard && entries.size === 0 && side.size === 0) {
      return fail("덱리스트를 해석하지 못했습니다. 덱 코드나 텍스트 형식을 확인하세요.");
    }
    // 텍스트 덱리스트의 룬은 12장까지 한 이름으로 들어간다.
    deck = {
      name: "",
      legendId: legendCard?.id ?? null,
      championId: championCard?.id ?? null,
      entries: [...entries].map(([id, qty]) => ({ id, qty })),
      side: [...side].map(([id, qty]) => ({ id, qty })),
    };
  }

  // ── 카드 DB 기준으로 다시 계산·검증 ────────────────────────────────────
  const allIds = [
    deck.legendId,
    deck.championId,
    ...deck.entries.map((e) => e.id),
    ...(deck.side ?? []).map((e) => e.id),
  ].filter((id): id is string => Boolean(id));
  const unknownIds = allIds.filter((id) => !pool.has(id));
  if (unknownIds.length) {
    return fail(`덱 코드에 카드 DB에 없는 카드가 있습니다: ${[...new Set(unknownIds)].slice(0, 3).join(", ")}`);
  }

  const rd = resolveDeck(deck, pool);
  if (!rd.legend) return fail("전설이 없는 덱은 올릴 수 없습니다.");
  if (!rd.champion) return fail("선발 챔피언이 없는 덱은 올릴 수 없습니다.");
  if ([...rd.sections.main, ...rd.sections.battlefield, ...rd.sections.rune, ...rd.side].some((e) => e.card.type === "legend")) {
    return fail("전설 카드는 주 덱·사이드덱에 넣을 수 없습니다.");
  }

  const counts = zoneCounts(rd);
  if (counts.main !== DECK_RULES.mainMin) {
    return fail(`주 덱은 정확히 ${DECK_RULES.mainMin}장이어야 합니다 (현재 ${counts.main}장).`);
  }
  if (counts.rune !== DECK_RULES.runeCount) {
    return fail(`룬은 정확히 ${DECK_RULES.runeCount}장이어야 합니다 (현재 ${counts.rune}장).`);
  }
  if (counts.battlefield !== DECK_RULES.battlefieldCount) {
    return fail(`전장은 정확히 ${DECK_RULES.battlefieldCount}장이어야 합니다 (현재 ${counts.battlefield}장).`);
  }
  const sideN = sideCount(rd);
  if (sideN > DECK_RULES.sideCount) {
    return fail(`사이드덱은 최대 ${DECK_RULES.sideCount}장까지입니다 (현재 ${sideN}장).`);
  }

  const firstError = validateDeck(rd).find((i) => i.level === "error");
  if (firstError) return fail(firstError.message);

  // 정규화된 덱 코드 — 짧은 코드(rr1…)가 기본, 드물게 참조가 없는 카드가 있으면 base64 로.
  const legendCode = refById.get(rd.legend.id);
  if (!legendCode) return fail("이 전설 카드는 덱 코드로 저장할 수 없습니다. 다른 전설을 골라 주세요.");
  const normalized: Deck = { ...deck, name: "" };
  const shortEncoded = encodeDeckCode(normalized, refById);
  const deckCode = shortEncoded ?? encodeDeck(normalized);
  if (!deckCode || deckCode.length > 2000) return fail("덱 코드가 너무 깁니다.");

  const allCards: Card[] = [
    rd.legend,
    rd.champion,
    ...rd.sections.battlefield.map((e) => e.card),
    ...rd.sections.rune.map((e) => e.card),
    ...rd.sections.main.map((e) => e.card),
    ...rd.side.map((e) => e.card),
  ];
  const hasBanned = allCards.some((c) => isBanned(c.id) || c.printings.some((p) => isBanned(p.id)));

  return {
    ok: true,
    deck: normalized,
    deckCode,
    meta: {
      legendCode,
      legendName: resolveCardText(rd.legend, "ko").name,
      domains: rd.legend.domains.slice(0, 2),
      mainCount: counts.main,
      sideCount: sideN,
      hasBanned,
    },
  };
}

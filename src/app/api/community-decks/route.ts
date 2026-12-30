import { NextRequest, NextResponse } from "next/server";

import { getCardService } from "@/lib/services/cardService";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { buildDeckRefMaps, parseDeckCodeRefs } from "@/lib/deck/deck-code";
import type { Card } from "@/lib/types/card";
import {
  COMMUNITY_DECK_LIMIT_MESSAGE,
  COMMUNITY_DECK_MAX_PER_USER,
  COMMUNITY_DECK_NOT_READY_MESSAGE,
  type CommunityCardInfo,
  type CommunityDeckItem,
  type CommunityDeckLegendFacet,
  type CommunityDeckListResponse,
} from "@/lib/community-decks";
import {
  buildCardInfoIndex,
  buildLegendIndex,
  collectUsedRefs,
  communityDeckCreateSchema,
  firstZodMessage,
  isCommunityLimitError,
  isMissingCommunityTable,
  parseCommunityDeckListParams,
  parseDeckInput,
  toCommunityDeckItem,
  type CommunityDeckRow,
} from "@/lib/community-decks-server";

/**
 * /api/community-decks — 유저 덱 레시피 목록·공개 업로드.
 *
 * GET  : 공개 목록(활성 덱만). legend·domain·q·sort·page 필터 + 페이지네이션.
 *        user_id·report_count 는 응답에 넣지 않고 is_owner·is_liked 만 내려준다.
 * POST : 로그인 사용자만. 전설·영역·장수·금지 카드 포함 여부는 카드 DB와 덱 코드
 *        디코더로 서버에서 다시 계산한다(클라이언트가 보낸 값을 믿지 않는다).
 *
 * 테이블(supabase/migrations/20261231000004_community_decks.sql)이 아직 없으면
 * 목록은 200 + ready:false 로 빈 결과를 돌려주고, 등록은 503 으로 안내한다.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

/** 쿠키 세션의 로그인 사용자 id(비로그인이면 null). is_owner·is_liked 계산에만 쓴다. */
async function currentUserId(): Promise<string | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

/** 응답에 들어 있는 덱들이 쓰는 카드 이름·전설 이름을 카드 DB에서 만든다. */
async function buildLookup(rows: CommunityDeckRow[]): Promise<{
  cards: Record<string, CommunityCardInfo>;
  legendNames: Record<string, string>;
}> {
  if (rows.length === 0) return { cards: {}, legendNames: {} };
  try {
    const all: Card[] = await getCardService().getAllCards();
    const { refById } = buildDeckRefMaps(all);
    const legends = buildLegendIndex(all, refById);
    const used = collectUsedRefs(rows.map((r) => r.deck_code));
    const cards = buildCardInfoIndex(all, refById, used);
    const legendNames: Record<string, string> = {};
    for (const [code, info] of Object.entries(legends)) legendNames[code] = info.n;
    return { cards, legendNames };
  } catch (err) {
    console.error("[api/community-decks] card lookup", err);
    return { cards: {}, legendNames: {} };
  }
}

export async function GET(req: NextRequest) {
  const params = parseCommunityDeckListParams(req.nextUrl.searchParams);
  const empty: CommunityDeckListResponse = {
    items: [],
    cards: {},
    legendFacets: [],
    total: 0,
    page: params.page,
    limit: params.limit,
    hasMore: false,
    ready: true,
  };

  if (!hasSupabaseEnv) {
    return NextResponse.json<CommunityDeckListResponse>({ ...empty, ready: false }, { headers: NO_STORE });
  }

  try {
    const admin = createAdminClient();

    let query = admin.from("community_decks").select("*", { count: "exact" }).eq("status", "active");
    if (params.legend) query = query.eq("legend_code", params.legend);
    if (params.domain) query = query.contains("domains", [params.domain]);
    if (params.q) {
      // search 는 화이트리스트 문자만 남긴 값 — PostgREST or() 구분자(쉼표·괄호)가 들어갈 수 없다.
      const q = params.q;
      query = query.or(`title.ilike.%${q}%,author_name.ilike.%${q}%,description.ilike.%${q}%`);
    }
    if (params.sort === "likes") {
      query = query.order("like_count", { ascending: false }).order("created_at", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    const from = (params.page - 1) * params.limit;
    const { data, count, error } = await query.range(from, from + params.limit - 1);

    if (error) {
      if (isMissingCommunityTable(error)) {
        console.warn("[api/community-decks] community_decks table missing:", error.message);
        return NextResponse.json<CommunityDeckListResponse>({ ...empty, ready: false }, { headers: NO_STORE });
      }
      // 페이지 번호가 목록 끝을 넘으면 빈 페이지로 답한다(PostgREST 416 상당).
      if ((error as { code?: string }).code === "PGRST103") {
        return NextResponse.json<CommunityDeckListResponse>({ ...empty, hasMore: false }, { headers: NO_STORE });
      }
      console.error("[api/community-decks] GET", error);
      return NextResponse.json(
        { error: "유저 덱 목록을 불러오지 못했습니다." },
        { status: 500, headers: NO_STORE },
      );
    }

    const rows = data ?? [];
    const viewerId = await currentUserId();

    let likedSet = new Set<string>();
    if (viewerId && rows.length > 0) {
      const { data: likes } = await admin
        .from("community_deck_likes")
        .select("deck_id")
        .eq("user_id", viewerId)
        .in("deck_id", rows.map((r) => r.id));
      likedSet = new Set((likes ?? []).map((l) => l.deck_id));
    }

    // 전설별 칩 개수 — 활성 덱 전체 기준.
    let legendFacets: CommunityDeckLegendFacet[] = [];
    const { data: facetRows } = await admin
      .from("community_decks")
      .select("legend_code")
      .eq("status", "active")
      .limit(1000);
    if (facetRows) {
      const facetMap = new Map<string, number>();
      for (const r of facetRows) facetMap.set(r.legend_code, (facetMap.get(r.legend_code) ?? 0) + 1);
      legendFacets = [...facetMap.entries()]
        .map(([code, c]) => ({ code, count: c }))
        .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));
    }

    const { cards, legendNames } = await buildLookup(rows);
    const items: CommunityDeckItem[] = rows.map((row) =>
      toCommunityDeckItem(row, viewerId, likedSet.has(row.id), legendNames[row.legend_code] ?? null),
    );
    const total = count ?? items.length;

    return NextResponse.json<CommunityDeckListResponse>(
      {
        items,
        cards,
        legendFacets,
        total,
        page: params.page,
        limit: params.limit,
        hasMore: from + items.length < total,
        ready: true,
      },
      { headers: NO_STORE },
    );
  } catch (err) {
    console.error("[api/community-decks] GET", err);
    return NextResponse.json(
      { error: "유저 덱 목록을 불러오지 못했습니다." },
      { status: 500, headers: NO_STORE },
    );
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "요청 본문이 올바르지 않습니다." }, { status: 400, headers: NO_STORE });
  }

  const parsed = communityDeckCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: firstZodMessage(parsed.error) }, { status: 400, headers: NO_STORE });
  }
  const input = parsed.data;

  try {
    // 로그인 확인은 쿠키 세션(auth.getUser)으로 한다 — 요청 본문의 id 를 믿지 않는다.
    const session = await createClient();
    const { data: auth } = await session.auth.getUser();
    const user = auth.user;
    if (!user) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401, headers: NO_STORE });
    }

    // 카드 DB로 덱을 풀어 규칙을 검증하고 전설·영역·장수·금지 여부를 다시 계산한다.
    let cards: Card[];
    try {
      cards = await getCardService().getAllCards();
    } catch (err) {
      console.error("[api/community-decks] card DB", err);
      return NextResponse.json(
        { error: "카드 DB를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요." },
        { status: 503, headers: NO_STORE },
      );
    }

    const result = parseDeckInput(input.deckInput, cards);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400, headers: NO_STORE });
    }
    const { deckCode, meta } = result;

    // 쓰기는 service_role 로 한다(로그인 사용자의 직접 INSERT/UPDATE grant 는 없음).
    // 모든 조건은 여기서 user.id 로만 거른다.
    const admin = createAdminClient();

    const { count, error: countError } = await admin
      .from("community_decks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "active");
    if (countError) {
      if (isMissingCommunityTable(countError)) {
        return NextResponse.json({ error: COMMUNITY_DECK_NOT_READY_MESSAGE }, { status: 503, headers: NO_STORE });
      }
      console.error("[api/community-decks] count", countError);
      return NextResponse.json({ error: "덱을 올리지 못했습니다." }, { status: 500, headers: NO_STORE });
    }
    if ((count ?? 0) >= COMMUNITY_DECK_MAX_PER_USER) {
      return NextResponse.json({ error: COMMUNITY_DECK_LIMIT_MESSAGE }, { status: 429, headers: NO_STORE });
    }

    const description = input.description?.trim() ? input.description.trim().slice(0, 1000) : null;

    const { data: row, error } = await admin
      .from("community_decks")
      .insert({
        user_id: user.id,
        title: input.title,
        description,
        deck_code: deckCode,
        legend_code: meta.legendCode,
        domains: meta.domains,
        main_count: meta.mainCount,
        side_count: meta.sideCount,
        has_banned: meta.hasBanned,
        status: "active",
      })
      .select("*")
      .single();

    if (error) {
      if (isMissingCommunityTable(error)) {
        return NextResponse.json({ error: COMMUNITY_DECK_NOT_READY_MESSAGE }, { status: 503, headers: NO_STORE });
      }
      if (isCommunityLimitError(error)) {
        return NextResponse.json({ error: COMMUNITY_DECK_LIMIT_MESSAGE }, { status: 429, headers: NO_STORE });
      }
      console.error("[api/community-decks] POST", error);
      return NextResponse.json({ error: "덱을 올리지 못했습니다. 입력값을 확인해 주세요." }, { status: 400, headers: NO_STORE });
    }

    return NextResponse.json(
      { ok: true, item: toCommunityDeckItem(row, user.id, false, meta.legendName) },
      { status: 201, headers: NO_STORE },
    );
  } catch (err) {
    console.error("[api/community-decks] POST", err);
    return NextResponse.json({ error: "덱을 올리지 못했습니다." }, { status: 500, headers: NO_STORE });
  }
}

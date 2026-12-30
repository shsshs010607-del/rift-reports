import { NextResponse } from "next/server";

import { getCardService } from "@/lib/services/cardService";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { buildDeckRefMaps } from "@/lib/deck/deck-code";
import type { Card } from "@/lib/types/card";
import type { CommunityCardInfo } from "@/lib/community-decks";
import { COMMUNITY_DECK_NOT_READY_MESSAGE } from "@/lib/community-decks";
import {
  buildCardInfoIndex,
  buildLegendIndex,
  collectUsedRefs,
  isMissingCommunityTable,
  toCommunityDeckItem,
} from "@/lib/community-decks-server";

/**
 * /api/community-decks/[id] — 유저 덱 단건 조회·삭제.
 *
 * GET    : 공개 덱(active) 조회. 숨김 덱은 작성자 본인에게만 보인다.
 * DELETE : 작성자 본인만. 쿠키 세션(auth.getUser) 확인 뒤 service_role 로 지우되
 *          모든 조건에 user_id = 세션 사용자 id 를 붙인다.
 * 응답에 user_id·report_count 는 넣지 않는다(is_owner·is_liked 만).
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: RouteContext) {
  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "덱을 찾을 수 없습니다." }, { status: 404, headers: NO_STORE });
  }
  try {
    const session = await createClient();
    const { data: auth } = await session.auth.getUser();
    const viewerId = auth.user?.id ?? null;

    const admin = createAdminClient();
    const { data: row, error } = await admin.from("community_decks").select("*").eq("id", id).maybeSingle();
    if (error) {
      if (isMissingCommunityTable(error)) {
        return NextResponse.json({ error: COMMUNITY_DECK_NOT_READY_MESSAGE }, { status: 503, headers: NO_STORE });
      }
      console.error("[api/community-decks/:id] GET", error);
      return NextResponse.json({ error: "덱을 불러오지 못했습니다." }, { status: 500, headers: NO_STORE });
    }
    // 숨김 덱은 작성자 본인에게만.
    if (!row || (row.status === "hidden" && row.user_id !== viewerId)) {
      return NextResponse.json({ error: "덱을 찾을 수 없습니다." }, { status: 404, headers: NO_STORE });
    }

    let isLiked = false;
    let cards: Record<string, CommunityCardInfo> = {};
    let legendNames: Record<string, string> = {};
    try {
      if (viewerId) {
        const { data: like } = await admin
          .from("community_deck_likes")
          .select("deck_id")
          .eq("deck_id", id)
          .eq("user_id", viewerId)
          .maybeSingle();
        isLiked = Boolean(like);
      }
    } catch {
      /* 추천 여부는 실패해도 조회는 계속 */
    }
    try {
      const all: Card[] = await getCardService().getAllCards();
      const { refById } = buildDeckRefMaps(all);
      const legends = buildLegendIndex(all, refById);
      for (const [code, info] of Object.entries(legends)) legendNames[code] = info.n;
      cards = buildCardInfoIndex(all, refById, collectUsedRefs([row.deck_code]));
    } catch (err) {
      console.error("[api/community-decks/:id] card lookup", err);
    }

    return NextResponse.json(
      {
        item: toCommunityDeckItem(row, viewerId, isLiked, legendNames[row.legend_code] ?? null),
        cards,
      },
      { headers: NO_STORE },
    );
  } catch (err) {
    console.error("[api/community-decks/:id] GET", err);
    return NextResponse.json({ error: "덱을 불러오지 못했습니다." }, { status: 500, headers: NO_STORE });
  }
}

export async function DELETE(_req: Request, ctx: RouteContext) {
  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "덱을 찾을 수 없습니다." }, { status: 404, headers: NO_STORE });
  }
  try {
    const session = await createClient();
    const { data: auth } = await session.auth.getUser();
    if (!auth.user) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401, headers: NO_STORE });
    }

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("community_decks")
      .delete()
      .eq("id", id)
      .eq("user_id", auth.user.id)
      .select("id");

    if (error) {
      if (isMissingCommunityTable(error)) {
        return NextResponse.json({ error: COMMUNITY_DECK_NOT_READY_MESSAGE }, { status: 503, headers: NO_STORE });
      }
      console.error("[api/community-decks/:id] DELETE", error);
      return NextResponse.json({ error: "덱을 삭제하지 못했습니다." }, { status: 400, headers: NO_STORE });
    }
    if (!data || data.length === 0) {
      return NextResponse.json(
        { error: "덱을 찾을 수 없거나 삭제 권한이 없습니다." },
        { status: 404, headers: NO_STORE },
      );
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  } catch (err) {
    console.error("[api/community-decks/:id] DELETE", err);
    return NextResponse.json({ error: "덱을 삭제하지 못했습니다." }, { status: 500, headers: NO_STORE });
  }
}

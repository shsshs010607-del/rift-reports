import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { COMMUNITY_DECK_NOT_READY_MESSAGE } from "@/lib/community-decks";
import { isMissingCommunityTable } from "@/lib/community-decks-server";

/**
 * POST /api/community-decks/[id]/like — 추천(좋아요) 토글.
 *
 * 로그인 사용자만. 쿠키 세션(auth.getUser)의 user id 로만 추천 기록을 쓰고,
 * 추천 기록·카운터 갱신은 service_role 전용 RPC(toggle_community_deck_like)가 한 번에 처리한다.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type RouteContext = { params: Promise<{ id: string }> };

type LikeRpcResult = {
  ok?: boolean;
  error?: string;
  liked?: boolean;
  like_count?: number;
};

export async function POST(_req: Request, ctx: RouteContext) {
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
    const { data, error } = await admin.rpc("toggle_community_deck_like", {
      p_deck_id: id,
      p_user_id: auth.user.id,
    });

    if (error) {
      if (isMissingCommunityTable(error)) {
        return NextResponse.json({ error: COMMUNITY_DECK_NOT_READY_MESSAGE }, { status: 503, headers: NO_STORE });
      }
      console.error("[api/community-decks/:id/like] rpc", error);
      return NextResponse.json({ error: "추천을 처리하지 못했습니다." }, { status: 500, headers: NO_STORE });
    }

    const result = (data ?? {}) as LikeRpcResult;
    if (!result.ok) {
      if (result.error === "not_found") {
        return NextResponse.json({ error: "덱을 찾을 수 없습니다." }, { status: 404, headers: NO_STORE });
      }
      return NextResponse.json({ error: "추천을 처리하지 못했습니다." }, { status: 500, headers: NO_STORE });
    }

    return NextResponse.json(
      { ok: true, liked: Boolean(result.liked), like_count: Number(result.like_count) || 0 },
      { headers: NO_STORE },
    );
  } catch (err) {
    console.error("[api/community-decks/:id/like] POST", err);
    return NextResponse.json({ error: "추천을 처리하지 못했습니다." }, { status: 500, headers: NO_STORE });
  }
}

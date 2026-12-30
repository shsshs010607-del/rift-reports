import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { normalizeContactLink } from "@/lib/market";
import { firstZodMessage, isMissingMarketTable, marketUpdateSchema, toMarketItem } from "@/lib/market-server";
import type { Database } from "@/lib/types/database";

/**
 * /api/market/[id] — 매물 단건 조회·수정·삭제.
 *
 * GET    : 공개 매물(거래가능·예약중·거래완료) 조회. 숨김 매물은 작성자 본인에게만 보인다.
 * PATCH  : 작성자 본인만. 상태 전환(거래가능·예약중·거래완료)과 표시 필드 수정.
 * DELETE : 작성자 본인만.
 *
 * 로그인 확인은 쿠키 세션(auth.getUser)으로 하고, DB 쓰기는 service_role 로 하되
 * 모든 쿼리에 user_id = 세션 사용자 id 조건을 붙인다(로그인 사용자의 직접 쓰기 grant 는 없음).
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: RouteContext) {
  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "매물을 찾을 수 없습니다." }, { status: 404 });
  }
  try {
    const session = await createClient();
    const { data: auth } = await session.auth.getUser();
    const viewerId = auth.user?.id ?? null;

    const admin = createAdminClient();
    const { data, error } = await admin.from("market_listings").select("*").eq("id", id).maybeSingle();
    if (error) {
      if (isMissingMarketTable(error)) {
        return NextResponse.json({ error: "거래 게시판이 아직 준비 중입니다." }, { status: 503 });
      }
      console.error("[api/market/:id] GET", error);
      return NextResponse.json({ error: "매물을 불러오지 못했습니다." }, { status: 500 });
    }
    // 숨김 매물은 작성자 본인에게만 (RLS '본인 읽기' 와 같은 규칙).
    if (!data || (data.status === "hidden" && data.user_id !== viewerId)) {
      return NextResponse.json({ error: "매물을 찾을 수 없습니다." }, { status: 404 });
    }
    return NextResponse.json({ item: toMarketItem(data, viewerId) }, { headers: NO_STORE });
  } catch (err) {
    console.error("[api/market/:id] GET", err);
    return NextResponse.json({ error: "매물을 불러오지 못했습니다." }, { status: 500 });
  }
}

export async function PATCH(req: Request, ctx: RouteContext) {
  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "매물을 찾을 수 없습니다." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "요청 본문이 올바르지 않습니다." }, { status: 400 });
  }
  const parsed = marketUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: firstZodMessage(parsed.error) }, { status: 400 });
  }
  const input = parsed.data;

  const update: Database["public"]["Tables"]["market_listings"]["Update"] = {};
  if (input.status !== undefined) update.status = input.status;
  if (input.language !== undefined) update.language = input.language;
  if (input.isFoil !== undefined) update.is_foil = input.isFoil;
  if (input.condition !== undefined) update.condition = input.condition;
  if (input.grade !== undefined) update.grade = input.grade;
  if (input.priceKrw !== undefined) update.price_krw = input.priceKrw;
  if (input.quantity !== undefined) update.quantity = input.quantity;
  if (input.tradeMethod !== undefined) update.trade_method = input.tradeMethod;
  if (input.region !== undefined) update.region = input.region?.trim() ? input.region.trim().slice(0, 40) : null;
  if (input.note !== undefined) update.note = input.note?.trim() ? input.note.trim().slice(0, 120) : null;
  if (input.contactLink !== undefined) {
    const contact = normalizeContactLink(input.contactLink);
    if (!contact) {
      return NextResponse.json(
        { error: "연락 링크는 https:// 로 시작하는 주소만 올릴 수 있습니다." },
        { status: 400 },
      );
    }
    update.contact_link = contact;
  }

  try {
    const session = await createClient();
    const { data: auth } = await session.auth.getUser();
    if (!auth.user) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("market_listings")
      .update(update)
      .eq("id", id)
      .eq("user_id", auth.user.id)
      .in("status", ["active", "reserved", "sold"])
      .select("*")
      .maybeSingle();

    if (error) {
      if (isMissingMarketTable(error)) {
        return NextResponse.json({ error: "거래 게시판이 아직 준비 중입니다." }, { status: 503 });
      }
      console.error("[api/market/:id] PATCH", error);
      return NextResponse.json({ error: "매물을 수정하지 못했습니다." }, { status: 400 });
    }
    if (!data) {
      return NextResponse.json(
        { error: "매물을 찾을 수 없거나 수정 권한이 없습니다." },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, item: toMarketItem(data, auth.user.id) }, { headers: NO_STORE });
  } catch (err) {
    console.error("[api/market/:id] PATCH", err);
    return NextResponse.json({ error: "매물을 수정하지 못했습니다." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: RouteContext) {
  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "매물을 찾을 수 없습니다." }, { status: 404 });
  }
  try {
    const session = await createClient();
    const { data: auth } = await session.auth.getUser();
    if (!auth.user) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("market_listings")
      .delete()
      .eq("id", id)
      .eq("user_id", auth.user.id)
      .select("id");

    if (error) {
      if (isMissingMarketTable(error)) {
        return NextResponse.json({ error: "거래 게시판이 아직 준비 중입니다." }, { status: 503 });
      }
      console.error("[api/market/:id] DELETE", error);
      return NextResponse.json({ error: "매물을 삭제하지 못했습니다." }, { status: 400 });
    }
    if (!data || data.length === 0) {
      return NextResponse.json(
        { error: "매물을 찾을 수 없거나 삭제 권한이 없습니다." },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  } catch (err) {
    console.error("[api/market/:id] DELETE", err);
    return NextResponse.json({ error: "매물을 삭제하지 못했습니다." }, { status: 500 });
  }
}

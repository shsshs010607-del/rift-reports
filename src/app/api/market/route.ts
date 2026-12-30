import { NextRequest, NextResponse } from "next/server";

import { getCardService } from "@/lib/services/cardService";
import { createPublicClient } from "@/lib/supabase/public";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { cardNumber } from "@/lib/types/card";
import { MARKET_MAX_ACTIVE_PER_USER, normalizeContactLink, type MarketListResponse } from "@/lib/market";
import {
  firstZodMessage,
  isMissingMarketTable,
  marketCreateSchema,
  parseMarketListParams,
} from "@/lib/market-server";

/**
 * /api/market — 개인 간(P2P) 카드 거래 매물 목록·등록.
 *
 * GET  : 공개 목록. type·q·language·foil·status·sort·page 필터 + 페이지네이션.
 * POST : 로그인 사용자만. 카드 정보는 클라이언트 값을 믿지 않고 카드 DB에서 다시 찾아 채운다.
 *
 * 테이블(supabase/migrations/20261231000000_market_listings.sql)이 아직 없으면
 * 목록은 200 + ready:false 로 빈 결과를 돌려주고, 등록은 503 으로 안내한다.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };
const NOT_READY_MESSAGE = "거래 게시판이 아직 준비 중입니다. 잠시 후 다시 시도해 주세요.";

export async function GET(req: NextRequest) {
  const params = parseMarketListParams(req.nextUrl.searchParams);
  const empty: MarketListResponse = {
    items: [],
    total: 0,
    page: params.page,
    limit: params.limit,
    hasMore: false,
    ready: true,
  };

  if (!hasSupabaseEnv) {
    return NextResponse.json<MarketListResponse>({ ...empty, ready: false }, { headers: NO_STORE });
  }

  try {
    const supabase = createPublicClient();
    const nowIso = new Date().toISOString();

    let query = supabase
      .from("market_listings")
      .select("*", { count: "exact" })
      .gt("expires_at", nowIso);

    if (params.status === "all") query = query.in("status", ["active", "reserved", "sold"]);
    else query = query.eq("status", params.status);

    if (params.type) query = query.eq("type", params.type);
    if (params.language) query = query.eq("language", params.language);
    if (params.foil !== undefined) query = query.eq("is_foil", params.foil);

    if (params.q) {
      const q = params.q;
      query = query.or(
        `card_name_ko.ilike.%${q}%,card_name_en.ilike.%${q}%,card_code.ilike.%${q}%`,
      );
    }

    if (params.sort === "price_asc") {
      query = query.order("price_krw", { ascending: true }).order("created_at", { ascending: false });
    } else if (params.sort === "price_desc") {
      query = query.order("price_krw", { ascending: false }).order("created_at", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    const from = (params.page - 1) * params.limit;
    const { data, count, error } = await query.range(from, from + params.limit - 1);

    if (error) {
      if (isMissingMarketTable(error)) {
        console.warn("[api/market] market_listings table missing:", error.message);
        return NextResponse.json<MarketListResponse>({ ...empty, ready: false }, { headers: NO_STORE });
      }
      console.error("[api/market] GET", error);
      return NextResponse.json(
        { error: "매물 목록을 불러오지 못했습니다." },
        { status: 500, headers: NO_STORE },
      );
    }

    const items = data ?? [];
    const total = count ?? items.length;
    return NextResponse.json<MarketListResponse>(
      {
        items,
        total,
        page: params.page,
        limit: params.limit,
        hasMore: from + items.length < total,
        ready: true,
      },
      { headers: NO_STORE },
    );
  } catch (err) {
    console.error("[api/market] GET", err);
    return NextResponse.json(
      { error: "매물 목록을 불러오지 못했습니다." },
      { status: 500, headers: NO_STORE },
    );
  }
}

function authorNameOf(
  user: { email?: string | null; user_metadata?: Record<string, unknown> },
  profileName?: string | null,
): string {
  const meta = user.user_metadata ?? {};
  const pick = [profileName, meta.name, meta.full_name, meta.nickname]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .map((v) => v.trim());
  const raw = pick[0] ?? (user.email ? user.email.split("@")[0] : "") ?? "거래자";
  return raw.slice(0, 24) || "거래자";
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "요청 본문이 올바르지 않습니다." }, { status: 400 });
  }

  const parsed = marketCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: firstZodMessage(parsed.error) }, { status: 400 });
  }
  const input = parsed.data;

  const contact = normalizeContactLink(input.contactLink);
  if (!contact) {
    return NextResponse.json(
      { error: "연락 링크는 https:// 로 시작하는 주소만 올릴 수 있습니다." },
      { status: 400 },
    );
  }

  try {
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    // 카드 정보는 카드 DB에서 다시 찾아 채운다(클라이언트가 보낸 이름·이미지를 신뢰하지 않는다).
    const card = await getCardService().getCardById(input.cardId);
    if (!card) {
      return NextResponse.json(
        { error: "카드 DB에서 선택한 카드를 찾을 수 없습니다. 카드를 다시 검색해 주세요." },
        { status: 400 },
      );
    }

    const nowIso = new Date().toISOString();
    const { count, error: countError } = await supabase
      .from("market_listings")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .in("status", ["active", "reserved"])
      .gt("expires_at", nowIso);

    if (countError) {
      if (isMissingMarketTable(countError)) {
        return NextResponse.json({ error: NOT_READY_MESSAGE }, { status: 503 });
      }
      console.error("[api/market] count", countError);
      return NextResponse.json({ error: "매물을 등록하지 못했습니다." }, { status: 500 });
    }
    if ((count ?? 0) >= MARKET_MAX_ACTIVE_PER_USER) {
      return NextResponse.json(
        { error: `거래 중인 매물이 너무 많습니다. 최대 ${MARKET_MAX_ACTIVE_PER_USER}개까지 올릴 수 있습니다.` },
        { status: 429 },
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .maybeSingle();

    const regionText = input.region?.trim() ? input.region.trim().slice(0, 40) : null;
    const noteText = input.note?.trim() ? input.note.trim().slice(0, 120) : null;

    const { data: row, error } = await supabase
      .from("market_listings")
      .insert({
        user_id: user.id,
        author_name: authorNameOf(user, profile?.username),
        type: input.type,
        card_id: card.id,
        card_name_ko: card.localization.ko?.name ?? card.localization.en.name,
        card_name_en: card.localization.en.name,
        card_code: cardNumber(card) ?? "",
        card_image_url: card.localization.ko?.imageUrl ?? card.imageUrl ?? null,
        language: input.language,
        is_foil: input.isFoil,
        condition: input.condition,
        price_krw: input.priceKrw,
        quantity: input.quantity,
        trade_method: input.tradeMethod,
        region: regionText,
        contact_link: contact,
        note: noteText,
        status: "active",
      })
      .select("*")
      .single();

    if (error) {
      if (isMissingMarketTable(error)) {
        return NextResponse.json({ error: NOT_READY_MESSAGE }, { status: 503 });
      }
      console.error("[api/market] POST", error);
      return NextResponse.json({ error: "매물을 등록하지 못했습니다. 입력값을 확인해 주세요." }, { status: 400 });
    }

    return NextResponse.json({ ok: true, item: row }, { status: 201 });
  } catch (err) {
    console.error("[api/market] POST", err);
    return NextResponse.json({ error: "매물을 등록하지 못했습니다." }, { status: 500 });
  }
}

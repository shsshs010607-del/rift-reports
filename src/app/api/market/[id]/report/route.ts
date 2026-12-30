import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { firstZodMessage, isMissingMarketTable, marketReportSchema } from "@/lib/market-server";

/**
 * POST /api/market/[id]/report — 매물 신고.
 *
 * 신고 기록은 service_role 로만 쓰고(일반 사용자 정책 없음), report_market_listing()
 * RPC 가 중복 신고를 거르고 3회에 도달하면 매물을 자동 숨김(hidden)한다.
 * 같은 사람 판별: 로그인했으면 user id, 아니면 IP 해시.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HIDE_THRESHOLD = 3;

type RouteContext = { params: Promise<{ id: string }> };

type ReportRpcResult = {
  ok?: boolean;
  error?: string;
  duplicate?: boolean;
  hidden?: boolean;
  report_count?: number;
};

const IP_RE = /^[0-9a-fA-F:.]{3,45}$/;

/**
 * 신고자 IP. Vercel 이 직접 덮어쓰는 x-vercel-forwarded-for 를 가장 먼저 믿는다
 * (앞에 CDN·프록시가 끼어도 위조가 안 통하는 헤더). 없으면 x-real-ip,
 * 그다음에는 X-Forwarded-For 의 마지막 값(프록시가 덧붙인 값)만 쓴다.
 * 맨 앞 값은 클라이언트가 임의로 넣을 수 있으므로 쓰지 않는다.
 */
function clientIpOf(req: Request): string {
  const h = req.headers;
  const vercel = h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercel && IP_RE.test(vercel)) return vercel;
  const real = h.get("x-real-ip")?.trim();
  if (real && IP_RE.test(real)) return real;
  const chain = (h.get("x-forwarded-for") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const last = chain.length > 0 ? chain[chain.length - 1] : "";
  return IP_RE.test(last) ? last : "unknown";
}

export async function POST(req: Request, ctx: RouteContext) {
  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "매물을 찾을 수 없습니다." }, { status: 404 });
  }

  // 본문이 없어도 신고는 받되, 사유가 있으면 고정 목록(zod)만 허용한다.
  let body: unknown = {};
  try {
    const raw = await req.json();
    if (raw !== null && raw !== undefined) body = raw;
  } catch {
    /* 본문 없이도 신고는 받는다 */
  }
  const parsedReason = marketReportSchema.safeParse(body);
  if (!parsedReason.success) {
    return NextResponse.json({ error: firstZodMessage(parsedReason.error) }, { status: 400 });
  }
  const reason: string | null = parsedReason.data.reason ?? null;

  try {
    // 로그인했으면 user id 로 중복을 막고, 비로그인이면 IP 해시로 막는다.
    let reporterId: string | null = null;
    try {
      const supabase = await createClient();
      const { data } = await supabase.auth.getUser();
      reporterId = data.user?.id ?? null;
    } catch {
      /* 비로그인 */
    }

    const ip = clientIpOf(req);
    const salt =
      process.env.MARKET_REPORT_SALT ||
      process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(-12) ||
      "riba-market-report";
    const ipKey = createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
    const reporterKey = reporterId ? `u:${reporterId}` : `ip:${ipKey}`;

    let admin;
    try {
      admin = createAdminClient();
    } catch {
      return NextResponse.json(
        { error: "신고 접수를 잠시 사용할 수 없습니다. 잠시 후 다시 시도해 주세요." },
        { status: 503 },
      );
    }

    const { data, error } = await admin.rpc("report_market_listing", {
      p_listing_id: id,
      p_reporter_key: reporterKey,
      p_reporter_id: reporterId,
      p_reason: reason,
    });

    if (error) {
      if (isMissingMarketTable(error)) {
        return NextResponse.json({ error: "거래 게시판이 아직 준비 중입니다." }, { status: 503 });
      }
      console.error("[api/market/:id/report] rpc", error);
      return NextResponse.json({ error: "신고를 접수하지 못했습니다." }, { status: 500 });
    }

    const result = (data ?? {}) as ReportRpcResult;
    if (!result.ok) {
      if (result.error === "not_found") {
        return NextResponse.json({ error: "이미 삭제되었거나 없는 매물입니다." }, { status: 404 });
      }
      return NextResponse.json({ error: "신고를 접수하지 못했습니다." }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      duplicate: Boolean(result.duplicate),
      hidden: Boolean(result.hidden),
      threshold: HIDE_THRESHOLD,
    });
  } catch (err) {
    console.error("[api/market/:id/report] POST", err);
    return NextResponse.json({ error: "신고를 접수하지 못했습니다." }, { status: 500 });
  }
}

import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { COMMUNITY_DECK_HIDE_THRESHOLD, COMMUNITY_DECK_NOT_READY_MESSAGE } from "@/lib/community-decks";
import {
  communityDeckReportSchema,
  firstZodMessage,
  isMissingCommunityTable,
} from "@/lib/community-decks-server";

/**
 * POST /api/community-decks/[id]/report — 유저 덱 신고.
 *
 * 신고 기록은 service_role 로만 쓰고(일반 사용자 접근 전면 차단), report_community_deck()
 * RPC 가 중복 신고를 거르고 서로 다른 3명에 도달하면 덱을 자동 숨김(hidden)한다.
 * 같은 사람 판별: 로그인했으면 user id, 아니면 IP 해시. 작성자 본인 신고는 거절한다.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type RouteContext = { params: Promise<{ id: string }> };

type ReportRpcResult = {
  ok?: boolean;
  error?: string;
  duplicate?: boolean;
  hidden?: boolean;
};

const IP_RE = /^[0-9a-fA-F:.]{3,45}$/;

/**
 * 신고자 IP. Vercel 이 직접 덮어쓰는 x-vercel-forwarded-for 를 가장 먼저 믿는다
 * (앞에 CDN·프록시가 끼어도 위조가 안 통하는 헤더). 없으면 x-real-ip,
 * 그다음에는 X-Forwarded-For 의 마지막 값(프록시가 덧붙인 값)만 쓴다.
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
    return NextResponse.json({ error: "덱을 찾을 수 없습니다." }, { status: 404, headers: NO_STORE });
  }

  // 본문이 없어도 신고는 받되, 사유가 있으면 고정 목록(zod)만 허용한다.
  let body: unknown = {};
  try {
    const raw = await req.json();
    if (raw !== null && raw !== undefined) body = raw;
  } catch {
    /* 본문 없이도 신고는 받는다 */
  }
  const parsedReason = communityDeckReportSchema.safeParse(body);
  if (!parsedReason.success) {
    return NextResponse.json({ error: firstZodMessage(parsedReason.error) }, { status: 400, headers: NO_STORE });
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
      process.env.COMMUNITY_REPORT_SALT ||
      process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(-12) ||
      "riba-community-report";
    const ipKey = createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
    const reporterKey = reporterId ? `u:${reporterId}` : `ip:${ipKey}`;

    let admin;
    try {
      admin = createAdminClient();
    } catch {
      return NextResponse.json(
        { error: "신고 접수를 잠시 사용할 수 없습니다. 잠시 후 다시 시도해 주세요." },
        { status: 503, headers: NO_STORE },
      );
    }

    const { data, error } = await admin.rpc("report_community_deck", {
      p_deck_id: id,
      p_reporter_key: reporterKey,
      p_reporter_id: reporterId,
      p_reason: reason,
    });

    if (error) {
      if (isMissingCommunityTable(error)) {
        return NextResponse.json({ error: COMMUNITY_DECK_NOT_READY_MESSAGE }, { status: 503, headers: NO_STORE });
      }
      console.error("[api/community-decks/:id/report] rpc", error);
      return NextResponse.json({ error: "신고를 접수하지 못했습니다." }, { status: 500, headers: NO_STORE });
    }

    const result = (data ?? {}) as ReportRpcResult;
    if (!result.ok) {
      if (result.error === "not_found") {
        return NextResponse.json({ error: "이미 삭제되었거나 없는 덱입니다." }, { status: 404, headers: NO_STORE });
      }
      if (result.error === "self") {
        return NextResponse.json({ error: "자신의 덱은 신고할 수 없습니다." }, { status: 400, headers: NO_STORE });
      }
      return NextResponse.json({ error: "신고를 접수하지 못했습니다." }, { status: 500, headers: NO_STORE });
    }

    return NextResponse.json(
      {
        ok: true,
        duplicate: Boolean(result.duplicate),
        hidden: Boolean(result.hidden),
        threshold: COMMUNITY_DECK_HIDE_THRESHOLD,
      },
      { headers: NO_STORE },
    );
  } catch (err) {
    console.error("[api/community-decks/:id/report] POST", err);
    return NextResponse.json({ error: "신고를 접수하지 못했습니다." }, { status: 500, headers: NO_STORE });
  }
}

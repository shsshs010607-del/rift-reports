import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  firstZodMessage,
  isMissingMarketTable,
  marketGeneralReportSchema,
} from "@/lib/market-server";

/**
 * POST /api/market/general-reports — 신고 탭의 일반 신고 접수(관리자 확인용, 비공개).
 *
 * · 입력은 zod(marketGeneralReportSchema)로만 받고, 저장은 service_role RPC 로 한다.
 * · market_general_reports 는 anon/authenticated 접근 전면 차단(RLS 정책 없음)이라
 *   신고 원문·대상·IP 해시는 공개 API 로 절대 읽을 수 없다.
 * · 중복 신고((reporter_key, dedupe_key) 유니크)와 신고자별 속도 제한(10분 3건, 하루 10건)은
 *   RPC 안에서 advisory lock 으로 처리한다.
 * · 응답에는 접수 여부(ok·duplicate)만 담고 id·user_id·신고 원문은 돌려주지 않는다.
 * · GET 은 없다(405).
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const MAX_BODY_BYTES = 8000;
const IP_RE = /^[0-9a-fA-F:.]{3,45}$/;

type SubmitRpcResult = {
  ok?: boolean;
  duplicate?: boolean;
  error?: string;
};

/**
 * 신고자 IP. Vercel 이 직접 덮어쓰는 x-vercel-forwarded-for 를 가장 먼저 믿는다.
 * 없으면 x-real-ip, 그다음에는 X-Forwarded-For 의 마지막 값(프록시가 덧붙인 값)만 쓴다.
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

function sha256Hex(value: string): string {
  const salt =
    process.env.MARKET_REPORT_SALT ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(-12) ||
    "riba-market-report";
  return createHash("sha256").update(`${salt}:${value}`).digest("hex");
}

export async function POST(req: Request) {
  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return NextResponse.json({ error: "요청 본문이 올바르지 않습니다." }, { status: 400, headers: NO_STORE });
  }
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "신고 내용이 너무 깁니다." }, { status: 413, headers: NO_STORE });
  }

  let body: unknown;
  try {
    body = raw ? JSON.parse(raw) : {};
  } catch {
    return NextResponse.json({ error: "요청 본문이 올바르지 않습니다." }, { status: 400, headers: NO_STORE });
  }

  const parsed = marketGeneralReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: firstZodMessage(parsed.error) }, { status: 400, headers: NO_STORE });
  }
  const input = parsed.data;

  // 허니팟에 값이 채워졌으면 봇으로 보고 저장하지 않고 성공처럼 응답한다.
  if (input.website && input.website.trim() !== "") {
    return NextResponse.json({ ok: true, duplicate: false }, { headers: NO_STORE });
  }

  const targetRef = input.targetRef ? input.targetRef.slice(0, 200) : null;
  const detail = input.detail.slice(0, 1000);

  try {
    // 로그인했으면 user_id 를 남기고, 아니면 null. 요청 본문의 id 는 믿지 않는다.
    let userId: string | null = null;
    try {
      const supabase = await createClient();
      const { data } = await supabase.auth.getUser();
      userId = data.user?.id ?? null;
    } catch {
      /* 비로그인 */
    }

    const ip = clientIpOf(req);
    const ipHash = sha256Hex(`ip:${ip}`).slice(0, 32);
    const reporterKey = userId ? `u:${userId}` : `ip:${ipHash}`;
    const dedupeKey = sha256Hex(`gen|${input.category}|${targetRef ?? ""}|${detail}`).slice(0, 32);

    let admin;
    try {
      admin = createAdminClient();
    } catch {
      return NextResponse.json(
        { error: "신고 접수를 잠시 사용할 수 없습니다. 잠시 후 다시 시도해 주세요." },
        { status: 503, headers: NO_STORE },
      );
    }

    const { data, error } = await admin.rpc("submit_market_general_report", {
      p_user_id: userId,
      p_reporter_key: reporterKey,
      p_ip_hash: ipHash,
      p_dedupe_key: dedupeKey,
      p_category: input.category,
      p_target_ref: targetRef,
      p_detail: detail,
    });

    if (error) {
      if (isMissingMarketTable(error)) {
        return NextResponse.json({ error: "신고 접수를 아직 준비 중입니다." }, { status: 503, headers: NO_STORE });
      }
      console.error("[api/market/general-reports] rpc", error);
      return NextResponse.json({ error: "신고를 접수하지 못했습니다." }, { status: 500, headers: NO_STORE });
    }

    const result = (data ?? {}) as SubmitRpcResult;
    if (!result.ok) {
      if (result.error === "rate_limited") {
        return NextResponse.json(
          { error: "신고가 너무 자주 접수되었습니다. 잠시 후 다시 시도해 주세요." },
          { status: 429, headers: NO_STORE },
        );
      }
      if (
        result.error === "invalid_category" ||
        result.error === "invalid_detail" ||
        result.error === "invalid_target" ||
        result.error === "invalid_request"
      ) {
        return NextResponse.json({ error: "입력값을 확인해 주세요." }, { status: 400, headers: NO_STORE });
      }
      return NextResponse.json({ error: "신고를 접수하지 못했습니다." }, { status: 500, headers: NO_STORE });
    }

    return NextResponse.json({ ok: true, duplicate: Boolean(result.duplicate) }, { headers: NO_STORE });
  } catch (err) {
    console.error("[api/market/general-reports] POST", err);
    return NextResponse.json({ error: "신고를 접수하지 못했습니다." }, { status: 500, headers: NO_STORE });
  }
}

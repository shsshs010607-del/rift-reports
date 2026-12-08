import { NextResponse } from "next/server";

import { getPriceBoard } from "@/lib/prices";
import { getUsdKrw } from "@/lib/fx";

/**
 * GET /api/cards/prices?set=SFD — 언박싱 시뮬레이터용 카드 시세 오버레이.
 *
 * 시뮬레이터(public/*-sim.html)는 정적 JSON 의 예상가로 먼저 그린 뒤,
 * 이 엔드포인트가 값을 주면 그 카드만 실거래가로 덮어쓴다. JustTCG 동기화가
 * 늦게라도 세트를 채우면 새로 배포하지 않아도 화면 가격이 따라 올라간다.
 *
 * 응답: { set, usdKrw, updatedAt, prices: { "227": 1200, "227*": 900000, "57a": 36000 } }
 *  - 키는 카드 번호(앞자리 0 제거, 총장수 표기·`/298` 제거, 이색아트·시그니처 접미사 유지).
 *  - 값은 원화(KRW)로 환산한 현재 대표(headline) 시세. 0원 이하는 담지 않는다.
 */

export const revalidate = 3600;

/** card_prints.number("039a/298", "227*", "003") → "39a" | "227*" | "3" */
function normalizeNumber(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const head = raw.split("/")[0]?.trim() ?? "";
  const m = head.match(/^0*(\d+)([a-z*]?)/i);
  if (!m) return null;
  return `${m[1]}${(m[2] ?? "").toLowerCase()}`;
}

export async function GET(request: Request) {
  const set = (new URL(request.url).searchParams.get("set") ?? "SFD").toUpperCase();

  try {
    const [rows, fx] = await Promise.all([getPriceBoard(2000), getUsdKrw(3600)]);
    const prices: Record<string, number> = {};
    let updatedAt: string | null = null;

    for (const row of rows) {
      const print = row.print;
      if (!print || (print.set_code ?? "").toUpperCase() !== set) continue;
      const number = normalizeNumber(print.number);
      if (!number || row.market_price == null) continue;
      const krw = Math.round((row.market_price * fx.usdKrw) / 10) * 10;
      if (krw <= 0) continue;
      // 같은 번호에 여러 인쇄판이 오면 첫 값(정렬상 대표)을 유지한다.
      if (!(number in prices)) prices[number] = krw;
      if (!updatedAt && row.captured_at) updatedAt = row.captured_at;
    }

    return NextResponse.json(
      { set, usdKrw: fx.usdKrw, updatedAt, count: Object.keys(prices).length, prices },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
    );
  } catch (err) {
    console.error("[api/cards/prices]", err);
    return NextResponse.json(
      { set, usdKrw: null, updatedAt: null, count: 0, prices: {} },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }
}

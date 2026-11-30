import { NextResponse } from "next/server";

import { getCardService } from "@/lib/services/cardService";

/**
 * GET /api/cards/data — 브라우저에서 카드 목록을 거를 때 쓰는 "전체 카드" 스냅샷.
 *
 * /cards 페이지는 정적(ISR)로 캐시되고, ?q=·필터가 붙으면 브라우저가 목록을 계산한다.
 * 그 계산에 필요한 전체 카드(376장, gzip ~70KB)를 **정적 응답**으로 미리 만들어 두어
 * 방문마다 서버 함수를 실행하지 않는다(CDN 캐시 HIT). 필터 조건은 받지 않는다 — 조건별로
 * 캐시가 갈라지면 오히려 함수 호출이 늘어난다.
 *
 * 카드 스냅샷은 자주 바뀌지 않으므로 1시간마다 다시 만든다(/cards 페이지와 같은 주기).
 */
export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  try {
    const cards = await getCardService().searchCards({ colorlessOk: true });
    return NextResponse.json(
      { count: cards.length, cards },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
    );
  } catch (err) {
    console.error("[api/cards/data]", err);
    return NextResponse.json(
      { error: "카드 데이터를 불러오지 못했습니다." },
      { status: 503 },
    );
  }
}

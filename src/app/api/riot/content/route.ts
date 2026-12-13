import { NextResponse } from "next/server";

import { getRiotContent, summarizeRiotContent } from "@/lib/riot/content";
import { sortRiotCards } from "@/lib/riot/normalize";

/**
 * 공개 JSON — 라이엇 공식 콘텐츠 API(`riftbound-content-v1`) 요약/카드 원문.
 *
 *   GET /api/riot/content                          → 세트 요약(버전·갱신시각·세트별 장수)
 *   GET /api/riot/content?set=UNL                  → 그 세트 카드 전체(원문)
 *   GET /api/riot/content?card=UNL-149a/219        → 카드 한 장
 *
 * ─ 서버에서만 키를 쓴다. 응답에는 키가 들어가지 않는다.
 * ─ 라이엇 API 가 죽어 있으면 스냅샷(`data/riot-content.json`)으로 응답하고 `source: "snapshot"`.
 */
export const revalidate = 21600; // 6시간 — 카드 원문은 하루 몇 번만 바뀐다

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const setCode = searchParams.get("set");
  const cardCode = searchParams.get("card");

  const { content, source, fetchedAt, warning } = await getRiotContent();
  const summary = summarizeRiotContent(content);

  const base = {
    ok: content.sets.length > 0,
    source,
    fetchedAt,
    ...summary,
    // 실패 사유는 상태 점검용으로만 내보낸다(키·토큰은 포함되지 않는다).
    ...(warning ? { warning } : {}),
  };

  if (cardCode) {
    const upper = cardCode.trim().toUpperCase();
    const card = content.sets
      .flatMap((s) => s.cards)
      .find((c) => c.publicCode.toUpperCase() === upper || c.id.toUpperCase() === upper);
    if (!card) return NextResponse.json({ ...base, ok: false, error: "card_not_found" }, { status: 404 });
    return NextResponse.json({ ...base, card });
  }

  if (setCode) {
    const upper = setCode.trim().toUpperCase();
    const set = content.sets.find((s) => s.code === upper);
    if (!set) return NextResponse.json({ ...base, ok: false, error: "set_not_found" }, { status: 404 });
    return NextResponse.json({
      ...base,
      set: {
        code: set.code,
        name: set.name,
        longName: set.longName,
        size: set.size,
        cardCount: set.cardCount,
        baseCount: set.baseCount,
      },
      cards: sortRiotCards(set.cards),
    });
  }

  return NextResponse.json(base, {
    status: content.sets.length > 0 ? 200 : 503,
    headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400" },
  });
}

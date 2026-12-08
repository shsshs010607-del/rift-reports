import { NextResponse } from "next/server";

import { getCardService } from "@/lib/services/cardService";
import type { Card } from "@/lib/types/card";

/**
 * GET /api/cards/data — 브라우저에서 카드 목록을 거를 때 쓰는 "전체 카드" 스냅샷.
 *
 * /cards 페이지는 정적(ISR)로 캐시되고, ?q=·필터가 붙으면 브라우저가 목록을 계산한다.
 * 그 계산에 필요한 전체 카드를 **정적 응답**으로 미리 만들어 두어 방문마다 서버 함수를
 * 실행하지 않는다(CDN 캐시 HIT). 필터 조건은 받지 않는다 — 조건별로 캐시가 갈라지면
 * 오히려 함수 호출이 늘어난다.
 *
 * 카드 스냅샷은 자주 바뀌지 않으므로 1시간마다 다시 만든다(/cards 페이지와 같은 주기).
 *
 * ─ 페이로드 축소 (2026-12-08)
 *   2탄(SFD) 편입으로 카드 수가 320 → 550여 장으로 늘어 전체 Card 를 그대로 보내면 1MB 를
 *   넘는다. 목록 그리드·모달이 실제로 쓰는 필드만 골라 보낸다:
 *     · 뺀 것 — source, artist, toughness, top-level text(로케일 텍스트와 중복),
 *       localization.en.imageUrl(대표 imageUrl 과 같은 값), 기본 인쇄판의 imageUrl(같은 값)
 *     · 남긴 것 — 이름·코스트·위력·타입·영역·희귀도·이미지, 검색용 한/영 룰텍스트,
 *       변형 인쇄판(얼터아트·시그니처) 비교용 printings
 */
export const dynamic = "force-static";
export const revalidate = 3600;

/** 목록/모달이 쓰는 필드만 남긴 카드. */
function toListCard(c: Card) {
  return {
    id: c.id,
    setCode: c.setCode,
    collectorNumber: c.collectorNumber,
    name: c.name,
    cost: c.cost,
    power: c.power,
    type: c.type,
    supertype: c.supertype,
    orientation: c.orientation,
    subtypes: c.subtypes,
    domains: c.domains,
    rarity: c.rarity,
    imageUrl: c.imageUrl,
    printings: c.printings.map((p) => ({
      id: p.id,
      treatment: p.treatment,
      rarity: p.rarity,
      collectorNumber: p.collectorNumber,
      isBase: p.isBase,
      // 기본 인쇄판 이미지는 카드 대표 imageUrl 과 같아서 뺀다.
      ...(p.isBase || !p.imageUrl ? {} : { imageUrl: p.imageUrl }),
    })),
    localization: {
      en: { name: c.localization.en.name, text: c.localization.en.text },
      ...(c.localization.ko
        ? {
            ko: {
              name: c.localization.ko.name,
              text: c.localization.ko.text,
              imageUrl: c.localization.ko.imageUrl,
            },
          }
        : {}),
    },
  };
}

export async function GET() {
  try {
    const cards = await getCardService().searchCards({ colorlessOk: true });
    return NextResponse.json(
      { count: cards.length, cards: cards.map(toListCard) },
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

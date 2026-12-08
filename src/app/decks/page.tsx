import { Suspense } from "react";
import type { Metadata } from "next";

import { PageHeading } from "@/components/ui/page-heading";
import { MetaDeckBrowser, type DeckCardIndex } from "@/components/decks/meta-deck-browser";
import { CoupangPick } from "@/components/partner/coupang-pick";
import { getMetaDecks, type MetaDeckView } from "@/lib/meta-decks";
import { getCardService } from "@/lib/services/cardService";
import { buildDeckRefMaps } from "@/lib/deck/deck-code";
import { resolveCardText } from "@/lib/types/card";

export const metadata: Metadata = {
  title: "메타 덱",
  description: "한국 스탠다드(OGN·OGS·SFD) 카드풀 대회 덱리스트 모음. 덱 시뮬레이터로 바로 열어볼 수 있습니다.",
  alternates: { canonical: "/decks" },
};

// 2026-12-08 개편: force-dynamic 제거.
// 예전에는 운영진 여부(쿠키)를 서버에서 판단하려고 매 요청 동적 렌더였고, 그 때문에
// 방문 1회마다 OGN 카드 352장 조회 + profiles 조회 + meta_decks 300행 조회가 다시 돌았다
// (TTFB 1.36s, x-vercel-cache: MISS 고정).
// 이제 서버는 공개 데이터만 ISR 로 만들고, 운영진 판단은 클라이언트(useUser 계열 훅)가 한다.
export const revalidate = 1800;

type DeckCardData = {
  /** legend_ref(A299) → 레전드 아트 URL */
  images: Record<string, string>;
  /** 카드 ref(A299) → 덱 미리보기용 이름·타입 */
  index: DeckCardIndex;
};

/** 카드 서비스에서 한 번만 받아 덱 아트와 덱 구성 미리보기용 인덱스를 함께 만든다. */
async function deckCardData(decks: MetaDeckView[]): Promise<DeckCardData> {
  try {
    const cards = await getCardService().getAllCards();
    const { refById } = buildDeckRefMaps(cards);
    const images: Record<string, string> = {};
    for (const c of cards) {
      if (c.type !== "legend") continue;
      const ref = refById.get(c.id);
      const img = c.imageUrl ?? c.localization.en.imageUrl;
      if (!ref || !img || images[ref]) continue;
      images[ref] = img;
    }

    // 덱 코드에 실제로 등장하는 ref 만 남긴다(전체 카드맵을 클라이언트로 보내지 않는다).
    const used = new Set<string>();
    for (const d of decks) {
      for (const m of (d.deck_code ?? "").matchAll(/([A-Z]\d+)q\d/g)) used.add(m[1]);
    }
    const index: DeckCardIndex = {};
    for (const c of cards) {
      const ref = refById.get(c.id);
      if (!ref || !used.has(ref)) continue;
      index[ref] = { n: resolveCardText(c, "ko").name, t: c.type };
    }
    return { images, index };
  } catch {
    return { images: {}, index: {} };
  }
}

export default async function DecksPage() {
  const decks = await getMetaDecks();
  const { images, index } = decks.length ? await deckCardData(decks) : { images: {}, index: {} };

  return (
    <div>
      <PageHeading
        title="메타 덱"
        description="한국 스탠다드(OGN·OGS·SFD) 카드풀에 맞는 대회 덱리스트. 덱 구성을 펼쳐 보고 시뮬레이터로 바로 열 수 있습니다."
      />

      {decks.length === 0 ? (
        <div className="note-card mt-4 grid place-items-center px-6 py-16 text-center">
          <p className="text-body-md text-ink-soft">
            아직 등록된 메타 덱이 없습니다. 곧 채워집니다.
          </p>
        </div>
      ) : (
        <Suspense fallback={<div className="mt-4 h-64 animate-pulse rounded-2xl bg-subcanvas/40" />}>
          <MetaDeckBrowser decks={decks} images={images} cardIndex={index} />
        </Suspense>
      )}

      <CoupangPick className="mt-10" />
    </div>
  );
}

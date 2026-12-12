import { Suspense } from "react";

import { PageHeading } from "@/components/ui/page-heading";
import { MetaDeckBrowser, type DeckCardIndex } from "@/components/decks/meta-deck-browser";
import { CoupangPick } from "@/components/partner/coupang-pick";
import { getMetaDecks, type MetaDeckView } from "@/lib/meta-decks";
import { getCardService } from "@/lib/services/cardService";
import { buildDeckRefMaps, parseDeckCodeRefs } from "@/lib/deck/deck-code";
import { resolveCardText } from "@/lib/types/card";
import { pick, type Lang } from "@/lib/i18n";

type DeckCardData = {
  /** legend_ref(A299) → 레전드 아트 URL */
  images: Record<string, string>;
  /** 카드 ref(A299) → 덱 미리보기·텍스트 복사용 이름(표시명·영문명·한글명)·타입 */
  index: DeckCardIndex;
};

/** 카드 서비스에서 한 번만 받아 덱 아트와 덱 구성 미리보기용 인덱스를 함께 만든다. */
async function deckCardData(decks: MetaDeckView[], lang: Lang): Promise<DeckCardData> {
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
    // 전설·챔피언 ref 는 수량(q) 없이 앞 구간에만 있어서, 정규식만으로는 빠진다 —
    // 파서로 풀어 네 구간을 모두 모은다(복사 텍스트에 전설·챔피언 이름이 ref 로 찍히던 원인).
    const used = new Set<string>();
    for (const d of decks) {
      const parsed = parseDeckCodeRefs(d.deck_code);
      if (!parsed) continue;
      if (parsed.legendRef) used.add(parsed.legendRef);
      if (parsed.championRef) used.add(parsed.championRef);
      for (const e of parsed.main) used.add(e.ref);
      for (const e of parsed.side) used.add(e.ref);
    }
    const index: DeckCardIndex = {};
    for (const c of cards) {
      const ref = refById.get(c.id);
      if (!ref || !used.has(ref)) continue;
      index[ref] = {
        n: resolveCardText(c, lang).name,
        en: c.localization.en.name,
        ko: c.localization.ko?.name ?? c.name,
        t: c.type,
      };
    }
    return { images, index };
  } catch {
    return { images: {}, index: {} };
  }
}

export async function DecksView({ lang }: { lang: Lang }) {
  const decks = await getMetaDecks();
  const { images, index } = decks.length ? await deckCardData(decks, lang) : { images: {}, index: {} };

  return (
    <div>
      <PageHeading
        title={pick(lang, "메타 덱", "Meta decks")}
        description={pick(
          lang,
          "한국 스탠다드(OGN·OGS·SFD) 카드풀에 맞는 대회 덱리스트. 덱 구성을 펼쳐 보고 시뮬레이터로 바로 열 수 있습니다.",
          "Tournament decklists for the Korean Standard card pool (OGN · OGS · SFD). Expand a list or open it straight in the deck builder.",
        )}
      />

      {decks.length === 0 ? (
        <div className="note-card mt-4 grid place-items-center px-6 py-16 text-center">
          <p className="text-body-md text-ink-soft">
            {pick(lang, "아직 등록된 메타 덱이 없습니다. 곧 채워집니다.", "No meta decks yet — they are on the way.")}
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

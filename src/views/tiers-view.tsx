import { Suspense } from "react";

import { PageHeading } from "@/components/ui/page-heading";
import { TierBoard } from "@/components/tiers/tier-board";
import { DeckQuiz } from "@/components/tiers/deck-quiz";
import { InfoGuide } from "@/components/seo/info-guide";
import { PAGE_GUIDES } from "@/content/guides";
import { getCardService } from "@/lib/services/cardService";
import { TIER_DECKS } from "@/lib/data/tier-list";
import { pick, type Lang } from "@/lib/i18n";

async function legendImages(lang: Lang): Promise<Record<string, string>> {
  try {
    const legends = await getCardService().searchCards({ type: "legend" });
    const byName = new Map(legends.map((c) => [c.localization.en.name, c]));
    const out: Record<string, string> = {};
    for (const d of TIER_DECKS) {
      const legend = byName.get(d.legendEn);
      const art = legend?.localization.ko?.imageUrl ?? legend?.localization.en.imageUrl ?? legend?.imageUrl;
      void lang;
      if (art) out[d.id] = art;
    }
    return out;
  } catch {
    return {};
  }
}

export async function TiersView({ lang }: { lang: Lang }) {
  const images = await legendImages(lang);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <PageHeading
          title={pick(lang, "덱 티어리스트", "Deck tier list")}
          description={pick(
            lang,
            "한국 2탄 스피릿포지드 기준 · 애틀랜타 RQ 결과 반영 · 덱을 누르면 덱리스트나 시뮬레이터로 이동",
            "Korean Spiritforged rules · built on the Atlanta RQ results · tap a deck for its list or the builder",
          )}
        />
        <Suspense fallback={null}>
          <DeckQuiz images={images} />
        </Suspense>
      </div>
      <Suspense fallback={<BoardSkeleton />}>
        <TierBoard lang={lang} />
      </Suspense>

      <InfoGuide doc={PAGE_GUIDES.tiers[lang]} id="tiers-guide" />
    </div>
  );
}

function BoardSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-56 animate-pulse rounded-2xl bg-subcanvas/50" />
      ))}
    </div>
  );
}

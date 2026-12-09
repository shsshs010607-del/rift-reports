import { Suspense } from "react";

import { PageHeading } from "@/components/ui/page-heading";
import { DeckSimulator } from "@/components/deck/deck-simulator";
import { InfoGuide } from "@/components/seo/info-guide";
import { PAGE_GUIDES } from "@/content/guides";
import { pick, type Lang } from "@/lib/i18n";

export function DeckSimView({ lang }: { lang: Lang }) {
  return (
    <div>
      <PageHeading
        title={pick(lang, "덱 시뮬레이터", "Deck builder")}
        description={pick(
          lang,
          "카드를 검색해 섹션별로 덱을 짜고, 오프닝 핸드 4장을 뽑아 멀리건까지 시험해 보세요. 덱은 URL로 공유됩니다.",
          "Search cards, build your deck by zone, then draw a four-card opening hand and test your mulligan. Decks share by URL.",
        )}
      />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-subcanvas/40" aria-hidden />}>
        <DeckSimulator />
      </Suspense>

      <InfoGuide doc={PAGE_GUIDES.deck[lang]} id="deck-guide" />
    </div>
  );
}

import { Suspense } from "react";

import { PageHeading } from "@/components/ui/page-heading";
import { TierBoard } from "@/components/tiers/tier-board";
import { InfoGuide } from "@/components/seo/info-guide";
import { PAGE_GUIDES } from "@/content/guides";
import { pick, type Lang } from "@/lib/i18n";

export async function TiersView({ lang }: { lang: Lang }) {
  return (
    <div>
      <PageHeading
        title={pick(lang, "덱 티어리스트", "Deck tier list")}
        description={pick(
          lang,
          "2탄 스피릿포지드 티어리스트 · 덱을 누르면 덱리스트나 시뮬레이터로 이동",
          "Spiritforged tier list · tap a deck for its list or the builder",
        )}
      />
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

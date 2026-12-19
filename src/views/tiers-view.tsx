import { PageHeading } from "@/components/ui/page-heading";
import { TierBoard } from "@/components/tiers/tier-board";
import { InfoGuide } from "@/components/seo/info-guide";
import { PAGE_GUIDES } from "@/content/guides";
import { pick, type Lang } from "@/lib/i18n";

/** 티어 보드는 <Suspense> 없이 서버에서 다 그린 뒤 첫 HTML 본문에 그대로 싣는다. */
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
      <TierBoard lang={lang} />

      <InfoGuide doc={PAGE_GUIDES.tiers[lang]} id="tiers-guide" />
    </div>
  );
}

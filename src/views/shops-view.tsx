import Link from "next/link";

import { ShopExplorer } from "@/components/shops/shop-explorer";
import { InfoGuide } from "@/components/seo/info-guide";
import { PAGE_GUIDES } from "@/content/guides";
import { getShops } from "@/lib/shops";
import { pick, type Lang } from "@/lib/i18n";

export async function ShopsView({ lang }: { lang: Lang }) {
  const shops = await getShops();

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-display text-headline-md text-ink">{pick(lang, "주변 매장", "Local stores")}</h1>
        <p className="mt-0.5 text-body-md text-ink-soft">
          {pick(lang, "지역별 리프트바운드 카드샵 · 공인샵. 대회 일정은", "Riftbound card shops and sanctioned stores by region. For events, check the")}{" "}
          <Link
            href={lang === "en" ? "/en/tournaments" : "/tournaments"}
            className="font-semibold text-primary-strong hover:underline"
          >
            {pick(lang, "다가오는 대회", "upcoming events")}
          </Link>{" "}
          {pick(lang, "탭에서 확인하세요.", "page.")}
        </p>
      </header>

      <ShopExplorer shops={shops} />

      <InfoGuide doc={PAGE_GUIDES.shops[lang]} id="shops-guide" />
    </div>
  );
}

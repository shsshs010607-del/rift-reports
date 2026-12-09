import Link from "next/link";
import Image from "next/image";

import { getCardService } from "@/lib/services/cardService";
import type { Card } from "@/lib/types/card";
import { TIER_DECKS } from "@/lib/data/tier-list";
import { pick, type Lang } from "@/lib/i18n";
import { Panel, PanelHeader } from "@/components/ui/panel";

/** 홈 — 추천 메타(S 티어) 요약. 전체는 /tiers. */
export async function MetaSnapshot({ lang }: { lang: Lang }) {
  let legendByName = new Map<string, Card>();
  try {
    const legends = await getCardService().searchCards({ type: "legend" });
    legendByName = new Map(legends.map((c) => [c.localization.en.name, c]));
  } catch {
    /* 이미지 없이도 렌더 */
  }

  const picks = TIER_DECKS.filter((d) => d.tier === "S");
  if (picks.length === 0) return null;

  return (
    <Panel labelledBy="home-meta-title">
      <PanelHeader
        title={pick(lang, "추천 메타", "Top meta")}
        hint={<span className="rounded-[3px] bg-secondary-fixed px-1.5 py-0.5 text-[10px] font-extrabold text-on-secondary-fixed-variant">S</span>}
        href={lang === "en" ? "/en/tiers" : "/tiers"}
        linkLabel={pick(lang, "티어리스트", "Tier list")}
      />
      <div className="grid grid-cols-2 divide-x divide-y divide-outline-variant/70 sm:grid-cols-4 sm:divide-y-0">
        {picks.map((deck) => {
          const legend = legendByName.get(deck.legendEn);
          const art = legend?.localization.ko?.imageUrl ?? legend?.localization.en.imageUrl ?? legend?.imageUrl;
          const name = pick(lang, deck.name, deck.nameEn ?? deck.legendEn.split(" - ")[0]);
          return (
            <Link
              key={deck.id}
              href={`${lang === "en" ? "/en" : ""}/decks?legend=${encodeURIComponent(deck.legendEn)}`}
              className="group flex items-center gap-2.5 p-2.5 transition hover:bg-primary-fixed/40"
            >
              <span className="relative h-[60px] w-[46px] shrink-0 overflow-hidden rounded-[4px] border border-outline-variant bg-surface-container">
                {art ? (
                  <Image
                    src={art}
                    alt=""
                    fill
                    sizes="46px"
                    className="object-cover object-top transition group-hover:scale-[1.03]"
                  />
                ) : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1">
                  <span className="text-[10px] font-extrabold leading-none text-secondary">S</span>
                  <span className="truncate text-[13px] font-bold leading-snug text-on-surface group-hover:text-primary">
                    {name}
                  </span>
                </span>
                <span className="mt-0.5 line-clamp-2 block text-[11px] leading-[15px] text-on-surface-variant">
                  {pick(lang, deck.subtitle, deck.subtitleEn ?? "")}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </Panel>
  );
}

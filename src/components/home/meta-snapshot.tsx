import Link from "next/link";
import Image from "next/image";

import { getCardService } from "@/lib/services/cardService";
import type { Card } from "@/lib/types/card";
import { TIER_DECKS } from "@/lib/data/tier-list";
import { pick, type Lang } from "@/lib/i18n";
import { Panel, PanelHeader } from "@/components/ui/panel";

/**
 * 홈 — 추천 메타(S 티어).
 * 좁은 가로 타일 대신 레전드 일러스트를 세로로 크게 깔고, 아래에 이름·핵심 요약을
 * 얹은 '덱 카드' 형태. 4장이 한 줄에 서고 모바일에서는 2×2.
 */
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
        hint={
          <span className="rounded-[3px] bg-secondary-container px-1.5 py-0.5 text-[10px] font-extrabold leading-[14px] text-[#451a03]">
            S TIER
          </span>
        }
        href={lang === "en" ? "/en/tiers" : "/tiers"}
        linkLabel={pick(lang, "티어리스트", "Tier list")}
      />
      <div className="grid grid-cols-2 gap-2.5 p-2.5 sm:grid-cols-4">
        {picks.map((deck) => {
          const legend = legendByName.get(deck.legendEn);
          const art =
            lang === "en"
              ? (legend?.localization.en.imageUrl ?? legend?.localization.ko?.imageUrl ?? legend?.imageUrl)
              : (legend?.localization.ko?.imageUrl ?? legend?.localization.en.imageUrl ?? legend?.imageUrl);
          const name = pick(lang, deck.name, deck.nameEn ?? deck.legendEn.split(" - ")[0]);
          return (
            <Link
              key={deck.id}
              href={`${lang === "en" ? "/en" : ""}/decks?legend=${encodeURIComponent(deck.legendEn)}`}
              className="group relative block overflow-hidden rounded-lg border border-outline-variant bg-inverse-surface ring-offset-2 ring-offset-surface-container-lowest transition hover:border-primary/60 hover:ring-2 hover:ring-primary/50"
            >
              <span className="relative block aspect-[3/4]">
                {art ? (
                  <Image
                    src={art}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 50vw, 300px"
                    className="object-cover object-top transition duration-300 group-hover:scale-[1.05]"
                  />
                ) : (
                  <span className="grid h-full place-items-center text-[40px] font-black text-white/15">
                    {name.slice(0, 1)}
                  </span>
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                <span className="absolute inset-0 bg-gradient-to-br from-[#2563eb]/15 to-transparent opacity-0 transition group-hover:opacity-100" />

                <span className="absolute left-2 top-2 rounded-[3px] bg-secondary-container px-1.5 py-0.5 text-[11px] font-black leading-[14px] text-[#451a03] shadow-sm">
                  S
                </span>

                <span className="absolute inset-x-0 bottom-0 block bg-gradient-to-t from-black via-black/95 to-transparent px-3 pb-3 pt-20">
                  <span className="block text-[17px] font-extrabold leading-tight tracking-[-0.01em] text-white">
                    {name}
                  </span>
                  <span className="mt-1 line-clamp-2 block break-keep text-[11px] leading-[15px] text-slate-300">
                    {pick(lang, deck.subtitle, deck.subtitleEn ?? "")}
                  </span>
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </Panel>
  );
}

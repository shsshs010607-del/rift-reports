import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { getCardService } from "@/lib/services/cardService";
import type { Card } from "@/lib/types/card";
import { TIER_DECKS } from "@/lib/data/tier-list";
import { pick, type Lang } from "@/lib/i18n";
import { Panel, PanelHeader } from "@/components/ui/panel";

/**
 * 홈 — 추천 메타(S 티어).
 * 카드 아트 위에 글자를 얹지 않고, 아트(위)와 캡션(아래)을 분리한 '덱 카드' 형태.
 * 캡션은 불투명한 서피스 + 1px 보더라서 라이트/다크 모드 모두 이름과 한 줄 설명이
 * 카드 아트와 겹치지 않고 또렷하게 읽힌다. 4장이 한 줄에 서고 모바일에서는 2×2.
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
          <span className="rounded-[3px] bg-[#f59e0b] px-1.5 py-0.5 text-[10px] font-extrabold leading-[14px] text-[#1c1206]">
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
              className="group flex flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest transition hover:border-[#f59e0b]/70 hover:shadow-e1"
            >
              {/* 카드 아트 — 어두운 그라데이션 없이 크게 */}
              <span className="relative block aspect-[4/5] overflow-hidden bg-[#0b1120]">
                {art ? (
                  <Image
                    src={art}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 50vw, 300px"
                    className="object-cover object-top transition duration-300 group-hover:scale-[1.04]"
                  />
                ) : (
                  <span className="grid h-full place-items-center text-[40px] font-black text-white/15">
                    {name.slice(0, 1)}
                  </span>
                )}
                <span className="absolute left-2 top-2 rounded-[3px] bg-[#f59e0b] px-1.5 py-0.5 text-[11px] font-black leading-[14px] text-[#1c1206] shadow-sm">
                  S
                </span>
              </span>

              {/* 캡션 — 불투명 서피스로 분리해 가독성 확보 */}
              <span className="flex flex-1 flex-col border-t border-outline-variant bg-surface-container-lowest px-3 py-2.5">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-[16px] font-extrabold leading-tight tracking-[-0.01em] text-on-surface">
                    {name}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-outline transition group-hover:text-[#b45309] dark:group-hover:text-[#fbbf24]"
                    aria-hidden
                  />
                </span>
                <span className="mt-1 line-clamp-2 block break-keep text-[11.5px] leading-[16px] text-on-surface-variant">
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

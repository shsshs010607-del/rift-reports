import Link from "next/link";
import Image from "next/image";
import { ArrowRight, FileText, Trophy } from "lucide-react";

import { getCardService } from "@/lib/services/cardService";
import type { Card } from "@/lib/types/card";
import { TIERS, TIER_STYLES } from "@/lib/constants";
import type { Tier } from "@/lib/types/database";
import { TIER_DECKS, TIER_META } from "@/lib/data/tier-list";
import { getBestMetaDeckByLegend, getMetaDecks } from "@/lib/meta-decks";
import { cn } from "@/lib/utils";
import { pick, type Lang } from "@/lib/i18n";
import { reportHref, reportLabel, tierReportLink } from "@/lib/reports/related";

/**
 * 덱 티어리스트 보드 (S·A·B·C·Z). 레전드 기준, 2탄 스피릿포지드 한국 기준 + 애틀랜타 RQ.
 */
export async function TierBoard({ lang }: { lang: Lang }) {
  let legendByName = new Map<string, Card>();
  try {
    const legends = await getCardService().searchCards({ type: "legend" });
    legendByName = new Map(legends.map((c) => [c.localization.en.name, c]));
  } catch {
    /* 카드 못 불러와도 텍스트만 */
  }

  const bestDeck = await getBestMetaDeckByLegend(TIER_DECKS.map((d) => d.legendEn));
  // metaDeckId 를 지정한 타일(같은 레전드로 타일이 여럿일 때)은 "레전드당 1개"인
  // bestDeck 대신 정확히 그 덱을 쓴다.
  const deckIds = TIER_DECKS.map((d) => d.metaDeckId).filter((id): id is string => Boolean(id));
  const metaById = new Map<string, Awaited<ReturnType<typeof getMetaDecks>>[number]>();
  if (deckIds.length > 0) {
    const all = await getMetaDecks();
    for (const d of all) if (deckIds.includes(d.id)) metaById.set(d.id, d);
  }

  return (
    <div className="flex flex-col gap-3">
      {(TIERS as readonly Tier[]).map((tier) => {
        const decks = TIER_DECKS.filter((d) => d.tier === tier);
        if (decks.length === 0) return null;
        const s = TIER_STYLES[tier];
        return (
          <section
            key={tier}
            className="flex items-stretch overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest"
          >
            {/* 티어 레터 — 색 바. 모바일에서는 폭을 줄여 덱 카드 자리를 넓힌다(감사 §3-5). */}
            <div
              className={cn(
                "flex w-9 shrink-0 flex-col items-center justify-center gap-0.5 border-r border-outline-variant/70 py-3 sm:w-16",
                s.headerBg,
              )}
            >
              <span className="font-display text-[24px] font-black leading-none sm:text-[40px]">
                {s.label}
              </span>
              <span className="hidden text-[11px] font-bold opacity-90 sm:block">
                {pick(lang, TIER_META[tier].note, TIER_META[tier].noteEn)}
              </span>
            </div>

            <ul className="grid flex-1 gap-2 p-2.5 [grid-template-columns:repeat(auto-fill,minmax(142px,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(180px,1fr))]">
              {decks.map((deck) => {
                const legend = legendByName.get(deck.legendEn);
                const art = legend?.localization.ko?.imageUrl ?? legend?.localization.en.imageUrl ?? legend?.imageUrl;
                const meta = (deck.metaDeckId && metaById.get(deck.metaDeckId)) || bestDeck[deck.legendEn];
                const href = meta
                  ? `${lang === "en" ? "/en" : ""}/sim/deck?d=${encodeURIComponent(meta.deck_code)}`
                  : `${lang === "en" ? "/en" : ""}/decks?legend=${encodeURIComponent(deck.legendEn)}`;
                const related = tierReportLink(deck.id, legend?.setCode);
                return (
                  <li key={deck.id} className="flex flex-col">
                    <Link
                      href={href}
                      className="group flex h-full flex-col overflow-hidden rounded-md border border-outline-variant/80 bg-surface-container-lowest transition hover:border-primary/40"
                    >
                      {/* 카드 상단 절반만 (아트 + 이름) */}
                      <div className="relative aspect-[16/10] overflow-hidden bg-surface-container">
                        {art ? (
                          <Image
                            src={art}
                            alt={pick(lang, deck.keyCard, deck.legendEn.split(" - ")[0])}
                            fill
                            sizes="(max-width:640px) 45vw, 220px"
                            className="object-cover object-top transition group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="grid h-full place-items-center text-label-md text-ink-soft">
                            {deck.keyCard}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col gap-0.5 px-2.5 py-2">
                        <p className="truncate text-label-lg font-bold leading-tight text-ink">
                          {pick(lang, deck.name, deck.nameEn ?? deck.legendEn.split(" - ")[0])}
                        </p>
                        {pick(lang, deck.subtitle, deck.subtitleEn ?? "") !== "" && (
                          <p className="line-clamp-2 text-label-sm text-ink-soft">
                            {pick(lang, deck.subtitle, deck.subtitleEn ?? "")}
                          </p>
                        )}
                        <span className="mt-1 inline-flex items-center gap-0.5 self-end text-[11px] font-semibold text-primary">
                          {meta ? (
                            <>
                              {meta.is_tournament && <Trophy className="h-3 w-3" />}
                              {pick(lang, "메타 덱", "Meta deck")}
                            </>
                          ) : (
                            pick(lang, "공략", "Guide")
                          )}
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </Link>
                    {/* 이 덱으로 읽을 글 한 줄 — 타일 아래에 작게 둬서 그리드를 흐트러뜨리지 않는다. */}
                    <Link
                      href={reportHref(related, lang)}
                      className="mt-0.5 inline-flex items-center gap-1 truncate px-0.5 text-[11px] font-medium text-on-surface-variant transition hover:text-primary"
                    >
                      <FileText className="h-3 w-3 shrink-0 text-outline" aria-hidden />
                      <span className="truncate">{reportLabel(related, lang)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <p className="px-1 text-[11px] leading-relaxed text-outline">
        {pick(
          lang,
          "※ 2탄 스피릿포지드 메타 기준입니다. 애틀랜타 RQ 스탠딩을 참고해 순위를 적었고, 새 대회 결과가 쌓이면 다시 조정합니다. 카드 이미지는 각 덱의 레전드입니다.",
          "※ Spiritforged meta, ranked on the Atlanta RQ standings. Revised as new event results come in. Card art shows each deck's legend.",
        )}
      </p>
    </div>
  );
}

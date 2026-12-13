import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Layers, LayoutGrid, Sparkles, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { HomeCardSearch } from "@/components/home/home-card-search";
import { getCardService } from "@/lib/services/cardService";
import { TIER_DECKS } from "@/lib/data/tier-list";
import { pick, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * 홈 최상단 히어로 — 어두운 남색 배너 하나에 ① 카드 검색 ② 4대 핵심 기능을 담는다.
 * 아래 대시보드는 흰 카드로 이어지고, 이 배너만 게이밍 톤을 진하게 쓴다.
 * 배경 카드 아트는 S 티어 레전드 일러스트를 흐리게 깔아서 쓰고, 없으면 색만 남는다.
 */

type CoreTile = {
  href: string;
  ko: string;
  en: string;
  descKo: string;
  descEn: string;
  icon: LucideIcon;
  external?: boolean;
  highlight?: boolean;
};

const CORE: readonly CoreTile[] = [
  {
    href: "/cards",
    ko: "카드 DB",
    en: "Card DB",
    descKo: "카드 검색 · 필터",
    descEn: "Search & filter cards",
    icon: LayoutGrid,
  },
  {
    href: "/sim/deck",
    ko: "덱 시뮬레이터",
    en: "Deck builder",
    descKo: "덱 짜고 샘플 핸드",
    descEn: "Build & sample hand",
    icon: Layers,
  },
  {
    href: "/tiers",
    ko: "티어리스트",
    en: "Tier list",
    descKo: "2탄 S티어 한눈에",
    descEn: "Set 2 S-tier at a glance",
    icon: Trophy,
  },
  {
    href: "/sim/spiritforged",
    ko: "2탄 카드깡",
    en: "Set 2 unboxing",
    descKo: "팩 · 박스 까보기",
    descEn: "Open packs & boxes",
    icon: Sparkles,
    external: true,
    highlight: true,
  },
];

export async function HomeHero({ lang }: { lang: Lang }) {
  // S 티어 레전드 일러스트 3장을 배경으로.
  let arts: string[] = [];
  try {
    const legends = await getCardService().searchCards({ type: "legend" });
    const byEn = new Map(legends.map((c) => [c.localization.en.name, c]));
    const artOf = (c: (typeof legends)[number] | undefined) =>
      lang === "en"
        ? (c?.localization.en.imageUrl ?? c?.localization.ko?.imageUrl ?? c?.imageUrl ?? null)
        : (c?.localization.ko?.imageUrl ?? c?.localization.en.imageUrl ?? c?.imageUrl ?? null);
    arts = TIER_DECKS.filter((d) => d.tier === "S")
      .slice(0, 3)
      .map((d) => artOf(byEn.get(d.legendEn)))
      .filter((u): u is string => Boolean(u));
  } catch {
    /* 아트 없이도 배너는 렌더 */
  }

  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative overflow-hidden rounded-xl border border-[#1e293b] bg-[#0b1220] text-white shadow-e2"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {/* 왼쪽 위 블루 글로우 + 옅은 그리드 — 게임 클라이언트 느낌의 바탕 */}
        <div className="absolute inset-0 bg-[radial-gradient(115%_130%_at_0%_0%,rgba(37,99,235,0.42),transparent_58%)]" />
        <div className="absolute inset-0 opacity-[0.16] [background-image:linear-gradient(rgba(255,255,255,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:44px_44px]" />

        {/* 오른쪽 카드 아트 — 아래로 갈수록 배경에 녹아든다 */}
        {arts.length > 0 && (
          <div className="absolute right-0 top-0 hidden h-[78%] w-[47%] items-start justify-end gap-3 pr-7 pt-6 [mask-image:linear-gradient(to_left,black_38%,transparent)] lg:flex">
            {arts.map((src, i) => (
              <span
                key={src}
                className={cn(
                  "relative h-[248px] w-[172px] shrink-0 overflow-hidden rounded-lg border border-white/15 shadow-[0_10px_30px_rgba(2,6,23,0.55)]",
                  i === 0 && "-rotate-6 opacity-70",
                  i === 1 && "mt-4 opacity-90",
                  i === 2 && "rotate-6 opacity-70",
                )}
              >
                <Image src={src} alt="" fill sizes="172px" className="object-cover object-top" priority />
                <span className="absolute inset-0 bg-gradient-to-t from-[#0b1220]/70 to-transparent" />
              </span>
            ))}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b1220] via-[#0b1220]/80 to-transparent lg:via-[#0b1220]/60" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0b1220] to-transparent" />
      </div>

      <div className="relative px-4 pb-4 pt-6 sm:px-7 sm:pt-8">
        <p className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#7aa7ff]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#3b82f6] shadow-[0_0_0_3px_rgba(59,130,246,0.25)]" />
          Riftbound TCG · {pick(lang, "한국 팬 사이트", "Korean fan site")}
        </p>

        <h1
          id="home-hero-title"
          className="mt-2.5 break-keep text-[27px] font-extrabold leading-[1.15] tracking-[-0.03em] text-white sm:text-[36px]"
        >
          {pick(lang, "리프트바운드,", "Riftbound,")}
          <br className="sm:hidden" />{" "}
          <span className="text-[#9cc0ff]">{pick(lang, "한눈에.", "all in one.")}</span>
        </h1>

        <p className="mt-2 max-w-[520px] break-keep text-[12.5px] leading-[19px] text-slate-300 sm:text-[13.5px] sm:leading-[21px]">
          {pick(
            lang,
            "카드 DB · 티어리스트 · 덱 시뮬레이터 · 시세를 한곳에. 2탄 한국 메타로 매일 갱신합니다.",
            "Card DB, set 2 tier list, deck builder and prices — updated daily for the Korean Spiritforged meta.",
          )}
        </p>

        <div className="mt-4 max-w-[560px]">
          <HomeCardSearch tone="dark" />
        </div>
      </div>

      {/* 4대 핵심 진입 — GA4 조회수 상위 4개. 모바일 2×2. 카드 아트와 겹치지 않게 전용 띠에 둔다. */}
      <div className="relative border-t border-white/10 bg-[#080e18]/85 px-4 py-3 backdrop-blur-[2px] sm:px-7">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {CORE.map((c) => {
            const href = lang === "en" ? `/en${c.href}` : c.href;
            const inner = (
              <>
                <span className="flex items-start justify-between">
                  <span
                    className={cn(
                      "grid h-7 w-7 place-items-center rounded-md",
                      c.highlight ? "bg-[#f59e0b]/25 text-[#fcd34d]" : "bg-[#2563eb]/25 text-[#9cc0ff]",
                    )}
                  >
                    <c.icon className="h-4 w-4" />
                  </span>
                  <span className="flex items-center gap-1">
                    {"highlight" in c && c.highlight && (
                      <span className="rounded-[3px] bg-[#f59e0b] px-1 py-[1px] text-[9px] font-black leading-[12px] text-[#3b1d02]">
                        HOT
                      </span>
                    )}
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-500 transition group-hover:text-white" />
                  </span>
                </span>
                <span className="mt-1.5 block text-[13.5px] font-bold leading-snug text-white">
                  {pick(lang, c.ko, c.en)}
                </span>
                <span className="block truncate text-[11px] leading-snug text-slate-400">
                  {pick(lang, c.descKo, c.descEn)}
                </span>
              </>
            );
            const cls = cn(
              "group block rounded-lg border p-2.5 transition",
              "highlight" in c && c.highlight
                ? "border-[#f59e0b]/35 bg-[#f59e0b]/[0.08] hover:border-[#f59e0b]/70 hover:bg-[#f59e0b]/[0.14]"
                : "border-white/10 bg-white/[0.05] hover:border-[#3b82f6]/60 hover:bg-white/[0.09]",
            );
            return c.external ? (
              <a key={c.href} href={href} target="_blank" rel="noopener noreferrer" className={cls}>
                {inner}
              </a>
            ) : (
              <Link key={c.href} href={href} className={cls}>
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

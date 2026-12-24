import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, Layers, Sparkles, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { HomeCardSearch } from "@/components/home/home-card-search";
import { getCardService } from "@/lib/services/cardService";
import { TIER_DECKS } from "@/lib/data/tier-list";
import { pick, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * 홈 최상단 히어로 — 화면 끝까지 꽉 차는 어두운 남색 캔버스(full-bleed).
 *
 * 왼쪽: 헤드라인 · 카드 검색 · 가로 빠른 링크 4개.
 * 오른쪽: S 티어 레전드 카드 3장을 부채꼴로 크게. 카드 아트 위에 어두운 막을
 * 얇게 덮지 않고 왼쪽 텍스트 뒤로만 그라데이션을 깔아 카드가 또렷하게 보이게 한다.
 * 액센트는 로고의 골드(#f59e0b)로 통일한다.
 */

type QuickLink = {
  href: string;
  ko: string;
  en: string;
  icon: LucideIcon;
  external?: boolean;
};

const QUICK: readonly QuickLink[] = [
  { href: "/tiers", ko: "티어리스트", en: "Tier list", icon: Trophy },
  { href: "/events", ko: "대회 일정", en: "Event schedule", icon: CalendarDays },
  { href: "/sim/deck", ko: "덱 시뮬레이터", en: "Deck builder", icon: Layers },
  { href: "/sim/spiritforged", ko: "2탄 카드깡", en: "Set 2 unboxing", icon: Sparkles, external: true },
];

export async function HomeHero({ lang }: { lang: Lang }) {
  // S 티어 레전드 일러스트 3장을 오른쪽 부채꼴로.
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
      className="full-bleed relative -mt-5 overflow-hidden border-b border-[#f59e0b]/25 bg-[#080d18] text-white"
    >
      {/* 배경 레이어 */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {/* 왼쪽 앰버 + 오른쪽 블루 글로우, 옅은 그리드 — 게임 클라이언트 느낌 */}
        <div className="absolute inset-0 bg-[radial-gradient(75%_120%_at_8%_0%,rgba(245,158,11,0.20),transparent_55%),radial-gradient(60%_100%_at_88%_10%,rgba(37,99,235,0.28),transparent_60%)]" />
        <div className="absolute inset-0 opacity-[0.13] [background-image:linear-gradient(rgba(255,255,255,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />

        {/* 오른쪽 부채꼴 카드 아트 — 또렷하게, 어두운 막 없이 */}
        {arts.length > 0 && (
          <>
            <div className="absolute right-[12%] top-1/2 hidden h-[300px] w-[420px] -translate-y-1/2 rounded-full bg-[#f59e0b]/10 blur-[90px] xl:block" />
            <div className="absolute inset-y-0 right-0 hidden w-[45%] items-center justify-end pr-[max(1.5rem,calc((100vw-1280px)/2+2.5rem))] xl:flex">
              <div className="flex items-center">
                {arts.map((src, i) => (
                  <div
                    key={src}
                    className={cn(
                      "relative h-[248px] w-[170px] shrink-0 overflow-hidden rounded-[10px] border-2 shadow-[0_20px_44px_rgba(0,0,0,0.6)] 2xl:h-[292px] 2xl:w-[200px]",
                      i === 0 && "-mr-12 -rotate-[7deg] border-white/25",
                      i === 1 && "z-10 -rotate-[1deg] border-[#f59e0b]/70",
                      i === 2 && "-ml-12 rotate-[7deg] border-white/25",
                    )}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="(min-width: 1536px) 200px, 170px"
                      className="object-cover object-top saturate-[1.06]"
                      priority
                    />
                  </div>
                ))}
              </div>
            </div>
            {/* 왼쪽 텍스트 가독성용 그라데이션 — 카드가 시작되는 56% 전에 완전히 사라진다 */}
            <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,#080d18_0%,rgba(8,13,24,0.97)_38%,rgba(8,13,24,0)_56%)] xl:block" />
          </>
        )}
      </div>

      <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-8 pt-9 sm:px-gutter-desktop sm:pb-9 sm:pt-11">
        <div className="max-w-[640px]">
          <p className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#fbbf24]">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-[#f59e0b] shadow-[0_0_0_3px_rgba(245,158,11,0.22)]"
              aria-hidden
            />
            Riftbound TCG · {pick(lang, "한국 팬 사이트", "Korean fan site")}
          </p>

          <h1
            id="home-hero-title"
            className="mt-3 break-keep text-[31px] font-black leading-[1.1] tracking-[-0.035em] text-white sm:text-[44px]"
          >
            {pick(lang, "리프트바운드,", "Riftbound,")}
            <br className="sm:hidden" />{" "}
            <span className="text-[#fbbf24]">{pick(lang, "한눈에.", "all in one.")}</span>
          </h1>

          <p className="mt-2.5 max-w-[540px] break-keep text-[12.5px] leading-[19px] text-slate-300 sm:text-[13.5px] sm:leading-[21px]">
            {pick(
              lang,
              "카드 DB · 티어리스트 · 덱 시뮬레이터 · 대회 일정 · 시세를 한곳에. 2탄 메타로 매일 갱신합니다.",
              "Card DB, set 2 tier list, deck builder, event schedule and prices, updated daily with the Spiritforged meta.",
            )}
          </p>

          <div className="mt-5 max-w-[560px]">
            <HomeCardSearch tone="dark" />
          </div>

          {/* 가로 빠른 링크 — 납작한 4개 */}
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {QUICK.map((q) => {
              const href = lang === "en" ? `/en${q.href}` : q.href;
              const body = (
                <>
                  <q.icon className="h-3.5 w-3.5 shrink-0 text-[#fbbf24]" aria-hidden />
                  <span>{pick(lang, q.ko, q.en)}</span>
                  <ArrowRight
                    className="h-3 w-3 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-[#fbbf24]"
                    aria-hidden
                  />
                </>
              );
              const cls =
                "group inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-white/[0.05] px-2.5 py-1.5 text-[12px] font-bold text-slate-100 transition-colors hover:border-[#f59e0b]/70 hover:bg-[#f59e0b]/10 hover:text-white";
              return q.external ? (
                <a key={q.href} href={href} target="_blank" rel="noopener noreferrer" className={cls}>
                  {body}
                </a>
              ) : (
                <Link key={q.href} href={href} className={cls}>
                  {body}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* 바닥 골드 라인 — 섹션 경계를 또렷하게 */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#f59e0b]/60 to-transparent"
        aria-hidden
      />
    </section>
  );
}

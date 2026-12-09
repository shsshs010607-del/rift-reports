import Link from "next/link";
import { ArrowUpRight, Layers, LayoutGrid, Sparkles, Target, TrendingUp } from "lucide-react";

import { HomeCardSearch } from "@/components/home/home-card-search";
import { pick, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const QUICK_LINKS = [
  { href: "/cards", label: "카드 DB", labelEn: "Card DB", icon: LayoutGrid },
  { href: "/tiers", label: "덱 티어", labelEn: "Tier list", icon: Target },
  { href: "/sim/deck", label: "덱 시뮬레이터", labelEn: "Deck builder", icon: Layers },
  { href: "/trading", label: "카드 시세", labelEn: "Card prices", icon: TrendingUp },
];

/** 캐러셀 아래 별도 줄 — 카드 검색 + 게임 정보 바로가기. */
export function HomeQuickBar({ lang }: { lang: Lang }) {
  return (
    <section className="rounded-2xl border border-line bg-card p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <HomeCardSearch />
        <div className={cn("flex flex-wrap items-center gap-2 lg:justify-end")}>
          {QUICK_LINKS.map((l) => (
            <Link
              key={l.href}
              href={lang === "en" ? `/en${l.href}` : l.href}
              className="group inline-flex items-center gap-2 rounded-lg border border-line bg-card px-3.5 py-2 text-label-md font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink"
            >
              <l.icon className="h-4 w-4" />
              {pick(lang, l.label, l.labelEn)}
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          ))}
          {/* 2탄 스피릿포지드 언박싱 — 신규 세트라 눈에 띄게. */}
          <a
            href={lang === "en" ? "/en/sim/spiritforged" : "/sim/spiritforged"}
            className="group inline-flex items-center gap-2 rounded-lg border border-tertiary/40 bg-tertiary/5 px-3.5 py-2 text-label-md font-bold text-tertiary transition hover:border-tertiary/70"
          >
            <Sparkles className="h-4 w-4" />
            {pick(lang, "2탄 언박싱", "Set 2 unboxing")}
            <ArrowUpRight className="h-3.5 w-3.5 opacity-70 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}

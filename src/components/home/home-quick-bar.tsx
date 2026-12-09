import Link from "next/link";
import {
  ArrowUpRight,
  Calculator,
  Layers,
  LayoutGrid,
  Sparkles,
  Trophy,
  TrendingUp,
  Wand2,
  Wallet,
} from "lucide-react";

import { HomeCardSearch } from "@/components/home/home-card-search";
import { pick, type Lang } from "@/lib/i18n";

const QUICK_LINKS = [
  { href: "/cards", label: "카드 DB", labelEn: "Card DB", icon: LayoutGrid },
  { href: "/tiers", label: "티어리스트", labelEn: "Tier list", icon: Trophy },
  { href: "/sim/deck", label: "덱 시뮬레이터", labelEn: "Deck builder", icon: Layers },
  { href: "/sim/cut-calculator", label: "컷 계산기", labelEn: "Cut calculator", icon: Calculator },
  { href: "/tiers?quiz=1", label: "MBTI 덱 찾기", labelEn: "MBTI deck", icon: Wand2 },
  { href: "/collection", label: "내 컬렉션 가치", labelEn: "Collection value", icon: Wallet },
  { href: "/trading", label: "카드 시세", labelEn: "Card prices", icon: TrendingUp },
];

/** 홈 최상단 — 카드 검색 + 바로가기. OP.GG 상단 검색줄처럼 한 줄에 모은다. */
export function HomeQuickBar({ lang }: { lang: Lang }) {
  return (
    <section className="rounded-lg border border-outline-variant bg-surface-container-lowest p-3 sm:p-3.5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="w-full lg:max-w-[420px]">
          <HomeCardSearch />
        </div>
        <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
          {QUICK_LINKS.map((l) => (
            <Link
              key={l.href}
              href={lang === "en" ? `/en${l.href}` : l.href}
              className="group inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-low px-2.5 py-1.5 text-[12px] font-semibold text-on-surface-variant transition hover:border-primary/40 hover:bg-primary-fixed/60 hover:text-primary"
            >
              <l.icon className="h-3.5 w-3.5" />
              {pick(lang, l.label, l.labelEn)}
            </Link>
          ))}
          <a
            href={lang === "en" ? "/en/sim/spiritforged" : "/sim/spiritforged"}
            className="group inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary-fixed/60 px-2.5 py-1.5 text-[12px] font-semibold text-primary transition hover:border-primary/60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {pick(lang, "2탄 언박싱", "Set 2 unboxing")}
            <ArrowUpRight className="h-3 w-3 opacity-70" />
          </a>
        </div>
      </div>
    </section>
  );
}

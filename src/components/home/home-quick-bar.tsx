import Link from "next/link";
import { ArrowUpRight, Layers, LayoutGrid, Sparkles, Target, TrendingUp } from "lucide-react";

import { HomeCardSearch } from "@/components/home/home-card-search";
import { cn } from "@/lib/utils";

const QUICK_LINKS = [
  { href: "/cards", label: "카드 DB", icon: LayoutGrid },
  { href: "/tiers", label: "덱 티어", icon: Target },
  { href: "/deck-simulator", label: "덱 시뮬레이터", icon: Layers },
  { href: "/trading", label: "카드 시세", icon: TrendingUp },
];

/** 외부 사이트 — 한국어 온라인 대전 시뮬레이터(비공식 팬 프로젝트). */
const SIM_KR = "https://riftboundsimkr.duckdns.org/";

/** 캐러셀 아래 별도 줄 — 카드 검색 + 게임 정보 바로가기. */
export function HomeQuickBar() {
  return (
    <section className="rounded-2xl border border-line bg-card p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <HomeCardSearch />
        <div className={cn("flex flex-wrap items-center gap-2 lg:justify-end")}>
          {QUICK_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="group inline-flex items-center gap-2 rounded-lg border border-line bg-card px-3.5 py-2 text-label-md font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink"
            >
              <l.icon className="h-4 w-4" />
              {l.label}
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          ))}
          {/* 2탄 스피릿포지드 언박싱 — 신규 세트라 눈에 띄게. */}
          <a
            href="/spiritforged-sim.html"
            className="group inline-flex items-center gap-2 rounded-lg border border-tertiary/40 bg-tertiary/5 px-3.5 py-2 text-label-md font-bold text-tertiary transition hover:border-tertiary/70"
          >
            <Sparkles className="h-4 w-4" />
            2탄 언박싱
            <ArrowUpRight className="h-3.5 w-3.5 opacity-70 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <a
            href={SIM_KR}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3.5 py-2 text-label-md font-bold text-primary-strong transition hover:border-primary/60"
          >
            <Layers className="h-4 w-4" />
            한국 시뮬
            <ArrowUpRight className="h-3.5 w-3.5 opacity-70 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}

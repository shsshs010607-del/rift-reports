import { Suspense } from "react";
import Link from "next/link";
import {
  Layers,
  LayoutGrid,
  Trophy,
  Store,
  Newspaper,
  ArrowUpDown,
  BookOpen,
  Library,
  Calculator,
  Sparkles,
} from "lucide-react";

import { HomeLatestReports } from "@/components/home/home-latest-reports";
import { HomeQuickBar } from "@/components/home/home-quick-bar";
import { HomeBeginnerGuide } from "@/components/home/home-beginner-guide";
import { MetaSnapshot } from "@/components/home/meta-snapshot";
import { OfficialLinks } from "@/components/home/official-links";
import { HomePriceMini } from "@/components/home/home-price-mini";
import { HomeExtras } from "@/components/home/home-extras";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { localePath, pick, type Lang } from "@/lib/i18n";

// 홈은 메타 티어·최신 리포트·다가오는 대회·시세를 한 화면에 모은 대시보드다.
export const HOME_REVALIDATE = 3600;

const SECTIONS = [
  { href: "/cards", label: "카드 정보", labelEn: "Card DB", icon: LayoutGrid },
  { href: "/tiers", label: "덱 티어리스트", labelEn: "Tier list", icon: Trophy },
  { href: "/sim/deck", label: "덱 시뮬레이터", labelEn: "Deck builder", icon: Layers },
  { href: "/sim/cut-calculator", label: "스위스 컷 계산기", labelEn: "Swiss cut calculator", icon: Calculator },
  { href: "/sim/spiritforged", label: "2탄 언박싱", labelEn: "Set 2 unboxing", icon: Sparkles, external: true },
  { href: "/collection", label: "내 컬렉션", labelEn: "My collection", icon: Library },
  { href: "/trading", label: "트레이딩", labelEn: "Trading", icon: ArrowUpDown },
  { href: "/reports", label: "리포트", labelEn: "Reports", icon: Newspaper },
  { href: "/rules", label: "초보자 가이드", labelEn: "Beginner guide", icon: BookOpen },
  { href: "/shops", label: "주변 매장", labelEn: "Local stores", icon: Store },
];

function PanelFallback({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg border border-outline-variant bg-surface-container-lowest ${className ?? "h-56"}`} />;
}

/** 홈 — 게임 정보 대시보드. */
export function HomeView({ lang }: { lang: Lang }) {
  return (
    <div className="flex flex-col gap-4">
      <HomeQuickBar lang={lang} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <Suspense fallback={<PanelFallback className="h-44" />}>
            <MetaSnapshot lang={lang} />
          </Suspense>
          <Suspense fallback={<PanelFallback className="h-72" />}>
            <HomeLatestReports lang={lang} />
          </Suspense>
          <Suspense fallback={<PanelFallback className="h-40" />}>
            <HomeExtras lang={lang} />
          </Suspense>
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <Suspense fallback={<PanelFallback className="h-80" />}>
            <HomePriceMini lang={lang} />
          </Suspense>
          <OfficialLinks lang={lang} />
          <HomeBeginnerGuide lang={lang} />
        </aside>
      </div>

      <Panel>
        <PanelHeader title={pick(lang, "전체 메뉴", "All sections")} />
        <div className="grid grid-cols-2 gap-px bg-outline-variant/60 sm:grid-cols-3 lg:grid-cols-5">
          {SECTIONS.map((s) => {
            const href = localePath(lang, s.href);
            const inner = (
              <>
                <s.icon className="h-4 w-4 shrink-0 text-on-surface-variant transition group-hover:text-primary" />
                <span className="truncate text-[13px] font-medium text-on-surface group-hover:text-primary">
                  {pick(lang, s.label, s.labelEn)}
                </span>
              </>
            );
            const cls =
              "group flex items-center gap-2 bg-surface-container-lowest px-3 py-2.5 transition hover:bg-primary-fixed/60";
            return s.external ? (
              <a key={s.href} href={href} target="_blank" rel="noopener noreferrer" className={cls}>
                {inner}
              </a>
            ) : (
              <Link key={s.href} href={href} className={cls}>
                {inner}
              </Link>
            );
          })}
        </div>
      </Panel>

      <p className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 py-3 text-[12px] leading-relaxed text-on-surface-variant">
        <strong className="font-semibold text-on-surface">[{pick(lang, "비공식 팬 사이트", "Unofficial fan site")}]</strong>{" "}
        {pick(
          lang,
          "리바지지(RIBA.GG)는 TCG '리프트바운드(Riftbound)' 팬과 플레이어를 위한 비공식 정보 사이트입니다. Riftbound / League of Legends 관련 자산의 저작권은 Riot Games 에 있습니다.",
          "RIBA.GG is an unofficial info site for fans and players of the Riftbound TCG. Riftbound and League of Legends assets are property of Riot Games.",
        )}
      </p>
    </div>
  );
}

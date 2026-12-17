import { Suspense } from "react";
import Link from "next/link";

import { HomeHero } from "@/components/home/home-hero";
import { HomeLatestReports } from "@/components/home/home-latest-reports";
import { HomeReportStrip } from "@/components/home/home-report-strip";
import { HomePriceMini } from "@/components/home/home-price-mini";
import { HomeEventsNews } from "@/components/home/home-events-news";
import { MetaSnapshot } from "@/components/home/meta-snapshot";
import { InstaFollowBar } from "@/components/layout/insta-follow-bar";
import { pick, type Lang } from "@/lib/i18n";

// 홈은 히어로 → 추천 메타 → 최신 리포트·시세 → 대회·소식 순서로 한눈에 읽힌다.
export const HOME_REVALIDATE = 3600;

/** 히어로 자리를 미리 잡아 두는 스켈레톤 (다크 배너와 같은 톤). */
function HeroFallback() {
  return <div className="h-[300px] animate-pulse rounded-xl border border-[#1e293b] bg-[#0b1220]" />;
}

function PanelFallback({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg border border-outline-variant bg-surface-container-lowest ${className ?? "h-56"}`}
    />
  );
}

/** 보조 도구 — 예전 '전체 메뉴' 그리드와 초보자 배너를 한 줄 링크로 압축했다. */
const TOOLS = [
  { href: "/rules", ko: "초보자 가이드", en: "Beginner guide" },
  { href: "/glossary", ko: "용어사전", en: "Glossary" },
  { href: "/sim/cut-calculator", ko: "스위스 컷 계산기", en: "Swiss cut calculator" },
  { href: "/collection", ko: "내 컬렉션", en: "My collection" },
  { href: "/shops", ko: "주변 매장", en: "Local stores" },
  { href: "/cards/proxy", ko: "프록시 출력", en: "Proxy print" },
];

/** 홈 — 게임 정보 대시보드. */
export function HomeView({ lang }: { lang: Lang }) {
  const en = lang === "en";
  return (
    <div className="flex flex-col gap-4">
      <Suspense fallback={<HeroFallback />}>
        <HomeHero lang={lang} />
      </Suspense>

      {/* 최신 리포트 — 히어로 바로 아래 한 줄. 스크롤 전에 글로 가는 입구를 만든다. */}
      <Suspense fallback={<div className="h-[38px] animate-pulse rounded-md border border-outline-variant bg-surface-container-lowest" />}>
        <HomeReportStrip lang={lang} />
      </Suspense>

      {/* 공식 인스타그램 — 히어로 바로 아래 얇은 한 줄 */}
      <InstaFollowBar lang={lang} />

      <Suspense fallback={<PanelFallback className="h-72" />}>
        <MetaSnapshot lang={lang} />
      </Suspense>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Suspense fallback={<PanelFallback className="h-72" />}>
            <HomeLatestReports lang={lang} />
          </Suspense>
          <Suspense fallback={<PanelFallback className="h-56" />}>
            <HomeEventsNews lang={lang} />
          </Suspense>
        </div>
        <Suspense fallback={<PanelFallback className="h-80" />}>
          <HomePriceMini lang={lang} />
        </Suspense>
      </div>

      <nav
        aria-label={pick(lang, "보조 도구", "More tools")}
        className="flex flex-wrap items-center gap-x-1 gap-y-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5"
      >
        <span className="mr-1 text-[11px] font-bold uppercase tracking-[0.06em] text-outline">
          {pick(lang, "보조 도구", "More tools")}
        </span>
        {TOOLS.map((t, i) => (
          <span key={t.href} className="flex items-center">
            {i > 0 && <span className="mx-1 text-outline-variant">·</span>}
            <Link
              href={en ? `/en${t.href}` : t.href}
              className="text-[12px] font-medium text-on-surface-variant transition hover:text-primary"
            >
              {pick(lang, t.ko, t.en)}
            </Link>
          </span>
        ))}
      </nav>

      <p className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 py-3 text-[12px] leading-relaxed text-on-surface-variant">
        <strong className="font-semibold text-on-surface">[{pick(lang, "Riot 공식 콘텐츠 API 연동", "Riot content API")}]</strong>{" "}
        {pick(
          lang,
          "리바지지(RIBA.GG)는 리프트바운드(Riftbound) 카드 원문을 라이엇 게임즈 공식 콘텐츠 API로 받아오고, 대회 결과와 2탄 메타를 직접 정리하는 정보 사이트입니다. Rift-Reports는 라이엇 게임즈가 보증하거나 대변하지 않는 독립 서비스입니다.",
          "RIBA.GG loads Riftbound card text from Riot's official content API and compiles event results and meta reports itself. Rift-Reports is an independent service not endorsed by or connected to Riot Games.",
        )}
      </p>
    </div>
  );
}

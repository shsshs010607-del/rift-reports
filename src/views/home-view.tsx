import Link from "next/link";

import { HomeHero } from "@/components/home/home-hero";
import { HomeLatestReports } from "@/components/home/home-latest-reports";
import { HomePriceMini } from "@/components/home/home-price-mini";
import { HomeSchedule } from "@/components/home/home-schedule";
import { MetaSnapshot } from "@/components/home/meta-snapshot";
import { pick, type Lang } from "@/lib/i18n";

// 홈은 히어로 → 오늘·다가오는 대회 일정 → 추천 메타 → 최신 리포트·시세 순서로 한눈에 읽힌다.
export const HOME_REVALIDATE = 3600;

/** 보조 도구 — 예전 '전체 메뉴' 그리드와 초보자 배너를 한 줄 링크로 압축했다. */
const TOOLS = [
  { href: "/trading", ko: "시세", en: "Prices" },
  { href: "/rules", ko: "초보자 가이드", en: "Beginner guide" },
  { href: "/glossary", ko: "용어사전", en: "Glossary" },
  { href: "/sim/cut-calculator", ko: "스위스 컷 계산기", en: "Swiss cut calculator" },
  { href: "/collection", ko: "내 컬렉션", en: "My collection" },
  { href: "/shops", ko: "주변 매장", en: "Local stores" },
  { href: "/cards/proxy", ko: "프록시 출력", en: "Proxy print" },
];

/**
 * 홈 — 게임 정보 대시보드.
 *
 * 예전에는 각 블록을 <Suspense> 로 감싸 스켈레톤을 먼저 보냈다. 그러면 첫 HTML의 <main>
 * 에는 스켈레톤만 있고 실제 목록은 뒤따르는 스트리밍 조각에 담겨, JS를 실행하지 않는
 * 크롤러(AdSense 심사 등)에게는 빈 화면으로 보였다. 데이터 대기를 서버에서 마치고
 * 블록을 그대로 <main> 안에 렌더한다.
 *
 * 히어로는 화면 끝까지 꽉 차게(full-bleed) 부모의 위쪽 패딩(-mt-5)을 끌어당겨
 * 상단바 바로 아래에 붙고, 나머지 섹션은 pt-5 로 이어진다.
 */
export function HomeView({ lang }: { lang: Lang }) {
  const en = lang === "en";
  return (
    <div className="flex flex-col">
      <HomeHero lang={lang} />

      <div className="flex flex-col gap-4 pt-5">
        {/* 오늘·다가오는 대회 일정 — 1R 부전승 스토어 예선 + 오늘/가까운 일정 */}
        <HomeSchedule lang={lang} />

        {/* 추천 메타 (S 티어) */}
        <MetaSnapshot lang={lang} />

        {/* 최신 리포트 + 7일 시세 변동 — 2열 */}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex min-w-0 flex-col gap-4">
            <HomeLatestReports lang={lang} />
          </div>
          <HomePriceMini lang={lang} />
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
    </div>
  );
}

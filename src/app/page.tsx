import { Suspense } from "react";
import type { Metadata } from "next";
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
} from "lucide-react";

import { HomeHeroCarousel } from "@/components/home/home-hero-carousel";
import { HomeLatestReports } from "@/components/home/home-latest-reports";
import { HomeQuickBar } from "@/components/home/home-quick-bar";
import { HomeBeginnerGuide } from "@/components/home/home-beginner-guide";
import { MetaSnapshot } from "@/components/home/meta-snapshot";
import { OfficialLinks } from "@/components/home/official-links";
import { HomePriceMini } from "@/components/home/home-price-mini";
import { HomeExtras } from "@/components/home/home-extras";

// 홈은 추천 메타·리포트·시세 미리보기·다가오는 대회를 모아 보여준다.
// 리포트 발행은 관리자 액션이 revalidatePath 로 즉시 반영하고, 시세는 2일 주기
// 동기화라 60초 재생성은 ISR Write 만 늘린다 → 1시간.
export const revalidate = 3600;

// canonical 은 원래 layout.tsx 루트에 "/" 로 박혀 있었는데, 하위 페이지가 각자
// canonical 을 안 정하면 그대로 상속돼서 사이트 전체 페이지가 죄다 홈을 표준
// URL로 선언하는 꼴이었다 — Search Console 이 "사용자가 선택한 표준 없는 중복
// 페이지"로 잡아낸 원인. 홈 것만 여기로 옮기고, 나머지 페이지는 각자 지정한다.
export const metadata: Metadata = { alternates: { canonical: "/" } };

const SECTIONS = [
  { href: "/cards", label: "카드 정보", icon: LayoutGrid },
  { href: "/collection", label: "내 컬렉션", icon: Library },
  { href: "/deck-simulator", label: "덱 시뮬레이터", icon: Layers },
  { href: "/tiers", label: "덱 티어리스트", icon: Layers },
  { href: "/trading", label: "트레이딩", icon: ArrowUpDown },
  { href: "/reports", label: "리포트 · 소식", icon: Newspaper },
  { href: "/rules", label: "초보자 가이드", icon: BookOpen },
  { href: "/shops", label: "주변 매장", icon: Store },
  { href: "/tournaments", label: "다가오는 대회", icon: Trophy },
];

/** 홈 = 게임 정보 허브. 히어로 → 최신 리포트 → 검색/바로가기 → 추천덱·대회 / 시세. */
export default function HomePage() {
  return (
    <div className="flex flex-col gap-6">
      <HomeHeroCarousel />

      {/* 히어로 바로 아래 — 이 사이트에서 가장 먼저 보여야 하는 건 방금 쓴 글이다. */}
      <Suspense fallback={<div className="h-56 animate-pulse rounded-2xl bg-subcanvas/50" />}>
        <HomeLatestReports />
      </Suspense>

      <HomeQuickBar />

      <HomeBeginnerGuide />

      {/* 좌: 추천덱(압축) + 다가오는 대회 / 우: 시세 */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <div className="flex flex-col gap-5">
          <Suspense fallback={<div className="h-28 animate-pulse rounded-2xl bg-subcanvas/50" />}>
            <MetaSnapshot />
          </Suspense>
          <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-subcanvas/50" />}>
            <HomeExtras />
          </Suspense>
        </div>
        <div className="flex flex-col gap-5">
          <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-subcanvas/50" />}>
            <HomePriceMini />
          </Suspense>
          <p className="-mt-2 px-1 text-[11px] leading-relaxed text-ink-soft/80">
            ※ 출시 직후라 카드 가격 변동이 큰 시기입니다. 표시된 시세는 실제 거래가와 다를 수 있으니
            참고용으로만 봐주시고, 거래 시 유의해 주시기 바랍니다.
          </p>
        </div>
      </div>

      <OfficialLinks />

      <section>
        <h2 className="section-title mb-3">전체 메뉴</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {SECTIONS.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="note-card group flex flex-col items-center gap-2 p-4 pr-6 text-center transition hover:-translate-y-0.5 hover:shadow-e2"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-fixed text-primary-strong">
                <s.icon className="h-5 w-5" />
              </span>
              <span className="text-body-sm font-bold text-ink group-hover:text-primary-strong">
                {s.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <p className="rounded-2xl border border-line bg-subcanvas/40 p-4 text-body-sm leading-relaxed text-ink-soft">
        <strong className="text-ink">[비공식 팬 사이트]</strong> 리바지지(RIBA.GG)는 TCG
        &lsquo;리프트바운드(Riftbound)&rsquo; 팬과 플레이어를 위한 비공식 정보 사이트입니다. Riftbound /
        League of Legends 관련 자산의 저작권은 Riot Games 에 있습니다.
      </p>
    </div>
  );
}

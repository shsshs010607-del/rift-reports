"use client";

import Link from "next/link";
import { SITE } from "@/lib/constants";
import { LogoMark } from "@/components/ui/logo";
import { AdSenseUnit } from "@/components/ads/adsense-unit";
import { localePath } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/use-lang";

const TOOLS = [
  { href: "/tiers", label: "덱 티어리스트", labelEn: "Tier list" },
  { href: "/cards", label: "카드 정보", labelEn: "Card DB" },
  { href: "/sim/deck", label: "덱 시뮬레이터", labelEn: "Deck builder" },
  { href: "/sim/cut-calculator", label: "스위스 컷 계산기", labelEn: "Swiss cut calculator" },
  { href: "/reports", label: "리포트 · 소식", labelEn: "Reports & news" },
  { href: "/rules", label: "초보자 가이드", labelEn: "Beginner guide" },
  { href: "/glossary", label: "용어 사전", labelEn: "Glossary" },
  { href: "/trading", label: "트레이딩", labelEn: "Trading" },
  { href: "/shops", label: "주변 매장", labelEn: "Local stores" },
  { href: "/tournaments", label: "다가오는 대회", labelEn: "Upcoming events" },
];

export function Footer() {
  const lang = useLang();
  const L = (href: string) => localePath(lang, href);
  const en = lang === "en";

  return (
    <footer className="mt-space-3xl w-full bg-surface-container-low shadow-[0_-4px_20px_-2px_rgba(99,102,241,0.04)]">
      <div className="mx-auto max-w-[1280px] px-gutter-desktop py-space-2xl">
        <AdSenseUnit className="mb-space-2xl border-b border-outline-variant/50 pb-space-xl" />

        <div className="mb-space-2xl grid grid-cols-1 gap-space-xl md:grid-cols-4">
          <div className="space-y-space-sm md:col-span-2">
            <LogoMark />
            <p className="max-w-md text-body-sm text-on-surface-variant">
              {en
                ? "Riftbound (League of Legends TCG) info hub — tier list, card DB, deck builder, prices and store events."
                : `${SITE.description}.`}
            </p>
            <p className="text-body-sm text-on-surface-variant">
              {en
                ? "Unofficial fan site. Riftbound / League of Legends assets are property of Riot Games."
                : "비공식 팬 사이트입니다. Riftbound / League of Legends 관련 자산의 저작권은 Riot Games 에 있습니다."}
            </p>
          </div>

          <div className="md:col-span-2">
            <h4 className="mb-space-sm font-display text-title-md font-bold text-on-surface">
              {en ? "Menu" : "메뉴"}
            </h4>
            <ul className="grid grid-cols-2 gap-x-space-md gap-y-space-xs text-body-sm text-on-surface-variant">
              {TOOLS.map((t) => (
                <li key={t.href}>
                  <Link href={L(t.href)} className="transition-colors hover:text-primary">
                    {en ? t.labelEn : t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-space-sm border-t border-outline-variant/60 pt-space-lg text-body-sm text-on-surface-variant sm:flex-row">
          <p>
            © {new Date().getFullYear()} {SITE.nameEn}. Riftbound is a registered trademark of Riot Games.
          </p>
          <div className="flex w-full flex-wrap items-center justify-center gap-x-space-md gap-y-1 sm:w-auto">
            <Link href={L("/about")} className="transition-colors hover:text-on-surface">
              {en ? "About" : "사이트 소개"}
            </Link>
            <Link href={L("/contact")} className="transition-colors hover:text-on-surface">
              {en ? "Contact" : "문의 · 제보"}
            </Link>
            <Link href={L("/privacy")} className="transition-colors hover:text-on-surface">
              {en ? "Privacy" : "개인정보처리방침"}
            </Link>
            <Link href={L("/terms")} className="transition-colors hover:text-on-surface">
              {en ? "Terms" : "이용약관"}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

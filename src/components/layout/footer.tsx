"use client";

import Link from "next/link";
import { Instagram } from "lucide-react";
import { SITE } from "@/lib/constants";
import { LogoMark } from "@/components/ui/logo";
import { AdSenseUnit } from "@/components/ads/adsense-unit";
import { localePath } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/use-lang";

const AD_EMAIL = "contact@riba.gg";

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
    <footer className="mt-10 w-full border-t border-outline-variant bg-surface-container-lowest">
      <div className="mx-auto max-w-[1280px] px-gutter-desktop py-8">
        <AdSenseUnit className="mb-6 border-b border-outline-variant/70 pb-5" />

        <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="space-y-space-sm md:col-span-2">
            <LogoMark />
            <p className="max-w-md text-body-sm text-on-surface-variant">
              {en
                ? "Riftbound (League of Legends TCG) info hub with tier list, card DB, deck builder, prices and store events."
                : `${SITE.description}.`}
            </p>
            <p className="text-body-sm text-on-surface-variant">
              {en
                ? "Rift-Reports is an independent service not endorsed by or connected to Riot Games. Riftbound and League of Legends assets belong to Riot Games and their respective owners."
                : "Rift-Reports는 라이엇 게임즈가 보증하거나 대변하지 않는 독립 서비스입니다. Riftbound와 League of Legends 관련 자산의 권리는 라이엇 게임즈와 각 권리자에게 있습니다."}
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
            <a
              href={SITE.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-on-surface"
              aria-label={en ? "RIBA.GG on Instagram" : "리바지지 인스타그램"}
            >
              <Instagram className="h-3.5 w-3.5" />
              {en ? "Instagram" : "인스타그램"} {SITE.instagramHandle}
            </a>
            <a
              href={`mailto:${AD_EMAIL}?subject=${encodeURIComponent(
                en ? "riba.gg partnership inquiry" : "riba.gg 광고·제휴 문의",
              )}`}
              className="transition-colors hover:text-on-surface"
              title={AD_EMAIL}
            >
              {en ? "Ads & partnerships" : "광고 · 제휴 문의"}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

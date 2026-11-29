import Link from "next/link";
import { SITE } from "@/lib/constants";
import { LogoMark } from "@/components/ui/logo";
import { AdSenseUnit } from "@/components/ads/adsense-unit";

const TOOLS = [
  { href: "/tiers", label: "덱 티어리스트" },
  { href: "/cards", label: "카드 정보" },
  { href: "/deck-simulator", label: "덱 시뮬레이터" },
  { href: "/reports", label: "리포트 · 소식" },
  { href: "/rules", label: "초보자 가이드" },
  { href: "/glossary", label: "용어 사전" },
  { href: "/trading", label: "트레이딩" },
  { href: "/shops", label: "주변 매장" },
  { href: "/tournaments", label: "다가오는 대회" },
];

export function Footer() {
  return (
    <footer className="mt-space-3xl w-full bg-surface-container-low shadow-[0_-4px_20px_-2px_rgba(99,102,241,0.04)]">
      <div className="mx-auto max-w-[1280px] px-gutter-desktop py-space-2xl">
        <AdSenseUnit className="mb-space-2xl border-b border-outline-variant/50 pb-space-xl" />

        <div className="mb-space-2xl grid grid-cols-1 gap-space-xl md:grid-cols-4">
          <div className="space-y-space-sm md:col-span-2">
            <LogoMark />
            <p className="max-w-md text-body-sm text-on-surface-variant">
              {SITE.description}.
            </p>
            <p className="text-body-sm text-on-surface-variant">
              비공식 팬 사이트입니다. Riftbound / League of Legends 관련 자산의 저작권은 Riot Games 에 있습니다.
            </p>
          </div>

          <div className="md:col-span-2">
            <h4 className="mb-space-sm font-display text-title-md font-bold text-on-surface">메뉴</h4>
            <ul className="grid grid-cols-2 gap-x-space-md gap-y-space-xs text-body-sm text-on-surface-variant">
              {TOOLS.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className="transition-colors hover:text-primary">
                    {t.label}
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
          <div className="flex items-center gap-space-md">
            <Link href="/privacy" className="transition-colors hover:text-on-surface">
              개인정보처리방침
            </Link>
            <Link href="/terms" className="transition-colors hover:text-on-surface">
              이용약관
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

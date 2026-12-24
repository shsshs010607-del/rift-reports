import type { Metadata } from "next";

import { pageAlternates } from "@/lib/i18n";
import { HOME_META } from "@/lib/seo/meta";

/**
 * 영어판(`/en`) 공통 레이아웃.
 *
 * 루트 레이아웃이 <html> 을 하나만 두고 있어서, 영어판 첫 진입에서는 아래 인라인
 * 스크립트가 페인트 전에 문서 언어를 en 으로 바꾼다(클라이언트 이동은 LocaleSync 담당).
 */
export const metadata: Metadata = {
  title: { default: HOME_META.en.title, template: "%s | RIBA.GG" },
  description:
    "Riftbound (League of Legends TCG) info hub, card DB, meta decks, tier list, deck builder, prices and tournament tools.",
  keywords: [
    "RIBA.GG",
    "Riftbound",
    "Riftbound card database",
    "Riftbound tier list",
    "Riftbound meta decks",
    "Riftbound deck builder",
    "Riftbound card prices",
    "Riftbound events",
    "League of Legends TCG",
  ],
  alternates: pageAlternates("/", "en"),
  openGraph: {
    title: HOME_META.en.title,
    description:
      "Riftbound (League of Legends TCG) info hub, card DB, meta decks, tier list, deck builder, prices and tournament tools.",
    url: "/en",
    siteName: "RIBA.GG",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_META.en.title,
    description:
      "Riftbound (League of Legends TCG) info hub, card DB, meta decks, tier list, deck builder, prices and tournament tools.",
  },
  other: { "content-language": "en" },
};

export default function EnLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){try{document.documentElement.setAttribute('lang','en');}catch(e){}})();`,
        }}
      />
      {children}
    </>
  );
}

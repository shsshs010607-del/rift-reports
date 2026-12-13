import type { Metadata } from "next";

import { OfficialCardsView } from "@/views/official-cards-view";
import { getRiotContent } from "@/lib/riot/content";
import { pageAlternates } from "@/lib/i18n";

/**
 * 공식 카드 원문 — 라이엇 공식 콘텐츠 API(riftbound-content-v1) 연동 화면.
 * 한국어판(/cards)의 카드 DB와는 별도 화면이다(영문 원문·미발매 세트 확인용).
 */
export const revalidate = 21600; // 6시간

export const metadata: Metadata = {
  title: "공식 카드 원문",
  description:
    "라이엇 공식 콘텐츠 API로 받은 리프트바운드 카드 원문. 국내 미발매 세트(언리쉬드·벤데타·레디언스)까지 영문 원문으로 확인합니다.",
  alternates: pageAlternates("/cards/official"),
};

export default async function OfficialCardsPage() {
  const result = await getRiotContent();
  return <OfficialCardsView lang="ko" result={result} />;
}

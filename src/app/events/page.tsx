import type { Metadata } from "next";

import { EventsView } from "@/views/events-view";
import { pageMeta } from "@/lib/seo/meta";
import { getEventsData } from "@/lib/events-data";

export const metadata: Metadata = pageMeta({
  path: "/events",
  title: "리프트바운드 대회 일정 · 매장 스토어 예선·넥서스 나이트",
  description:
    "리프트바운드 전국 매장 스토어 예선과 넥서스 나이트 일정. 1라운드 부전승 시범 매장, 정원, 참가비를 한눈에 보고 바로 신청하세요.",
});

/**
 * 스냅샷은 Vercel Pro 크론이 15분마다 Supabase 에 저장한다. 페이지는 1분마다
 * 다시 그려 크론 결과를 곧바로 반영하고, "오늘" 판정도 시각에 맞춘다.
 */
export const revalidate = 60;

export default async function EventsPage() {
  const data = await getEventsData();
  const QUALIFIERS = data.events.filter((e) => e.kind === "store_qualifier");

  const JSON_LD = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "리프트바운드 스토어 예선 일정",
    numberOfItems: QUALIFIERS.length,
    itemListElement: QUALIFIERS.slice(0, 30).map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: e.title,
      url: e.url,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <EventsView lang="ko" data={data} />
    </>
  );
}

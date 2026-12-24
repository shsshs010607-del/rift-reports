import type { Metadata } from "next";

import { EventsView } from "@/views/events-view";
import { pageMeta } from "@/lib/seo/meta";
import { EVENTS_DATA } from "@/lib/events";

export const metadata: Metadata = pageMeta({
  path: "/events",
  title: "리프트바운드 대회 일정 · 매장 스토어 예선·넥서스 나이트",
  description:
    "리프트바운드 전국 매장 스토어 예선과 넥서스 나이트 일정. 1라운드 부전승 시범 매장, 정원, 참가비를 한눈에 보고 바로 신청하세요.",
});

/** 스냅샷은 하루 한 번 갱신되지만 "오늘" 판정이 있어 한 시간 단위로 다시 그린다. */
export const revalidate = 1800;

const QUALIFIERS = EVENTS_DATA.events.filter((e) => e.kind === "store_qualifier");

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

export default function EventsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <EventsView lang="ko" />
    </>
  );
}

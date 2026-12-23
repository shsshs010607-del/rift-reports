import { ArrowUpRight } from "lucide-react";

import { PageHeading } from "@/components/ui/page-heading";
import { InfoGuide } from "@/components/seo/info-guide";
import { PAGE_GUIDES } from "@/content/guides";
import { EVENTS_DATA, fmtUpdatedKst, kstToday } from "@/lib/events";
import { EventsExplorer } from "@/components/events/events-explorer";
import { pick, type Lang } from "@/lib/i18n";

/**
 * /events — 스토어 예선·넥서스 나이트 일정표.
 *
 * 데이터는 scripts/sync-events.mjs 가 만든 data/events.json 스냅샷이고,
 * GitHub Actions(sync-events)가 갱신하면 Vercel 이 자동으로 다시 배포한다.
 * "오늘" 판정은 렌더 시각(KST) 기준이라 ISR 로 주기적으로 다시 그린다.
 */
export function EventsView({ lang }: { lang: Lang }) {
  const data = EVENTS_DATA;
  const today = kstToday();
  const updated = fmtUpdatedKst(data.updatedAt);
  const en = lang === "en";

  return (
    <div>
      <PageHeading
        title={pick(lang, "대회 일정", "Event schedule")}
        description={pick(
          lang,
          "전국 매장 스토어 예선과 넥서스 나이트를 날짜·지역·유형별로 모았습니다.",
          "Store qualifiers and Nexus Nights across Korea, by date, region and type.",
        )}
        actions={
          <a
            href={en
              ? "https://playriftbound.com/en-US/events"
              : "https://playriftbound.com/ko-KR/events"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-card px-3 py-1.5 text-body-sm font-bold text-ink-soft transition hover:border-primary/40 hover:text-primary-strong"
          >
            {pick(lang, "공식 이벤트 페이지", "Official events")}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        }
      />

      <EventsExplorer data={data} today={today} lang={lang} />

      <p className="mt-5 text-body-sm text-ink-soft/90">
        {pick(lang, "기준 시각 ", "Snapshot ")}
        {updated} KST ·{" "}
        {pick(
          lang,
          "라이엇 공식 이벤트 페이지(playriftbound.com) 기준 · 정원과 신청 인원은 실시간이 아니며 바뀔 수 있습니다. 추첨·현장 접수 등 세부 방식은 매장 공지나 공식 이벤트 페이지에서 확인하세요.",
          "Source: official Riot events page (playriftbound.com). Capacity and sign-up counts are not live. Check the store notice or official events page for lottery, on-site entry and other details.",
        )}
      </p>

      <InfoGuide doc={PAGE_GUIDES.events[lang]} id="events-guide" />
    </div>
  );
}

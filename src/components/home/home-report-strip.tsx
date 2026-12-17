import Link from "next/link";
import { ArrowRight, Newspaper } from "lucide-react";

import { getLatestReports } from "@/lib/queries";
import { fmtKstDate } from "@/lib/datetime";
import { pick, type Lang } from "@/lib/i18n";
import { reportTitle } from "@/lib/i18n/reports";

/**
 * 홈 — 히어로 바로 아래 "최신 리포트" 한 줄.
 *
 * 홈 체류가 평균 16초라, 최신 리포트 패널까지 스크롤하지 않는 방문자에게
 * 우리가 쓴 글을 첫 화면에서 한 줄로 보여 준다. 인스타 배너와 같은 1px 보더 톤.
 */
export async function HomeReportStrip({ lang }: { lang: Lang }) {
  const [latest] = await getLatestReports(1);
  if (!latest) return null;

  const en = lang === "en";
  const href = `${en ? "/en" : ""}/reports/${latest.slug}`;

  return (
    <div className="flex items-center gap-2.5 rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2">
      <span className="inline-flex shrink-0 items-center gap-1 rounded-[3px] bg-primary/10 px-1.5 py-0.5 text-[10.5px] font-bold text-primary">
        <Newspaper className="h-3 w-3" aria-hidden />
        {pick(lang, "최신 리포트", "Latest report")}
      </span>
      <Link
        href={href}
        className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-on-surface transition hover:text-primary"
      >
        {reportTitle(latest, lang)}
      </Link>
      {latest.published_at && (
        <time
          dateTime={latest.published_at}
          className="hidden shrink-0 text-[11px] tabular-nums text-on-surface-variant sm:block"
        >
          {fmtKstDate(latest.published_at).slice(5)}
        </time>
      )}
      <Link
        href={en ? "/en/reports" : "/reports"}
        className="inline-flex shrink-0 items-center gap-0.5 text-[11.5px] font-bold text-primary hover:underline"
      >
        {pick(lang, "전체 글", "All reports")}
        <ArrowRight className="h-3 w-3" aria-hidden />
      </Link>
    </div>
  );
}

import Link from "next/link";
import { ArrowRight, Instagram } from "lucide-react";

import { getLatestReports } from "@/lib/queries";
import { SITE } from "@/lib/constants";
import { fmtKstDate, fmtKstRelative } from "@/lib/datetime";
import { pick, type Lang } from "@/lib/i18n";
import { reportExcerpt, reportTag, reportTitle } from "@/lib/i18n/reports";
import { Panel, PanelHeader } from "@/components/ui/panel";

/**
 * 홈 — 최신 리포트. 첫 화면에서 우리가 쓴 글이 가장 먼저 보이도록
 * 대표 1편 + 최근 글 3편을 한 패널에 압축한다.
 */
export async function HomeLatestReports({ lang }: { lang: Lang }) {
  const reports = await getLatestReports(4);
  if (reports.length === 0) return null;

  const [lead, ...rest] = reports;
  const en = lang === "en";

  return (
    <Panel labelledBy="home-reports-title">
      <PanelHeader
        title={pick(lang, "최신 리포트", "Latest reports")}
        extra={
          SITE.instagram && SITE.instagram !== "#" ? (
            <a
              href={SITE.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={en ? "RIBA.GG on Instagram" : "리바지지 인스타그램"}
              className="inline-flex items-center gap-1 rounded-[3px] border border-[#c13584]/30 bg-[#c13584]/[0.07] px-1.5 py-0.5 text-[11px] font-bold leading-[14px] text-[#a32a6c] transition hover:bg-[#c13584]/15 dark:border-[#f472b6]/30 dark:bg-[#f472b6]/10 dark:text-[#f9a8d4]"
            >
              <Instagram className="h-3 w-3" aria-hidden />
              <span className="font-mono">{SITE.instagramHandle}</span>
            </a>
          ) : undefined
        }
        href={en ? "/en/reports" : "/reports"}
        linkLabel={pick(lang, "전체", "All")}
        className="border-b-0"
      />

      <div className="grid grid-cols-1 border-t border-outline-variant/80 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Link
          href={`${en ? "/en" : ""}/reports/${lead.slug}`}
          className="group flex min-w-0 flex-col border-b border-outline-variant/80 p-3.5 transition hover:bg-surface-container-low lg:border-b-0 lg:border-r"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {reportTag(lead.tag, lang) && <span className="chip">{reportTag(lead.tag, lang)}</span>}
            {lead.published_at && (
              <span className="text-[11px] font-medium text-on-surface-variant">
                {en ? fmtKstDate(lead.published_at) : fmtKstRelative(lead.published_at)}
              </span>
            )}
          </div>
          <h3 className="mt-1.5 line-clamp-2 text-[15px] font-bold leading-[22px] text-on-surface group-hover:text-primary">
            {reportTitle(lead, lang)}
          </h3>
          {reportExcerpt(lead, lang) && (
            <p className="mt-1 line-clamp-2 text-[12px] leading-[18px] text-on-surface-variant">
              {reportExcerpt(lead, lang)}
            </p>
          )}
          <span className="mt-auto inline-flex items-center gap-0.5 pt-2.5 text-[12px] font-semibold text-primary">
            {pick(lang, "읽기", "Read")}
            <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </span>
        </Link>

        <ul className="divide-y divide-outline-variant/70">
          {rest.map((r) => (
            <li key={r.id}>
              <Link
                href={`${en ? "/en" : ""}/reports/${r.slug}`}
                className="group flex items-center gap-2 px-3.5 py-2.5 transition hover:bg-surface-container-low"
              >
                {reportTag(r.tag, lang) && (
                  <span className="shrink-0 rounded-[3px] bg-surface-container px-1.5 py-0 pb-0.5 text-[10px] font-semibold text-on-surface-variant">
                    {reportTag(r.tag, lang)}
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-on-surface group-hover:text-primary">
                  {reportTitle(r, lang)}
                </span>
                {r.published_at && (
                  <time
                    dateTime={r.published_at}
                    className="shrink-0 text-[11px] tabular-nums text-on-surface-variant"
                  >
                    {fmtKstDate(r.published_at).slice(5)}
                  </time>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}

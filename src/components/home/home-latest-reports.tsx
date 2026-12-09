import Link from "next/link";
import { ArrowRight, Newspaper } from "lucide-react";

import { getLatestReports } from "@/lib/queries";
import { fmtKstDate, fmtKstRelative } from "@/lib/datetime";
import { pick, type Lang } from "@/lib/i18n";

/**
 * 홈 히어로 바로 아래 — 최신 리포트 1 + 최근 글 3.
 *
 * 감사(2026-12-08 §1)에서 드러난 문제: 홈 첫 화면에는 우리가 쓴 글이 전혀 안 보이고,
 * 우측 340px 사이드의 제목 한 줄 목록이 전부였다. 반대로 3개월 전 고정 '새소식'은 큰 카드였다.
 * 그 순서를 뒤집어, 첫 화면에서 가장 먼저 보이는 콘텐츠를 최신 글로 둔다.
 * 표지 이미지가 없는 글도 깨져 보이지 않도록 텍스트 중심 카드로 만든다.
 */
export async function HomeLatestReports({ lang }: { lang: Lang }) {
  const reports = await getLatestReports(4);
  if (reports.length === 0) return null;

  const [lead, ...rest] = reports;

  return (
    <section aria-labelledby="home-reports-title">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="home-reports-title" className="section-title flex items-center gap-1.5">
            <Newspaper className="h-4 w-4 text-primary" />
            {pick(lang, "리포트", "Reports")}
          </h2>
          <p className="mt-0.5 text-body-sm text-ink-soft">
            {pick(lang, "메타 분석 · 대회 후기 · 카드 리뷰 — 직접 겪은 것만 씁니다.", "Meta analysis, event recaps and card reviews — only what we played ourselves.")}
          </p>
        </div>
        <Link
          href={lang === "en" ? "/en/reports" : "/reports"}
          className="inline-flex items-center gap-1 text-label-md font-bold text-primary-strong hover:underline"
        >
          {pick(lang, "전체 리포트", "All reports")}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Link
          href={`${lang === "en" ? "/en" : ""}/reports/${lead.slug}`}
          className="group flex flex-col gap-2 rounded-2xl border border-primary/25 bg-gradient-to-br from-primary-wash/70 via-card to-card p-5 transition hover:border-primary/50 hover:shadow-e2"
        >
          <div className="flex flex-wrap items-center gap-2">
            {lead.tag && <span className="chip">{lead.tag}</span>}
            {lead.published_at && (
              <span className="text-label-sm font-bold text-primary-strong">
                {lang === "en" ? fmtKstDate(lead.published_at) : fmtKstRelative(lead.published_at)}
              </span>
            )}
          </div>
          <h3 className="font-display text-headline-sm font-bold leading-snug text-ink group-hover:text-primary-strong">
            {lead.title}
          </h3>
          {lead.excerpt && (
            <p className="line-clamp-2 text-body-md leading-relaxed text-ink-soft">{lead.excerpt}</p>
          )}
          <span className="mt-auto inline-flex items-center gap-1 pt-1 text-label-md font-bold text-primary-strong">
            {pick(lang, "읽기", "Read")} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </span>
        </Link>

        <ul className="flex flex-col divide-y divide-line/50 overflow-hidden rounded-2xl border border-line/80 bg-card">
          {rest.map((r) => (
            <li key={r.id} className="flex-1">
              <Link
                href={`${lang === "en" ? "/en" : ""}/reports/${r.slug}`}
                className="group flex h-full flex-col justify-center gap-0.5 px-4 py-3 transition hover:bg-subcanvas/50"
              >
                <span className="flex items-center gap-2">
                  {r.tag && <span className="chip">{r.tag}</span>}
                  {r.published_at && (
                    <time className="text-[12px] text-ink-soft" dateTime={r.published_at}>
                      {fmtKstDate(r.published_at)}
                    </time>
                  )}
                </span>
                <span className="line-clamp-2 text-body-md font-bold leading-snug text-ink group-hover:text-primary-strong">
                  {r.title}
                </span>
              </Link>
            </li>
          ))}
          {rest.length === 0 && (
            <li className="px-4 py-6 text-center text-body-sm text-ink-soft">
              {pick(lang, "새 글이 쌓이는 중입니다.", "More posts are on the way.")}
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}

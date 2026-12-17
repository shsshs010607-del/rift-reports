import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ChevronLeft, Info } from "lucide-react";
import { fmtKstDate } from "@/lib/datetime";
import { getPublicReport, getReports } from "@/lib/queries";
import { ViewCounter } from "@/components/community/view-counter";
import { PostBody } from "@/components/community/post-body";
import { InstaFollowBar } from "@/components/layout/insta-follow-bar";
import { pick, type Lang } from "@/lib/i18n";
import { reportExcerpt, reportTag, reportTitle } from "@/lib/i18n/reports";
import { shouldShowViewCount } from "@/lib/reports/views";

export async function ReportDetailView({ slug, lang }: { slug: string; lang: Lang }) {
  const [report, all] = await Promise.all([getPublicReport(slug), getReports()]);
  if (!report) notFound();

  const en = lang === "en";
  const L = (path: string) => (en ? `/en${path}` : path);
  const idx = all.findIndex((r) => r.slug === report.slug);
  const readingMinutes = Math.max(1, Math.round(report.body.replace(/!\[[^\]]*\]\([^)]+\)|\[\[[^\]]+\]\]/g, "").length / 500));
  const newer = idx > 0 ? all[idx - 1] : null;
  const older = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;
  const related = all
    .filter((r) => r.slug !== report.slug)
    .sort((a, b) => Number(b.tag === report.tag) - Number(a.tag === report.tag))
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-3xl">
      <ViewCounter postId={report.id} table="reports" />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link
          href={L("/reports")}
          className="inline-flex items-center gap-1 text-body-sm text-ink-soft hover:text-primary-strong"
        >
          <ChevronLeft className="h-4 w-4" />
          {pick(lang, "리포트", "Reports")}
        </Link>
        {report.tag && (
          <>
            <span className="text-body-sm text-ink-soft/50">/</span>
            <Link
              href={`${L("/reports")}?tag=${encodeURIComponent(report.tag)}`}
              className="chip hover:brightness-95"
            >
              {reportTag(report.tag, lang)}
            </Link>
          </>
        )}
      </div>

      <h1 className="font-display text-headline-lg font-bold leading-snug tracking-[-0.02em] text-on-surface">{reportTitle(report, lang)}</h1>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-body-sm text-ink-soft">
        <span className="font-semibold text-ink">{report.author?.username ?? "RIBA.GG"}</span>
        {report.published_at && (
          <time dateTime={report.published_at}>{fmtKstDate(report.published_at)}</time>
        )}
        {shouldShowViewCount(report.view_count) && (
          <span>
            {pick(lang, "조회", "Views")} {report.view_count}
          </span>
        )}
        <span className="text-ink-soft/70">
          {pick(lang, `읽는 데 약 ${readingMinutes}분`, `${readingMinutes} min read`)}
        </span>
      </div>

      {en && (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-line/70 bg-subcanvas/50 px-3.5 py-3 text-body-sm leading-relaxed text-ink-soft">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          This report is written in Korean. The English title and summary are ours; the full text is the original Korean piece.
        </p>
      )}

      {report.cover_image_url && (
        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-md border border-line bg-surface-container">
          <Image
            src={report.cover_image_url}
            alt=""
            fill
            sizes="(max-width:768px) 100vw, 768px"
            className="object-cover"
            priority
          />
        </div>
      )}

      {reportExcerpt(report, lang) && (
        <p className="mx-auto mt-6 max-w-[44rem] border-l-2 border-primary/50 pl-4 text-body-lg leading-[1.8] text-on-surface-variant">
          {reportExcerpt(report, lang)}
        </p>
      )}

      {/* 본문 — 한 줄 40자 남짓, 문단·소제목·표·카드 이미지가 섞여도 리듬이 유지되게 */}
      <div className="mx-auto mt-9 max-w-[44rem]">
        <PostBody text={report.body} />
      </div>

      {/* 글을 다 읽은 자리 — 인스타그램 팔로우 한 줄 */}
      <div className="mx-auto mt-8 max-w-[44rem]">
        <InstaFollowBar lang={lang} />
      </div>

      {/* 이전·다음 글 */}
      {(newer || older) && (
        <nav className="mt-10 grid gap-2 border-t border-line/70 pt-6 sm:grid-cols-2">
          {newer ? (
            <Link
              href={L(`/reports/${newer.slug}`)}
              className="group rounded-xl border border-line/70 bg-card p-3.5 transition hover:border-primary/40"
            >
              <span className="flex items-center gap-1 text-label-sm text-ink-soft">
                <ArrowLeft className="h-3.5 w-3.5" /> {pick(lang, "다음 글", "Newer")}
              </span>
              <span className="mt-1 block line-clamp-2 text-body-md font-bold text-ink group-hover:text-primary-strong">
                {reportTitle(newer, lang)}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {older && (
            <Link
              href={L(`/reports/${older.slug}`)}
              className="group rounded-xl border border-line/70 bg-card p-3.5 text-right transition hover:border-primary/40"
            >
              <span className="flex items-center justify-end gap-1 text-label-sm text-ink-soft">
                {pick(lang, "이전 글", "Older")} <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="mt-1 block line-clamp-2 text-body-md font-bold text-ink group-hover:text-primary-strong">
                {reportTitle(older, lang)}
              </span>
            </Link>
          )}
        </nav>
      )}

      {/* 관련 글 */}
      {related.length > 0 && (
        <section className="mt-8">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-title-md font-bold text-ink">{pick(lang, "관련 글", "Related")}</h2>
            <Link href={L("/reports")} className="text-label-md font-bold text-primary-strong hover:underline">
              {pick(lang, "전체 리포트", "All reports")}
            </Link>
          </div>
          <ul className="grid gap-2 sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.id}>
                <Link
                  href={L(`/reports/${r.slug}`)}
                  className="group flex h-full flex-col gap-1 rounded-xl border border-line/70 bg-card p-3 transition hover:-translate-y-0.5 hover:border-primary/40"
                >
                  {reportTag(r.tag, lang) && <span className="chip w-fit">{reportTag(r.tag, lang)}</span>}
                  <span className="line-clamp-2 text-body-md font-bold leading-snug text-ink group-hover:text-primary-strong">
                    {reportTitle(r, lang)}
                  </span>
                  {r.published_at && (
                    <time className="mt-auto text-label-sm text-ink-soft" dateTime={r.published_at}>
                      {fmtKstDate(r.published_at)}
                    </time>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

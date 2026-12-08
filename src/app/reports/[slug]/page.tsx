import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ChevronLeft } from "lucide-react";
import { fmtKstDate } from "@/lib/datetime";
import { getPublicReport, getReports } from "@/lib/queries";
import { ViewCounter } from "@/components/community/view-counter";
import { PostBody } from "@/components/community/post-body";

export const revalidate = 1800; // 본문 수정은 관리자 액션이 revalidatePath 로 즉시 반영

/** 발행된 글은 빌드 때 미리 만든다(요청 첫 방문도 HIT). 새 글은 on-demand 생성. */
export async function generateStaticParams() {
  const reports = await getReports();
  return reports.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata(
  props: {
    params: Promise<{ slug: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const report = await getPublicReport(params.slug);
  if (!report) return { title: "리포트" };
  return {
    title: report.title,
    description: report.excerpt ?? undefined,
    openGraph: report.cover_image_url ? { images: [report.cover_image_url] } : undefined,
    alternates: { canonical: `/reports/${params.slug}` },
  };
}

export default async function ReportDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const [report, all] = await Promise.all([getPublicReport(params.slug), getReports()]);
  if (!report) notFound();

  const idx = all.findIndex((r) => r.slug === report.slug);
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
          href="/reports"
          className="inline-flex items-center gap-1 text-body-sm text-ink-soft hover:text-primary-strong"
        >
          <ChevronLeft className="h-4 w-4" />
          리포트
        </Link>
        {report.tag && (
          <>
            <span className="text-body-sm text-ink-soft/50">/</span>
            <Link
              href={`/reports?tag=${encodeURIComponent(report.tag)}`}
              className="chip hover:brightness-95"
            >
              {report.tag}
            </Link>
          </>
        )}
      </div>

      <h1 className="font-display text-headline-lg leading-snug text-ink">{report.title}</h1>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-body-sm text-ink-soft">
        <span className="font-semibold text-ink">{report.author?.username ?? "리바지지"}</span>
        {report.published_at && (
          <time dateTime={report.published_at}>
            {fmtKstDate(report.published_at)}
          </time>
        )}
        <span>조회 {report.view_count}</span>
      </div>

      {report.cover_image_url && (
        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-subcanvas">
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

      {report.excerpt && (
        <p className="mt-6 border-l-4 border-primary/40 pl-4 text-body-lg leading-relaxed text-ink-soft">
          {report.excerpt}
        </p>
      )}

      {/* 본문 — 한 줄 40자 남짓으로 줄여 읽기 좋게 (감사 §1-2 E) */}
      <div className="mt-8 max-w-2xl">
        <PostBody text={report.body} />
      </div>

      {/* 이전·다음 글 */}
      {(newer || older) && (
        <nav className="mt-10 grid gap-2 border-t border-line/70 pt-6 sm:grid-cols-2">
          {newer ? (
            <Link
              href={`/reports/${newer.slug}`}
              className="group rounded-xl border border-line/70 bg-card p-3.5 transition hover:border-primary/40"
            >
              <span className="flex items-center gap-1 text-label-sm text-ink-soft">
                <ArrowLeft className="h-3.5 w-3.5" /> 다음 글
              </span>
              <span className="mt-1 block line-clamp-2 text-body-md font-bold text-ink group-hover:text-primary-strong">
                {newer.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {older && (
            <Link
              href={`/reports/${older.slug}`}
              className="group rounded-xl border border-line/70 bg-card p-3.5 text-right transition hover:border-primary/40"
            >
              <span className="flex items-center justify-end gap-1 text-label-sm text-ink-soft">
                이전 글 <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="mt-1 block line-clamp-2 text-body-md font-bold text-ink group-hover:text-primary-strong">
                {older.title}
              </span>
            </Link>
          )}
        </nav>
      )}

      {/* 관련 글 */}
      {related.length > 0 && (
        <section className="mt-8">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-title-md font-bold text-ink">관련 글</h2>
            <Link href="/reports" className="text-label-md font-bold text-primary-strong hover:underline">
              전체 리포트
            </Link>
          </div>
          <ul className="grid gap-2 sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/reports/${r.slug}`}
                  className="group flex h-full flex-col gap-1 rounded-xl border border-line/70 bg-card p-3 transition hover:-translate-y-0.5 hover:border-primary/40"
                >
                  {r.tag && <span className="chip w-fit">{r.tag}</span>}
                  <span className="line-clamp-2 text-body-md font-bold leading-snug text-ink group-hover:text-primary-strong">
                    {r.title}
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

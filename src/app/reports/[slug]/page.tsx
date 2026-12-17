import type { Metadata } from "next";

import { getPublicReport, getReports } from "@/lib/queries";
import { ReportDetailView } from "@/views/report-detail-view";
import { pageAlternates } from "@/lib/i18n";
import { jsonLdText, reportStructuredData } from "@/lib/seo/reports";

export const revalidate = 1800; // 본문 수정은 관리자 액션이 revalidatePath 로 즉시 반영

/** 발행된 글은 빌드 때 미리 만든다(요청 첫 방문도 HIT). 새 글은 on-demand 생성. */
export async function generateStaticParams() {
  const reports = await getReports();
  return reports.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const report = await getPublicReport(params.slug);
  if (!report) return { title: "리포트" };
  return {
    title: report.title,
    description: report.excerpt ?? undefined,
    openGraph: report.cover_image_url ? { images: [report.cover_image_url] } : undefined,
    alternates: pageAlternates(`/reports/${params.slug}`),
  };
}

export default async function ReportDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  // 본문은 ReportDetailView 가 다시 읽지만, 구조화 데이터(제목·날짜·작성자·표지)는
  // 서버 HTML 에 그대로 있어야 크롤러가 본다. ISR 캐시(1800초) 안이라 조회는 한 번 더
  // 나가도 첫 방문 비용이 아니다.
  const report = await getPublicReport(params.slug);

  return (
    <>
      {report && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdText(reportStructuredData(report, "ko")) }}
        />
      )}
      <ReportDetailView slug={params.slug} lang="ko" />
    </>
  );
}

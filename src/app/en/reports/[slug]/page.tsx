import type { Metadata } from "next";

import { getPublicReport, getReports } from "@/lib/queries";
import { ReportDetailView } from "@/views/report-detail-view";
import { pageMeta } from "@/lib/seo/meta";
import { reportExcerpt, reportTitle } from "@/lib/i18n/reports";
import { jsonLdText, reportStructuredData } from "@/lib/seo/reports";

export const revalidate = 1800;

export async function generateStaticParams() {
  const reports = await getReports();
  return reports.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const report = await getPublicReport(params.slug);
  if (!report) return { title: "Report" };
  const title = reportTitle(report, "en");
  return pageMeta({
    path: `/reports/${params.slug}`,
    lang: "en",
    title,
    description: reportExcerpt(report, "en") ?? `${title}. Riftbound report from RIBA.GG.`,
    type: "article",
    images: report.cover_image_url ? [report.cover_image_url] : undefined,
  });
}

export default async function EnReportDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const report = await getPublicReport(params.slug);

  return (
    <>
      {report && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdText(reportStructuredData(report, "en")) }}
        />
      )}
      <ReportDetailView slug={params.slug} lang="en" />
    </>
  );
}

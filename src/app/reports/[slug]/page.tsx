import type { Metadata } from "next";

import { getPublicReport, getReports } from "@/lib/queries";
import { ReportDetailView } from "@/views/report-detail-view";
import { pageAlternates } from "@/lib/i18n";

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
  return <ReportDetailView slug={params.slug} lang="ko" />;
}

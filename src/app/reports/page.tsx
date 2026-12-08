import { Suspense } from "react";
import type { Metadata } from "next";

import { PageHeading } from "@/components/ui/page-heading";
import { ReportsBrowser } from "@/components/reports/reports-browser";
import { getReports } from "@/lib/queries";

export const metadata: Metadata = { title: "리포트", alternates: { canonical: "/reports" } };
export const revalidate = 1800; // 발행·수정은 관리자 액션이 revalidatePath 로 즉시 반영

export default async function ReportsListPage() {
  const reports = await getReports();

  return (
    <div>
      <PageHeading title="리포트" description="메타 분석 · 대회 후기 · 카드 리뷰 — 직접 플레이한 기록과 데이터로 씁니다." />

      <div className="mt-5">
        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded-2xl border border-line bg-subcanvas/40" aria-hidden />
          }
        >
          <ReportsBrowser
            reports={reports.map((r) => ({
              id: r.id,
              slug: r.slug,
              title: r.title,
              excerpt: r.excerpt,
              tag: r.tag,
              published_at: r.published_at,
              view_count: r.view_count,
              cover_image_url: r.cover_image_url,
              authorName: r.author?.username ?? "리바지지",
            }))}
          />
        </Suspense>
      </div>
    </div>
  );
}

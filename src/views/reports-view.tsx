import { Suspense } from "react";

import { PageHeading } from "@/components/ui/page-heading";
import { ReportsBrowser } from "@/components/reports/reports-browser";
import { getReports } from "@/lib/queries";
import { pick, type Lang } from "@/lib/i18n";

export async function ReportsView({ lang }: { lang: Lang }) {
  const reports = await getReports();

  return (
    <div>
      <PageHeading
        title={pick(lang, "리포트", "Reports")}
        description={pick(
          lang,
          "메타 분석, 대회 후기, 카드 리뷰를 직접 플레이한 기록과 데이터로 씁니다.",
          "Meta analysis, event recaps and card reviews, written from games we actually played.",
        )}
      />

      <div className="mt-3">
        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded-lg border border-outline-variant bg-surface-container-lowest" aria-hidden />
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
              authorName: r.author?.username ?? "RIBA.GG",
            }))}
          />
        </Suspense>
      </div>
    </div>
  );
}

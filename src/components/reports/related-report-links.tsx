import Link from "next/link";
import { FileText } from "lucide-react";

import { pick, type Lang } from "@/lib/i18n";
import { reportHref, reportLabel, type RelatedReport } from "@/lib/reports/related";
import { cn } from "@/lib/utils";

/**
 * "관련 리포트 · 룬 12장 배분 · 전장 3칸 고르기" 한 줄.
 *
 * 홈의 보조 도구 줄과 같은 톤(테두리 없는 텍스트 링크, 가운뎃점 구분)으로 둬서
 * 도구 화면 안에서 리포트가 튀지 않게 한다. 그라데이션·카드 없이 한 줄만 쓴다.
 */
export function RelatedReportLinks({
  lang,
  links,
  label,
  className,
}: {
  lang: Lang;
  links: RelatedReport[];
  label?: string;
  className?: string;
}) {
  if (links.length === 0) return null;

  return (
    <nav
      aria-label={label ?? pick(lang, "관련 리포트", "Related reports")}
      className={cn("flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[11.5px]", className)}
    >
      <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-outline">
        <FileText className="h-3 w-3" aria-hidden />
        {label ?? pick(lang, "관련 리포트", "Related reports")}
      </span>
      {links.map((r, i) => (
        <span key={r.slug} className="inline-flex items-center">
          {i > 0 && (
            <span className="mx-1 text-outline-variant" aria-hidden>
              ·
            </span>
          )}
          <Link
            href={reportHref(r, lang)}
            className="font-medium text-on-surface-variant underline-offset-2 transition hover:text-primary hover:underline"
          >
            {reportLabel(r, lang)}
          </Link>
        </span>
      ))}
    </nav>
  );
}

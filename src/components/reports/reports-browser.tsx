"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Eye } from "lucide-react";

import { fmtKstDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n/use-lang";
import { reportExcerpt, reportNeedsKoreanNotice, reportTag, reportTitle } from "@/lib/i18n/reports";
import { shouldShowViewCount } from "@/lib/reports/views";

export type ReportCard = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  tag: string | null;
  published_at: string | null;
  view_count: number;
  cover_image_url: string | null;
  authorName: string;
};

/**
 * /reports 목록 (클라이언트).
 *
 * 페이지는 정적(ISR)이고 태그 필터만 브라우저에서 처리한다. 표지 이미지가 없는 글이
 * 대부분이라 첫 글만 크게, 나머지는 한 줄씩 훑을 수 있는 목록으로 둔다 — 한 행에
 * [카테고리][제목][한 줄 요약] 과 날짜·조회수만. /en 에서는 slug 별 영문 제목·요약을
 * 붙여 한국어 제목이 새지 않게 한다.
 */
export function ReportsBrowser({ reports }: { reports: ReportCard[] }) {
  const lang = useLang();
  const en = lang === "en";
  const [tag, setTag] = useState<string | null>(null);

  // ?tag= 는 마운트 후에 읽는다. useSearchParams 를 쓰면 이 목록이 CSR 로 밀려
  // 정적 페이지의 HTML 에 글이 하나도 안 들어가(SEO·첫 페인트 손실).
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tag");
    if (t) setTag(t);
  }, []);

  const tags = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of reports) if (r.tag) m.set(r.tag, (m.get(r.tag) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [reports]);

  const shown = tag ? reports.filter((r) => r.tag === tag) : reports;

  const pick = (next: string | null) => {
    setTag(next);
    const base = en ? "/en/reports" : "/reports";
    const url = next ? `${base}?tag=${encodeURIComponent(next)}` : base;
    window.history.replaceState(null, "", url);
  };

  if (reports.length === 0) {
    return (
      <p className="rounded-lg border border-outline-variant bg-surface-container-lowest p-10 text-center text-body-md text-on-surface-variant">
        {en ? "No reports have been published yet." : "아직 발행된 리포트가 없습니다."}
      </p>
    );
  }

  const [lead, ...rest] = shown;

  return (
    <div className="flex flex-col gap-3">
      {tags.length > 1 && (
        <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Chip on={tag === null} onClick={() => pick(null)}>
            {en ? "All" : "전체"} <ChipCount on>{reports.length}</ChipCount>
          </Chip>
          {tags.map(([name, n]) => (
            <Chip key={name} on={tag === name} onClick={() => pick(tag === name ? null : name)}>
              {reportTag(name, lang)} <ChipCount on={tag === name}>{n}</ChipCount>
            </Chip>
          ))}
        </div>
      )}

      {!lead ? (
        <p className="rounded-lg border border-outline-variant bg-surface-container-lowest p-10 text-center text-body-md text-on-surface-variant">
          {en ? "No posts with this tag." : "해당 태그의 글이 없습니다."}
        </p>
      ) : (
        <>
          {/* 최신 글 — 대표 카드. 표지 이미지가 있을 때만 이미지를 쓴다. */}
          <Link
            href={`${en ? "/en" : ""}/reports/${lead.slug}`}
            className="group grid overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest transition hover:border-primary/40 sm:grid-cols-[minmax(0,1fr)_240px]"
          >
            <div className="flex flex-col gap-2 p-4 sm:p-5">
              <div className="flex items-center gap-2">
                {reportTag(lead.tag, lang) && <span className="chip">{reportTag(lead.tag, lang)}</span>}
                {lead.published_at && (
                  <time className="text-[11px] tabular-nums text-on-surface-variant" dateTime={lead.published_at}>
                    {fmtKstDate(lead.published_at)}
                  </time>
                )}
              </div>
              <h2 className="text-headline-sm font-bold leading-snug text-on-surface group-hover:text-primary">
                {reportTitle(lead, lang)}
              </h2>
              {reportExcerpt(lead, lang) && (
                <p className="line-clamp-2 text-body-md leading-relaxed text-on-surface-variant">
                  {reportExcerpt(lead, lang)}
                </p>
              )}
              {reportNeedsKoreanNotice(lead, lang) && (
                <p className="text-[11px] text-outline">Full text is in Korean.</p>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-[11px] text-on-surface-variant">
                <span className="font-semibold text-on-surface">{lead.authorName}</span>
                {shouldShowViewCount(lead.view_count) && (
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" /> {lead.view_count}
                  </span>
                )}
                <span className="ml-auto inline-flex items-center gap-0.5 font-semibold text-primary">
                  {en ? "Read" : "읽기"} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>
            {lead.cover_image_url && (
              <div className="relative order-first aspect-[16/9] border-b border-outline-variant bg-surface-container sm:order-last sm:aspect-auto sm:border-b-0 sm:border-l">
                <Image
                  src={lead.cover_image_url}
                  alt=""
                  fill
                  sizes="(max-width:640px) 100vw, 240px"
                  className="object-cover object-left"
                />
              </div>
            )}
          </Link>

          {rest.length > 0 && (
            <ul className="divide-y divide-outline-variant/70 overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
              {rest.map((r) => {
                const t = reportTag(r.tag, lang);
                const excerpt = reportExcerpt(r, lang);
                return (
                  <li key={r.id}>
                    <Link
                      href={`${en ? "/en" : ""}/reports/${r.slug}`}
                      className="group flex items-center gap-3 px-4 py-2.5 transition hover:bg-surface-container-low"
                    >
                      {r.cover_image_url && (
                        <span className="relative hidden h-[46px] w-[74px] shrink-0 overflow-hidden rounded bg-surface-container sm:block">
                          <Image src={r.cover_image_url} alt="" fill sizes="74px" className="object-cover" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start gap-2 sm:items-center">
                          {t && (
                            <span className="mt-px inline-flex shrink-0 items-center rounded bg-surface-container px-1.5 py-[3px] text-[10.5px] font-semibold leading-none text-ink-soft sm:mt-0">
                              {t}
                            </span>
                          )}
                          <span className="min-w-0 flex-1 text-[14.5px] font-semibold leading-snug text-ink line-clamp-2 group-hover:text-primary-strong sm:line-clamp-1">
                            {reportTitle(r, lang)}
                          </span>
                        </span>
                        {excerpt && (
                          <span className="mt-1 block truncate text-[12px] leading-[18px] text-on-surface-variant">
                            {excerpt}
                          </span>
                        )}
                        <span className="mt-1 block text-[11px] tabular-nums text-outline sm:hidden">
                          {r.published_at ? fmtKstDate(r.published_at) : ""}
                          {shouldShowViewCount(r.view_count) ? ` · 조회 ${r.view_count}` : ""}
                        </span>
                      </span>
                      <span className="hidden w-[62px] shrink-0 flex-col items-end gap-0.5 text-[11px] tabular-nums text-outline sm:flex">
                        {r.published_at && (
                          <time dateTime={r.published_at}>{fmtKstDate(r.published_at)}</time>
                        )}
                        {shouldShowViewCount(r.view_count) && (
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3 w-3" /> {r.view_count}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "shrink-0 rounded border px-2 py-1 text-[12px] transition",
        on
          ? "border-primary bg-primary font-semibold text-white"
          : "border-outline-variant bg-surface-container-lowest font-medium text-on-surface-variant hover:border-ink/30 hover:text-on-surface",
      )}
    >
      {children}
    </button>
  );
}

function ChipCount({ on, children }: { on: boolean; children: React.ReactNode }) {
  return <span className={cn("ml-0.5 tabular-nums", on ? "text-white/80" : "text-ink-soft/60")}>{children}</span>;
}

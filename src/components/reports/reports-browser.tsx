"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Newspaper } from "lucide-react";

import { fmtKstDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n/use-lang";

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
 * 페이지는 정적(ISR)이고 태그 필터만 브라우저에서 처리한다 — 서버에서 searchParams 를
 * 읽으면 /reports 가 매 요청 동적 렌더로 떨어진다(지금까지 HIT 이던 페이지).
 * 표지 이미지가 없는 글이 대부분이라, 예전처럼 모든 카드에 aspect-[16/9] 빈 박스를
 * 그리지 않고 **첫 글만 크게 + 나머지는 글 중심 목록**으로 바꿨다.
 */
export function ReportsBrowser({ reports }: { reports: ReportCard[] }) {
  const lang = useLang();
  const en = lang === "en";
  const [tag, setTag] = useState<string | null>(null);

  // ?tag= 는 마운트 후에 읽는다. useSearchParams 를 쓰면 이 목록이 CSR 로 밀려
  // 정적 페이지의 HTML 에 글이 하나도 안 들어가(SEO·첫 페인트 손실) — 라이브 확인에서 발견.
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
      <p className="rounded-2xl border border-line bg-card p-10 text-center text-body-md text-ink-soft">
        {en ? "No reports have been published yet." : "아직 발행된 리포트가 없습니다."}
      </p>
    );
  }

  const [lead, ...rest] = shown;

  return (
    <div className="flex flex-col gap-5">
      {tags.length > 1 && (
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Chip on={tag === null} onClick={() => pick(null)}>
            {en ? "All" : "전체"} {reports.length}
          </Chip>
          {tags.map(([name, n]) => (
            <Chip key={name} on={tag === name} onClick={() => pick(tag === name ? null : name)}>
              {name} {n}
            </Chip>
          ))}
        </div>
      )}

      {!lead ? (
        <p className="rounded-2xl border border-line bg-card p-10 text-center text-body-md text-ink-soft">
          {en ? "No posts with this tag." : "해당 태그의 글이 없습니다."}
        </p>
      ) : (
        <>
          {/* 최신 글 — 큰 카드. 표지 이미지가 있을 때만 이미지를 쓴다. */}
          <Link
            href={`${en ? "/en" : ""}/reports/${lead.slug}`}
            className="group grid overflow-hidden rounded-2xl border border-line/80 bg-card transition hover:border-primary/50 hover:shadow-e2 sm:grid-cols-[minmax(0,1fr)_260px]"
          >
            <div className="flex flex-col gap-2.5 p-5 sm:p-6">
              <div className="flex items-center gap-2">
                {lead.tag && <span className="chip">{lead.tag}</span>}
                <span className="text-label-sm font-bold uppercase tracking-wide text-primary-strong">
                  {en ? "Latest report" : "최신 리포트"}
                </span>
              </div>
              <h2 className="font-display text-headline-sm font-bold leading-snug text-ink group-hover:text-primary-strong">
                {lead.title}
              </h2>
              {lead.excerpt && (
                <p className="line-clamp-3 text-body-md leading-relaxed text-ink-soft">{lead.excerpt}</p>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-body-sm text-ink-soft">
                <span className="font-semibold text-ink">{lead.authorName}</span>
                {lead.published_at && <time dateTime={lead.published_at}>{fmtKstDate(lead.published_at)}</time>}
                <span>· {en ? "views" : "조회"} {lead.view_count}</span>
                <span className="ml-auto inline-flex items-center gap-1 font-bold text-primary-strong">
                  {en ? "Read" : "읽기"} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>
            {lead.cover_image_url && (
              <div className="relative order-first aspect-[16/9] bg-subcanvas sm:order-last sm:aspect-auto">
                <Image
                  src={lead.cover_image_url}
                  alt=""
                  fill
                  sizes="(max-width:640px) 100vw, 260px"
                  className="object-cover"
                />
              </div>
            )}
          </Link>

          {rest.length > 0 && (
            <ul className="divide-y divide-line/50 overflow-hidden rounded-2xl border border-line/80 bg-card">
              {rest.map((r) => (
                <li key={r.id}>
                  <Link href={`${en ? "/en" : ""}/reports/${r.slug}`} className="group flex items-start gap-3 p-4 transition hover:bg-subcanvas/50">
                    {r.cover_image_url && (
                      <span className="relative hidden h-[54px] w-24 shrink-0 overflow-hidden rounded-lg bg-subcanvas sm:block">
                        <Image src={r.cover_image_url} alt="" fill sizes="96px" className="object-cover" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        {r.tag && <span className="chip">{r.tag}</span>}
                        {r.published_at && (
                          <time className="text-label-sm text-ink-soft" dateTime={r.published_at}>
                            {fmtKstDate(r.published_at)}
                          </time>
                        )}
                      </span>
                      <span className="mt-1 block text-title-md font-bold leading-snug text-ink group-hover:text-primary-strong">
                        {r.title}
                      </span>
                      {r.excerpt && (
                        <span className="mt-0.5 line-clamp-2 block text-body-sm leading-relaxed text-ink-soft">
                          {r.excerpt}
                        </span>
                      )}
                    </span>
                    <span className="hidden shrink-0 items-center gap-1 self-center text-label-sm text-ink-soft sm:flex">
                      <Newspaper className="h-3.5 w-3.5" /> {en ? "views" : "조회"} {r.view_count}
                    </span>
                  </Link>
                </li>
              ))}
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
      className={cn(
        "shrink-0 rounded-full border px-3 py-1.5 text-label-sm font-bold transition",
        on
          ? "border-primary bg-primary text-white"
          : "border-line bg-card text-ink-soft hover:border-primary/40 hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * 정보 패널 — OP.GG/U.GG 스타일의 기본 카드.
 * 흰 서피스 + 1px 보더 + 얇은 헤더 구분선. 그림자 없이 밀도로 승부한다.
 */
export function Panel({
  children,
  className,
  id,
  labelledBy,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest", className)}
    >
      {children}
    </section>
  );
}

/** 패널 헤더 — 제목 왼쪽에 짧은 블루 바, 오른쪽에 '더보기' 링크. */
export function PanelHeader({
  title,
  icon,
  href,
  linkLabel,
  hint,
  extra,
  className,
}: {
  title: string;
  icon?: React.ReactNode;
  href?: string;
  linkLabel?: string;
  hint?: React.ReactNode;
  extra?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-3 border-b border-outline-variant/80 px-3.5 py-2.5", className)}>
      <h2 className="flex min-w-0 items-center gap-1.5 text-[14px] font-bold tracking-[-0.01em] text-on-surface">
        <span className="block h-3.5 w-[3px] shrink-0 rounded-[1px] bg-primary" aria-hidden />
        {icon}
        {title}
        {hint}
      </h2>
      {(extra || href) && (
        <div className="flex shrink-0 items-center gap-2">
          {extra}
          {href && (
            <Link
              href={href}
              className="inline-flex shrink-0 items-center gap-0.5 text-[12px] font-semibold text-on-surface-variant transition hover:text-primary"
            >
              {linkLabel ?? "더보기"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

/** 패널 안의 행 구분 목록 */
export function PanelList({ children, className }: { children: React.ReactNode; className?: string }) {
  return <ul className={cn("divide-y divide-outline-variant/70", className)}>{children}</ul>;
}

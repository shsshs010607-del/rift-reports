import { cn } from "@/lib/utils";

/** 페이지 제목 — 게이밍 포털처럼 한 줄로 짧게. */
export function PageHeading({
  title,
  description,
  actions,
  className,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-4 flex flex-wrap items-end justify-between gap-3", className)}>
      <div className="min-w-0">
        <h1 className="font-display text-headline-lg font-bold tracking-[-0.02em] text-on-surface">{title}</h1>
        {description && <p className="mt-1 text-body-md text-on-surface-variant">{description}</p>}
      </div>
      {actions}
    </header>
  );
}

/** 아직 구현되지 않은 화면용 임시 표시 */
export function ComingSoon({ note }: { note?: string }) {
  return (
    <div className="grid place-items-center rounded-lg border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-20 text-center">
      <p className="font-display text-title-md text-on-surface">화면 준비 중</p>
      {note && <p className="mt-1 max-w-md text-body-sm text-on-surface-variant">{note}</p>}
    </div>
  );
}

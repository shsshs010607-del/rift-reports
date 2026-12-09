import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Props {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}

export function SectionHeader({ title, description, href, linkLabel = "전체 보기" }: Props) {
  return (
    <div className="mb-2.5 flex items-center justify-between gap-4 border-b border-outline-variant/70 pb-2">
      <div className="min-w-0">
        <h2 className="section-title">{title}</h2>
        {description && <p className="mt-0.5 text-body-sm text-on-surface-variant">{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-0.5 text-[12px] font-semibold text-on-surface-variant transition hover:text-primary"
        >
          {linkLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="grid place-items-center rounded-lg border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-10 text-center">
      <p className="text-body-md text-on-surface-variant">{message}</p>
    </div>
  );
}

import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { pick, type Lang } from "@/lib/i18n";

/** 홈 — 초보자 가이드 바로가기. 얇은 한 줄 카드. */
export function HomeBeginnerGuide({ lang }: { lang: Lang }) {
  return (
    <section className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-primary-fixed text-primary">
          <BookOpen className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-on-surface-variant">
            {pick(lang, "리프트바운드가 처음이신가요?", "New to Riftbound?")}
          </p>
          <h2 className="truncate text-[13px] font-bold text-on-surface">
            {pick(lang, "초보자 가이드", "Beginner guide")}
            <span className="ml-1.5 text-[11px] font-medium text-on-surface-variant">
              {pick(lang, "덱 56장 · 8점 승리", "56-card deck · 8 points")}
            </span>
          </h2>
        </div>
      </div>
      <Link
        href={lang === "en" ? "/en/rules" : "/rules"}
        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-outline-variant px-2.5 py-1.5 text-[12px] font-semibold text-on-surface-variant transition hover:border-primary/40 hover:text-primary"
      >
        {pick(lang, "보기", "Open")}
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  );
}

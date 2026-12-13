import { ChevronDown } from "lucide-react";

import { MISTAKES } from "@/content/beginner-guide";
import { MISTAKES_EN } from "@/content/beginner-guide-en";
import type { Lang } from "@/lib/i18n";

/** 초보자가 자주 하는 실수 — 접었다 펴는 목록. 첫 항목은 열어 둔다. */
export function CommonMistakes({ lang }: { lang: Lang }) {
  const en = lang === "en";
  const items = en ? MISTAKES_EN : MISTAKES;

  return (
    <div className="divide-y divide-outline-variant overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
      {items.map((m, i) => (
        <details key={m.title} className="group" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 transition hover:bg-surface-container-low">
            <span className="grid h-5 w-8 shrink-0 place-items-center rounded-[3px] bg-secondary-fixed text-[10px] font-extrabold text-on-secondary-fixed-variant">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="flex-1 text-body-md font-bold text-ink">{m.title}</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-ink-soft transition group-open:rotate-180" />
          </summary>
          <p className="px-4 pb-4 pl-[3.75rem] pr-8 text-body-md leading-relaxed text-ink-soft">{m.body}</p>
        </details>
      ))}
    </div>
  );
}

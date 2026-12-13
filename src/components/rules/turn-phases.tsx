"use client";

import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { TURN_PHASES } from "@/content/beginner-guide";
import { TURN_PHASES_EN } from "@/content/beginner-guide-en";
import type { Lang } from "@/lib/i18n";

/**
 * 턴 순서 — 단계 탭. 한 턴이 항상 같은 순서로 흐르는 것을 한 줄로 보여 주고,
 * 단계를 누르면 그 단계에서 실제로 하는 일이 열린다.
 */
export function TurnPhases({ lang = "ko" }: { lang?: Lang }) {
  const en = lang === "en";
  const phases = en ? TURN_PHASES_EN : TURN_PHASES;
  const [active, setActive] = useState(0);
  const current = phases[active] ?? phases[0];

  return (
    <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
      <div
        role="tablist"
        aria-label={en ? "Turn phases" : "턴 단계"}
        className="flex overflow-x-auto border-b border-outline-variant bg-surface-container-low"
      >
        {phases.map((p, i) => {
          const on = i === active;
          return (
            <button
              key={p.short}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`phase-panel-${i}`}
              id={`phase-tab-${i}`}
              onClick={() => setActive(i)}
              className={[
                "flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-left transition",
                on
                  ? "border-primary bg-surface-container-lowest text-on-surface"
                  : "border-transparent text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
              ].join(" ")}
            >
              <span
                className={[
                  "grid h-5 w-5 shrink-0 place-items-center rounded-[3px] text-[11px] font-extrabold",
                  on ? "bg-primary text-white" : "bg-surface-container-highest text-on-surface-variant",
                ].join(" ")}
              >
                {i + 1}
              </span>
              <span className="text-[13px] font-bold leading-none">{p.phase}</span>
              <span className="hidden text-[10px] font-semibold uppercase tracking-wide opacity-70 sm:inline">
                {p.short}
              </span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`phase-panel-${active}`}
        aria-labelledby={`phase-tab-${active}`}
        className="p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-display text-title-lg text-ink">{current.phase}</h4>
          <span className="text-label-sm uppercase tracking-wide text-ink-soft">{current.short}</span>
          <span
            className={[
              "rounded-[3px] px-1.5 py-0.5 text-[10px] font-extrabold",
              current.mode === "choose"
                ? "bg-secondary-fixed text-on-secondary-fixed-variant"
                : "bg-surface-container text-on-surface-variant",
            ].join(" ")}
          >
            {current.mode === "choose" ? (en ? "You decide" : "내가 고름") : en ? "Automatic" : "자동"}
          </span>
        </div>
        <p className="mt-2 text-body-md leading-relaxed text-ink-soft">{current.detail}</p>
        {current.tip && (
          <p className="mt-2.5 flex gap-1.5 border-l-2 border-primary/30 pl-2.5 text-body-sm text-primary-strong">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {current.tip}
          </p>
        )}
      </div>

      <p className="border-t border-outline-variant bg-surface-container-low px-4 py-2 text-[11px] leading-relaxed text-ink-soft">
        {en
          ? "Awaken → Beginning → Channel → Draw → Main → Ending. The same six steps, every turn."
          : "각성 → 개시 → 전개 → 뽑기 → 주요 → 종료. 매 턴 여섯 단계가 같은 순서로 돌아갑니다."}
      </p>
    </div>
  );
}

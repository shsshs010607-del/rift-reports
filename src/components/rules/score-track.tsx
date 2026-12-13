import { AlertTriangle, Check } from "lucide-react";

import { GAME_GOAL } from "@/content/beginner-guide";
import { GAME_GOAL_EN, GUIDE_UI_EN } from "@/content/beginner-guide-en";
import type { Lang } from "@/lib/i18n";

/**
 * 8점 승리 도해 — 1~7점과 마지막 1점을 나눠서 보여 준다.
 * 마지막 점수만 정복에 조건이 붙고, 점거·카드 효과에는 조건이 없다는 걸 한 카드에서 읽게 한다.
 */
export function ScoreTrack({ lang }: { lang: Lang }) {
  const en = lang === "en";
  const goal = en ? GAME_GOAL_EN : GAME_GOAL;
  const ways = goal.ways;

  return (
    <div className="overflow-hidden rounded-lg border border-white/10 bg-[#0b1220] text-white">
      <div className="px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7fa6e8]">
              {en ? "Victory score" : "승리 조건"}
            </p>
            <h4 className="mt-1 font-display text-title-lg text-white">{goal.headline}</h4>
          </div>
          <span className="rounded-[3px] border border-white/15 px-2 py-1 text-[11px] font-bold text-slate-300">
            {en ? "Duel 8 · 2v2 11" : "1대1 8점 · 2대2 11점"}
          </span>
        </div>
        <p className="mt-1.5 max-w-2xl text-[12.5px] leading-relaxed text-slate-300">{goal.detail}</p>

        {/* 점수 핍 — 8번째만 테두리로 강조. */}
        <div className="mt-4 flex items-center gap-[3px]">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} className="flex h-7 flex-1 items-center justify-center rounded-[3px] bg-[#2a4a86] text-[11px] font-bold text-[#cfe0ff]">
              {i + 1}
            </span>
          ))}
          <span className="flex h-7 flex-[1.35] items-center justify-center gap-1 rounded-[3px] border-2 border-[#f5b544] bg-[#f5b544]/15 font-display text-[12px] font-extrabold text-[#f5b544]">
            8<span className="text-[10px] font-bold">{en ? "final" : "마지막"}</span>
          </span>
        </div>
        <div className="mt-1 flex justify-between text-[10px] font-semibold text-slate-500">
          <span>{en ? "Any point source" : "어떤 방법이든 1점"}</span>
          <span>{en ? "Final point has a condition" : "마지막 점수만 조건이 다름"}</span>
        </div>
      </div>

      <div className="mt-4 grid gap-2 border-t border-white/10 px-4 py-4 sm:grid-cols-3 sm:px-5">
        {ways.map((w, i) => {
          const restricted = i === 1;
          return (
            <div key={w.label} className="rounded-md border border-white/10 bg-white/[0.04] p-3">
              <p className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold text-white">
                  {w.label}
                  {en ? "" : ` (${w.en})`}
                </span>
                <span
                  className={[
                    "inline-flex items-center gap-1 rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold",
                    restricted ? "bg-[#f5b544]/15 text-[#f5b544]" : "bg-[#34c08a]/15 text-[#5fd6a5]",
                  ].join(" ")}
                >
                  {restricted ? <AlertTriangle className="h-3 w-3" /> : <Check className="h-3 w-3" />}
                  {w.tag}
                </span>
              </p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-slate-300">{w.body}</p>
            </div>
          );
        })}
      </div>

      <div className="border-t border-white/10 bg-white/[0.03] px-4 py-4 sm:px-5">
        <p className="flex items-center gap-1.5 text-[12px] font-bold text-[#f5b544]">
          <AlertTriangle className="h-3.5 w-3.5" />
          {goal.lastPoint.title}
        </p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-slate-300">{goal.lastPoint.body}</p>
        <p className="mt-2 rounded-md border border-dashed border-white/15 px-3 py-2 text-[12px] leading-relaxed text-slate-400">
          <span className="font-bold text-slate-300">{en ? "Example. " : "예시. "}</span>
          {goal.lastPoint.example}
        </p>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{goal.note}</p>
      </div>
    </div>
  );
}

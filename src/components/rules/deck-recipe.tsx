import { Layers } from "lucide-react";

import { DECK_PARTS, DECK_RULES, DECK_TOTAL } from "@/content/beginner-guide";
import { DECK_RULES_EN, DECK_TOTAL_EN, GUIDE_UI_EN } from "@/content/beginner-guide-en";
import type { Lang } from "@/lib/i18n";

/**
 * 덱 구성 — 56장을 다섯 묶음으로. 비율이 그대로 막대 폭이 되고,
 * 아래 목록에서 각 묶음의 장수와 주의점을 읽는다.
 */
export function DeckRecipe({ lang }: { lang: Lang }) {
  const en = lang === "en";
  const total = en ? DECK_TOTAL_EN : DECK_TOTAL;
  const rules = en ? DECK_RULES_EN : DECK_RULES;
  const deckSum = DECK_PARTS.reduce((n, p) => n + p.count, 0);

  return (
    <div className="overflow-hidden rounded-lg border border-white/10 bg-[#0b1220] text-white">
      <div className="px-4 pt-4 sm:px-5 sm:pt-5">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7fa6e8]">
          <Layers className="h-3.5 w-3.5" />
          {en ? "Deck list" : "덱 구성"}
        </p>
        <p className="mt-1 text-body-sm text-slate-300">
          {en ? GUIDE_UI_EN.deckLead : "다섯 묶음이고, 묶음마다 장수가 정해져 있습니다. 이 숫자만 맞추면 덱이 완성됩니다."}
        </p>

        {/* 비율 막대 — 장수에 비례. */}
        <div className="mt-4 flex h-3 w-full gap-[2px] overflow-hidden rounded-[2px]" aria-hidden>
          {DECK_PARTS.map((p) => (
            <span
              key={p.key}
              title={`${en ? p.labelEn : p.label} ${p.count}`}
              style={{ flexGrow: p.count, backgroundColor: p.color, minWidth: p.key === "legend" || p.key === "champion" ? 6 : 0 }}
            />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-[11px] font-semibold text-slate-400">{en ? GUIDE_UI_EN.deckTotal : "합계"}</span>
          <span className="font-display text-title-lg text-white">{total.value}</span>
          <span className="w-full text-[11px] font-normal leading-relaxed text-slate-400 sm:ml-auto sm:w-auto sm:text-right">
            {total.caption}
          </span>
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-1 divide-y divide-white/10 border-t border-white/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5">
        {DECK_PARTS.map((p, i) => (
          <li
            key={p.key}
            className={[
              "flex gap-2.5 px-4 py-3 sm:px-5",
              i > 0 ? "sm:border-l sm:border-white/10" : "",
              i >= 2 ? "sm:border-t sm:border-white/10 lg:border-t-0" : "",
            ].join(" ")}
          >
            <span className="mt-1 h-2 w-2 shrink-0 rounded-[2px]" style={{ backgroundColor: p.color }} />
            <div className="min-w-0">
              <p className="flex items-baseline gap-1.5">
                <span className="text-[13px] font-bold text-white">{en ? p.labelEn : p.label}</span>
                <span className="text-[13px] font-extrabold tabular-nums text-slate-300">{p.count}</span>
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">{en ? p.noteEn : p.note}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="grid gap-3 border-t border-white/10 px-4 py-4 sm:grid-cols-[1.4fr_1fr] sm:px-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
            {en ? GUIDE_UI_EN.deckRules : "자주 걸리는 규칙"}
          </p>
          <ul className="mt-1.5 flex flex-col gap-1">
            {rules.map((r) => (
              <li key={r} className="flex gap-1.5 text-[12px] leading-relaxed text-slate-300">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#4f83f1]" />
                {r}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-2.5">
          <p className="text-[11px] font-bold text-slate-300">{en ? GUIDE_UI_EN.sideboardLabel : "사이드보드"}</p>
          <p className="mt-0.5 text-[12px] leading-relaxed text-slate-400">{total.sideboard}</p>
        </div>
      </div>

      <p className="border-t border-white/10 px-4 py-2 text-[11px] text-slate-500 sm:px-5">
        {en ? `1 + 1 + 39 + 12 + 3 = ${deckSum} cards.` : `1 + 1 + 39 + 12 + 3 = ${deckSum}장.`}
      </p>
    </div>
  );
}

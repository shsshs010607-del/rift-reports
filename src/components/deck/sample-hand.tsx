"use client";

import { useCallback, useState } from "react";
import { RotateCcw, Shuffle, Plus } from "lucide-react";

import type { ResolvedEntry } from "@/lib/types/deck";
import { type DrawState, openingDraw, mulligan, drawOne, buildLibrary } from "@/lib/deck/draw";
import { DECK_RULES, CARD_DOMAINS, CARD_TYPES } from "@/lib/constants";
import { LocalizedCard } from "@/components/cards/localized-card";
import { cn } from "@/lib/utils";
import { resolveCardText } from "@/lib/types/card";
import { useLang } from "@/lib/i18n/use-lang";

const DOMAIN_COLOR = new Map(CARD_DOMAINS.map((d) => [d.slug, d.color]));
const TYPE_LABEL = new Map(CARD_TYPES.map((t) => [t.slug, t.label]));

/**
 * 샘플 핸드 패널 — 주 덱을 섞어 4장을 뽑고 멀리건 1회.
 */
export function SampleHand({
  mainEntries,
  deckName,
}: {
  mainEntries: ResolvedEntry[];
  deckName: string;
}) {
  const lang = useLang();
  const en = lang === "en";
  const T = (ko: string, english: string) => (en ? english : ko);
  const libSize = buildLibrary(mainEntries).length;
  const [state, setState] = useState<DrawState | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const redraw = useCallback(() => {
    setState(openingDraw(mainEntries));
    setSelected(new Set());
  }, [mainEntries]);

  const toggle = (i: number) => {
    if (!state || state.mulliganed || state.hand.length > DECK_RULES.openingHand) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else if (next.size < DECK_RULES.mulliganMax) next.add(i);
      return next;
    });
  };

  const applyMulligan = () => {
    setState((s) => (s ? mulligan(s, [...selected]) : s));
    setSelected(new Set());
  };

  const drewExtra = Boolean(state && state.hand.length > DECK_RULES.openingHand);
  const mulliganLocked = Boolean(state?.mulliganed || drewExtra);
  const drawMore = () => {
    setState((s) => (s ? drawOne(s) : s));
    setSelected(new Set());
  };

  if (libSize === 0) {
    return (
      <p className="rounded-xl border-2 border-dashed border-line bg-subcanvas/40 p-8 text-center text-body-sm text-ink-soft">
        {T("주 덱에 카드를 넣으면 오프닝 핸드를 뽑을 수 있습니다.", "Add cards to the main deck to draw an opening hand.")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-label-lg font-bold text-ink">
            {T("오프닝 핸드", "Opening hand")} · {DECK_RULES.openingHand}
            {en ? "" : "장"}
          </p>
          <p className="text-label-sm text-ink-soft">
            {deckName} · {T("주 덱", "main deck")} {libSize}
            {en ? " cards" : "장"}
            {libSize < DECK_RULES.openingHand && (en ? ` (under ${DECK_RULES.openingHand})` : ` (${DECK_RULES.openingHand}장 미만)`)}
          </p>
        </div>
        <button type="button" onClick={redraw} className="btn-ghost !py-1.5 !text-label-md">
          <RotateCcw className="h-4 w-4" />
          {state ? T("새로 섞기", "Shuffle again") : T("뽑기", "Draw")}
        </button>
      </div>

      {!state ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Array.from({ length: DECK_RULES.openingHand }).map((_, i) => (
            <div key={i} className="aspect-[5/7] rounded-xl border-2 border-dashed border-line bg-subcanvas/40" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {state.hand.map((card, i) => {
              const picked = selected.has(i);
              const isExtra = i >= DECK_RULES.openingHand;
              return (
                <button
                  type="button"
                  key={`${card.id}-${i}`}
                  onClick={() => toggle(i)}
                  disabled={mulliganLocked}
                  className={cn(
                    "flex flex-col overflow-hidden rounded-xl border-2 bg-subcanvas text-left transition",
                    picked
                      ? "border-primary ring-2 ring-primary/30"
                      : isExtra
                        ? "border-emerald/50"
                        : "border-line",
                    !mulliganLocked && "hover:border-primary/50",
                  )}
                >
                  <div className="relative">
                    <LocalizedCard card={card} sizes="150px" className="!rounded-none" />
                    {typeof card.cost === "number" && (
                      <span className="absolute left-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-black/70 text-label-sm font-bold text-white">
                        {card.cost}
                      </span>
                    )}
                    <span className="absolute right-1 top-1 flex gap-0.5">
                      {card.domains.map((d) => (
                        <span
                          key={d}
                          className="h-2.5 w-2.5 rounded-full ring-1 ring-white/60"
                          style={{ backgroundColor: DOMAIN_COLOR.get(d) ?? "#999" }}
                        />
                      ))}
                    </span>
                    {picked && (
                      <span className="absolute inset-x-0 bottom-0 bg-primary/90 py-0.5 text-center text-label-sm font-bold text-white">
                        {T("교체", "Swap")}
                      </span>
                    )}
                  </div>
                  <div className="p-1.5">
                    <p className="truncate text-label-md font-semibold text-ink">
                      {resolveCardText(card, lang).name}
                    </p>
                    <p className="text-label-sm text-ink-soft">
                      {(en ? CARD_TYPES.find((t) => t.slug === card.type)?.en : TYPE_LABEL.get(card.type)) ?? card.type}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-label-sm text-ink-soft">
              {drewExtra
                ? en
                  ? `Hand ${state.hand.length} · deck ${state.library.length}`
                  : `손 ${state.hand.length}장 · 남은 덱 ${state.library.length}장`
                : state.mulliganed
                  ? en
                    ? `Mulligan done · deck ${state.library.length}`
                    : `멀리건 완료 · 남은 덱 ${state.library.length}장`
                  : selected.size > 0
                    ? en
                      ? `${selected.size} to swap`
                      : `${selected.size}장 교체 예정`
                    : T("교체할 카드 선택 (안 하고 확정하면 킵)", "Pick cards to swap (confirm with none to keep)")}
            </p>
            <div className="flex gap-1.5">
              {!mulliganLocked && (
                <button
                  type="button"
                  onClick={applyMulligan}
                  className="btn-ghost !py-1.5 !text-label-md"
                >
                  <Shuffle className="h-4 w-4" />
                  {T("멀리건 확정", "Confirm mulligan")}
                </button>
              )}
              <button
                type="button"
                onClick={drawMore}
                disabled={state.library.length === 0}
                className="btn-primary !py-1.5 !text-label-md disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />{T("한 장 더", "Draw one")}
                {state.library.length > 0 && (
                  <span className="opacity-80">({state.library.length})</span>
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

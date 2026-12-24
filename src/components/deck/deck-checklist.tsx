"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, CheckCheck, Copy, Plus, RotateCcw } from "lucide-react";

import { copyText } from "@/lib/clipboard";
import { useLang } from "@/lib/i18n/use-lang";
import { cn } from "@/lib/utils";

/**
 * 덱 체크리스트 — 덱에 필요한 카드를 한 장씩 눌러 보유 장수를 세고, 모자란 카드만
 * 모아서 복사한다. 로그인 없이 브라우저 localStorage 에만 저장한다.
 *
 * - 메타 덱(/decks): 덱 id 로 저장 — 같은 덱을 다시 열면 체크 상태가 남는다.
 * - 시뮬레이터(/sim/deck): 덱에 들어 있는 카드가 아니라 "내가 가진 카드"를 세는
 *   성격이라 레전드·챔피언 슬러그 단위로 저장한다. 카드 수량을 고쳐도 초기화되지 않는다.
 */

export interface ChecklistCard {
  /**
   * localStorage 저장 열쇠 — 목록의 한 "칸"을 가리킨다. 같은 카드가 주 덱과 사이드덱에
   * 따로 들어 있으면 서로 다른 값이어야 한다(예: "main:A4", "side:A4").
   */
  id: string;
  /** 현재 화면 언어의 카드 이름 */
  name: string;
  /** "OGN-299" 형식 카드 번호 (없으면 생략) */
  code?: string | null;
  /** 덱에 필요한 장수 */
  qty: number;
}

export interface ChecklistSection {
  id: string;
  label: string;
  labelEn: string;
  cards: ChecklistCard[];
}

const STORAGE_PREFIX = "riba.deck-checklist.v1:";

type Owned = Record<string, number>;

function loadOwned(key: string): Owned {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const out: Owned = {};
    for (const [id, v] of Object.entries(parsed as Record<string, unknown>)) {
      const n = Math.floor(Number(v));
      if (Number.isFinite(n) && n > 0) out[id] = n;
    }
    return out;
  } catch {
    return {};
  }
}

function saveOwned(key: string, owned: Owned) {
  try {
    if (Object.keys(owned).length === 0) window.localStorage.removeItem(STORAGE_PREFIX + key);
    else window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(owned));
  } catch {
    /* 저장소가 막힌 브라우저(시크릿 모드 등)는 그냥 넘어간다 */
  }
}

export function DeckChecklist({
  storageKey,
  deckName,
  sections,
  className,
}: {
  storageKey: string;
  /** 복사 목록 첫 줄에 넣을 덱 이름 (비어 있으면 생략) */
  deckName?: string;
  sections: ChecklistSection[];
  className?: string;
}) {
  const en = useLang() === "en";
  const T = (ko: string, english: string) => (en ? english : ko);

  const [owned, setOwned] = useState<Owned>({});
  const [hydratedKey, setHydratedKey] = useState<string | null>(null);
  const [missingOnly, setMissingOnly] = useState(false);
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);

  // 저장 키가 바뀌면 그 덱의 체크 상태를 다시 읽는다 (처음 열 때 포함).
  useEffect(() => {
    setOwned(loadOwned(storageKey));
    setHydratedKey(storageKey);
  }, [storageKey]);

  // 불러오기가 끝난 뒤에만 저장 — 빈 상태로 기존 저장값을 덮어쓰지 않는다.
  useEffect(() => {
    if (hydratedKey !== storageKey) return;
    saveOwned(storageKey, owned);
  }, [owned, hydratedKey, storageKey]);

  const allCards = useMemo(() => sections.flatMap((s) => s.cards), [sections]);
  const total = allCards.reduce((n, c) => n + Math.max(0, c.qty), 0);
  const ownedOf = (card: ChecklistCard) => Math.min(Math.max(0, owned[card.id] ?? 0), card.qty);
  const ownedTotal = allCards.reduce((n, c) => n + ownedOf(c), 0);
  const pct = total > 0 ? Math.round((ownedTotal / total) * 100) : 0;
  const missing = allCards.filter((c) => ownedOf(c) < c.qty);
  const isDone = ownedTotal >= total && total > 0;

  const cycle = (card: ChecklistCard) => {
    setOwned((prev) => {
      const cur = Math.min(Math.max(0, prev[card.id] ?? 0), card.qty);
      const next = cur >= card.qty ? 0 : cur + 1;
      const out = { ...prev };
      if (next === 0) delete out[card.id];
      else out[card.id] = next;
      return out;
    });
  };

  const markAll = () => {
    const out: Owned = {};
    for (const c of allCards) if (c.qty > 0) out[c.id] = c.qty;
    setOwned(out);
    setMissingOnly(false);
  };

  const resetAll = () => setOwned({});

  const copyMissing = async () => {
    if (missing.length === 0) return;
    // 같은 카드가 주 덱·사이드덱에 나뉘어 있으면 한 줄로 합쳐 "Nx 이름"만 남긴다(가게에서 부를 목록).
    const byName = new Map<string, number>();
    for (const c of missing) {
      byName.set(c.name, (byName.get(c.name) ?? 0) + (c.qty - ownedOf(c)));
    }
    const lines = [
      deckName?.trim() ? `# ${deckName.trim()}` : null,
      ...[...byName.entries()].map(([name, qty]) => `${qty}x ${name}`),
    ].filter((x): x is string => Boolean(x));
    const ok = await copyText(lines.join("\n"));
    setCopied(ok ? "ok" : "fail");
    setTimeout(() => setCopied((v) => (v === (ok ? "ok" : "fail") ? null : v)), 1600);
  };

  if (total === 0) {
    return (
      <p className={cn("text-body-sm text-ink-soft", className)}>
        {T("덱에 카드가 아직 없습니다. 덱을 짠 뒤에 체크리스트로 보유 장수를 세어 보세요.", "No cards in this deck yet. Build the deck first, then track what you own here.")}
      </p>
    );
  }

  // 섹션 진행 숫자는 필터와 무관하게 전체 기준으로 보여 준다(필터는 보이는 줄만 줄인다).
  const visibleSections = sections
    .map((sec) => ({
      ...sec,
      cards: missingOnly ? sec.cards.filter((c) => ownedOf(c) < c.qty) : sec.cards,
    }))
    .filter((sec) => sec.cards.length > 0);

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {/* 진행률 */}
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
          <p className="text-body-sm font-bold text-ink">
            <span className="tabular-nums text-emerald">{ownedTotal}</span>
            <span className="text-ink-soft">
              {" "}
              / {total}
              {T("장 보유", " cards owned")}
            </span>
            <span className="ml-1 tabular-nums text-ink-soft">({pct}%)</span>
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={markAll}
              disabled={isDone}
              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-line bg-card px-2 py-1 text-[11px] font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden />
              {T("모두 보유", "Mark all")}
            </button>
            <button
              type="button"
              onClick={resetAll}
              disabled={ownedTotal === 0}
              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-line bg-card px-2 py-1 text-[11px] font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              {T("초기화", "Reset")}
            </button>
          </div>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={ownedTotal}
          aria-label={T("보유 진행률", "Owned progress")}
          className="h-2 w-full overflow-hidden rounded-full bg-subcanvas"
        >
          <div
            className="h-full rounded-full bg-emerald transition-[width] duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* 필터 · 복사 */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setMissingOnly((v) => !v)}
          aria-pressed={missingOnly}
          className={cn(
            "inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition",
            missingOnly
              ? "border-primary bg-primary/10 text-primary-strong"
              : "border-line bg-card text-ink-soft hover:border-primary/40 hover:text-ink",
          )}
        >
          {T(`모자란 카드만 (${missing.length})`, `Missing only (${missing.length})`)}
        </button>
        <button
          type="button"
          onClick={copyMissing}
          disabled={missing.length === 0}
          className={cn(
            "inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40",
            copied === "ok"
              ? "border-emerald/60 bg-emerald/10 text-emerald"
              : copied === "fail"
                ? "border-error/50 bg-error/10 text-error"
                : "border-line bg-card text-ink-soft hover:border-primary/40 hover:text-ink",
          )}
        >
          {copied === "ok" ? (
            <Check className="h-3.5 w-3.5" aria-hidden />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden />
          )}
          {copied === "ok"
            ? T("복사됨", "Copied")
            : copied === "fail"
              ? T("복사 실패", "Copy failed")
              : T("부족한 카드 복사", "Copy missing")}
        </button>
        <span className="sr-only" role="status" aria-live="polite">
          {copied === "ok"
            ? T("부족한 카드 목록을 복사했습니다.", "Missing cards copied.")
            : copied === "fail"
              ? T("복사하지 못했습니다. 브라우저 권한을 확인하세요.", "Copy failed. Check the browser permission.")
              : ""}
        </span>
      </div>

      {/* 카드 목록 */}
      {visibleSections.length === 0 ? (
        <p className="rounded-lg border border-emerald/30 bg-emerald/5 px-3 py-3 text-center text-body-sm font-semibold text-emerald">
          {T("모자란 카드가 없습니다. 이 덱은 전부 보유 중입니다.", "Nothing missing — you own every card in this deck.")}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {visibleSections.map((sec) => {
            const full = sections.find((s) => s.id === sec.id) ?? sec;
            const secTotal = full.cards.reduce((n, c) => n + c.qty, 0);
            const secOwned = full.cards.reduce((n, c) => n + ownedOf(c), 0);
            return (
              <div key={sec.id}>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <h4 className="text-label-md font-bold text-ink">{en ? sec.labelEn : sec.label}</h4>
                  <span className="font-mono text-[10.5px] tabular-nums text-ink-soft">
                    {secOwned}/{secTotal}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  {sec.cards.map((card) => {
                    const cur = ownedOf(card);
                    const done = cur >= card.qty;
                    const next = done ? 0 : cur + 1;
                    return (
                      <button
                        key={`${sec.id}:${card.id}`}
                        type="button"
                        onClick={() => cycle(card)}
                        title={T(
                          `${card.name} · 눌러서 보유 ${next}/${card.qty}장으로`,
                          `${card.name} · tap to set ${next}/${card.qty} owned`,
                        )}
                        aria-label={T(
                          `${card.name} ${cur}/${card.qty}장 보유, 눌러서 ${next}장으로`,
                          `${card.name} ${cur} of ${card.qty} owned, tap for ${next}`,
                        )}
                        className={cn(
                          "flex min-h-11 w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition active:scale-[0.995]",
                          done
                            ? "border-emerald/40 bg-emerald/[0.06] hover:border-emerald/60"
                            : "border-line bg-card hover:border-primary/40",
                        )}
                      >
                        <span
                          className={cn(
                            "grid h-7 w-12 shrink-0 place-items-center rounded-md border font-mono text-[11.5px] font-bold tabular-nums",
                            done
                              ? "border-emerald bg-emerald text-white"
                              : cur > 0
                                ? "border-primary/50 bg-primary/10 text-primary-strong"
                                : "border-line bg-subcanvas text-ink-soft",
                          )}
                        >
                          {cur}/{card.qty}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              "block truncate text-[13px] font-semibold leading-tight",
                              done ? "text-ink-soft" : "text-ink",
                            )}
                          >
                            {card.name}
                          </span>
                          {card.code && (
                            <span className="mt-0.5 block truncate font-mono text-[10.5px] leading-tight text-outline">
                              {card.code}
                            </span>
                          )}
                        </span>
                        {done ? (
                          <Check className="h-4 w-4 shrink-0 text-emerald" strokeWidth={3} aria-hidden />
                        ) : (
                          <Plus className="h-3.5 w-3.5 shrink-0 text-ink-soft/60" aria-hidden />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

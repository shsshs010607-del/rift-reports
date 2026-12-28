"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X, SlidersHorizontal, ChevronDown, Circle } from "lucide-react";

import { CARD_DOMAINS, CARD_RARITIES, CARD_SETS, CARD_TYPES } from "@/lib/constants";
import type { CardFacets } from "@/lib/cards/query";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n/use-lang";

const LABELS: Record<string, Record<string, string>> = {
  domain: { ...Object.fromEntries(CARD_DOMAINS.map((d) => [d.slug, d.label])), neutral: "무색" },
  type: Object.fromEntries(CARD_TYPES.map((t) => [t.slug, t.label])),
  setCode: Object.fromEntries(CARD_SETS.map((s) => [s.code, s.code])),
  rarity: Object.fromEntries(CARD_RARITIES.map((r) => [r.slug, r.label])),
};
const LABELS_EN: Record<string, Record<string, string>> = {
  domain: { ...Object.fromEntries(CARD_DOMAINS.map((d) => [d.slug, d.en])), neutral: "Colorless" },
  type: Object.fromEntries(CARD_TYPES.map((t) => [t.slug, t.en])),
  setCode: Object.fromEntries(CARD_SETS.map((s) => [s.code, s.code])),
  rarity: Object.fromEntries(CARD_RARITIES.map((r) => [r.slug, r.en])),
};
const KEY_LABEL: Record<string, string> = {
  domain: "영역",
  type: "유형",
  setCode: "확장팩",
  rarity: "희귀도",
  cost: "코스트",
};
const KEY_LABEL_EN: Record<string, string> = {
  domain: "Domain",
  type: "Type",
  setCode: "Set",
  rarity: "Rarity",
  cost: "Cost",
};
const COSTS = ["0", "1", "2", "3", "4", "5", "6", "7"];

/** 확장팩별 포인트 색 — 고르는 즉시 어느 세트인지 눈에 들어오게(라이트/다크 모두 대비 유지). */
const SET_STYLE: Record<string, { on: string; off: string }> = {
  OGN: {
    on: "border-primary bg-primary/10 text-primary-strong ring-1 ring-primary/50",
    off: "border-line bg-card text-ink hover:border-primary/40",
  },
  OGS: {
    on: "border-tertiary bg-tertiary/10 text-tertiary ring-1 ring-tertiary/50",
    off: "border-line bg-card text-ink hover:border-tertiary/40",
  },
  SFD: {
    on: "border-secondary bg-secondary/10 text-secondary ring-1 ring-secondary/50",
    off: "border-line bg-card text-ink hover:border-secondary/40",
  },
  // 3~5탄(국내 미발매·영문) — 세트별 색은 기존 토큰(primary/secondary/tertiary)과 겹치지 않게 따로 고정.
  UNL: {
    on: "border-[#8b5cf6] bg-[#8b5cf6]/10 text-[#6d28d9] ring-1 ring-[#8b5cf6]/50 dark:text-[#c4b5fd]",
    off: "border-line bg-card text-ink hover:border-[#8b5cf6]/40",
  },
  VEN: {
    on: "border-[#f43f5e] bg-[#f43f5e]/10 text-[#be123c] ring-1 ring-[#f43f5e]/50 dark:text-[#fda4af]",
    off: "border-line bg-card text-ink hover:border-[#f43f5e]/40",
  },
  RAD: {
    on: "border-[#06b6d4] bg-[#06b6d4]/10 text-[#0e7490] ring-1 ring-[#06b6d4]/50 dark:text-[#67e8f9]",
    off: "border-line bg-card text-ink hover:border-[#06b6d4]/40",
  },
};

/**
 * 카드 검색 필터 — **확장팩 → 영역 → 코스트 → 유형** 순으로, 자주 쓰는 필터를 위에 크게.
 *
 *  · 확장팩(OGN·OGS·SFD·UNL·VEN·RAD)은 접히지 않는 상단 탭 — 모바일에서도 필터를 열지 않고 바로 고른다.
 *  · 영역 색 스와치 / 코스트 곡선 / 유형은 그 아래에 그대로 노출.
 *  · 희귀도처럼 덜 쓰는 필터만 "보조 필터"로 접는다.
 *  · `facets` 로 각 옵션의 매칭 카드 수·코스트 분포를 보여줘 탐색 생산성을 높인다.
 *
 * 선택 → URL 쿼리스트링 갱신(page 리셋). /cards 의 필터 목록(클라이언트)이 그 주소를 읽어
 * 브라우저에서 거른다.
 *
 * 현재 필터 상태는 `search`(쿼리스트링)로 받는다 — useSearchParams 를 쓰면 정적 /cards 의
 * 프리렌더에서 필터판이 통째로 Suspense 폴백이 되고, 정적 HTML 에서 사라진다.
 */
export function CardFilterBar({ facets, search = "" }: { facets?: CardFacets | null; search?: string }) {
  const router = useRouter();
  const lang = useLang();
  const en = lang === "en";
  const basePath = en ? "/en/cards" : "/cards";
  const T = (ko: string, english: string) => (en ? english : ko);
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const rarityActive = Boolean(params.get("rarity"));
  const [adv, setAdv] = useState(false);
  const [openMobile, setOpenMobile] = useState(false); // 모바일에서만 접힘(데스크톱은 항상 표시)
  const [pending, startTransition] = useTransition();

  const push = (next: URLSearchParams) => {
    next.delete("page");
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
    });
  };

  // 같은 필터 안에서는 여러 값을 동시에 선택 (a,b → OR), 필터끼리는 AND.
  const valuesOf = (key: string) => (params.get(key) ?? "").split(",").filter(Boolean);

  const toggle = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    const cur = valuesOf(key);
    const list = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
    if (list.length > 0) next.set(key, list.join(","));
    else next.delete(key);
    push(next);
  };

  /** 확장팩은 한 번에 하나만 — 같은 탭을 다시 누르면 전체. */
  const pickSet = (code: string) => {
    const next = new URLSearchParams(params.toString());
    if (!code || params.get("setCode") === code) next.delete("setCode");
    else next.set("setCode", code);
    push(next);
  };

  const clearAll = () => {
    const next = new URLSearchParams();
    const q = params.get("q");
    if (q) next.set("q", q);
    push(next);
  };

  const active = (key: string, value: string) => valuesOf(key).includes(value);
  const activeChips = ["setCode", "domain", "type", "cost", "rarity"].flatMap((k) =>
    valuesOf(k).map((v) => ({ key: k, value: v })),
  );

  const costCounts = facets?.cost ?? {};
  const costMax = Math.max(1, ...COSTS.map((c) => costCounts[c] ?? 0));

  return (
    <div
      aria-busy={pending}
      className={cn("note-card p-4 pr-6 transition-opacity", pending && "opacity-70")}
    >
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-label-lg font-bold text-ink">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          {T("카드 찾기", "Card filters")}
          {activeChips.length > 0 && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-black text-white">
              {activeChips.length}
            </span>
          )}
        </p>
        <div className="flex items-center gap-2.5">
          {facets && (
            <span className="text-label-sm font-bold text-ink-soft">
              <span className="text-primary-strong">{facets.total.toLocaleString()}</span>
              {T("장 일치", " cards")}
            </span>
          )}
          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-label-sm font-bold text-ink-soft transition hover:text-error"
            >
              {T("전체 해제", "Clear all")}
            </button>
          )}
        </div>
      </div>

      {/* 확장팩 — 핵심 필터. 접지 않고 항상 맨 위에 크게. */}
      <section className="mt-4">
        <div className="mb-1.5 flex items-baseline gap-2">
          <p className="text-label-md font-bold text-ink">{T("확장팩", "Set")}</p>
          <p className="text-[11px] font-semibold text-ink-soft">
            {T("세트를 먼저 고르면 훨씬 빨라요", "Pick a set first to narrow it down")}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => pickSet("")}
            aria-pressed={!params.get("setCode")}
            className={cn(
              "flex flex-col items-start gap-0.5 rounded-xl border px-3 py-2.5 text-left transition",
              !params.get("setCode")
                ? "border-ink/70 bg-ink text-white shadow-sm"
                : "border-line bg-card text-ink hover:border-ink/40",
            )}
          >
            <span className="text-body-md font-black leading-none">{T("전체", "All")}</span>
            <span className="text-[11px] font-semibold opacity-70">
              {facets ? `${facets.total.toLocaleString()}${T("장", " cards")}` : T("모든 세트", "All sets")}
            </span>
          </button>
          {CARD_SETS.map((s) => {
            const on = params.get("setCode") === s.code;
            const n = facets?.setCode?.[s.code];
            const empty = facets != null && !on && n === 0;
            const style = SET_STYLE[s.code] ?? SET_STYLE.OGN;
            return (
              <button
                key={s.code}
                type="button"
                onClick={() => pickSet(s.code)}
                aria-pressed={on}
                disabled={empty}
                className={cn(
                  "flex flex-col items-start gap-0.5 rounded-xl border px-3 py-2.5 text-left transition",
                  on ? style.on : style.off,
                  empty && "cursor-not-allowed opacity-35",
                )}
              >
                <span className="flex w-full items-baseline justify-between gap-1">
                  <span className="text-body-md font-black leading-none">{s.code}</span>
                  {n != null && (
                    <span className={cn("text-[11px] font-bold tabular-nums", on ? "opacity-80" : "text-ink-soft")}>
                      {n}
                    </span>
                  )}
                </span>
                <span className={cn("truncate text-[11px] font-semibold", on ? "opacity-85" : "text-ink-soft")}>
                  {en ? s.name : s.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 활성 필터 요약 */}
      {activeChips.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {activeChips.map(({ key: k, value: v }) => {
            const label = k === "cost" ? v : ((en ? LABELS_EN[k] : LABELS[k])?.[v] ?? v);
            return (
              <button
                key={`${k}:${v}`}
                type="button"
                onClick={() => (k === "setCode" ? pickSet("") : toggle(k, v))}
                className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2.5 py-1.5 text-label-sm font-bold text-primary-strong transition hover:bg-primary/20"
              >
                {(en ? KEY_LABEL_EN[k] : KEY_LABEL[k]) ?? k} · {label}
                <X className="h-3 w-3" />
              </button>
            );
          })}
        </div>
      )}

      {/* 모바일에서만 접히는 나머지 필터 — 확장팩은 위에 항상 보인다. */}
      <button
        type="button"
        onClick={() => setOpenMobile((v) => !v)}
        className="mt-3 flex w-full items-center justify-between border-t border-line/60 pt-3 text-label-sm font-bold text-ink-soft transition hover:text-ink xl:pointer-events-none xl:hidden"
      >
        <span>
          {T("영역 · 코스트 · 유형 필터", "Domain · cost · type filters")} {openMobile ? T("접기", "hide") : T("열기", "show")}
        </span>
        <ChevronDown className={cn("h-4 w-4 text-ink-soft transition", openMobile && "rotate-180")} />
      </button>

      <div className={cn("mt-4 flex-col gap-4 xl:flex", openMobile ? "flex" : "hidden")}>
          {/* 영역 — 색 스와치 + 개수 */}
          <section>
            <p className="mb-2 text-label-sm font-bold uppercase tracking-wide text-ink-soft">
              {T("영역", "Domain")}
            </p>
            <div className="flex flex-wrap gap-2">
              {CARD_DOMAINS.map((d) => {
                const on = active("domain", d.slug);
                const n = facets?.domain[d.slug];
                const empty = facets != null && !on && n === 0;
                return (
                  <button
                    key={d.slug}
                    type="button"
                    onClick={() => toggle("domain", d.slug)}
                    aria-pressed={on}
                    disabled={empty}
                    className={cn(
                      "group flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 transition",
                      on ? "bg-primary/10 ring-1 ring-primary/40" : "hover:bg-subcanvas",
                      empty && "cursor-not-allowed opacity-35",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/domains/${d.slug}.svg`}
                      alt=""
                      width={36}
                      height={36}
                      className={cn(
                        "h-9 w-9 transition",
                        on
                          ? "scale-110"
                          : "opacity-55 grayscale group-hover:opacity-100 group-hover:grayscale-0",
                      )}
                    />
                    <span
                      className={cn(
                        "text-[11px] font-bold",
                        on ? "text-primary-strong" : "text-ink-soft",
                      )}
                    >
                      {en ? d.en : d.label}
                      {n != null && <span className="ml-0.5 font-normal text-ink-soft/70">{n}</span>}
                    </span>
                  </button>
                );
              })}
              {/* 무색(중립) — 영역 없는 카드만 */}
              {(() => {
                const on = active("domain", "neutral");
                const n = facets?.domain.neutral;
                const empty = facets != null && !on && n === 0;
                return (
                  <button
                    type="button"
                    onClick={() => toggle("domain", "neutral")}
                    aria-pressed={on}
                    disabled={empty}
                    className={cn(
                      "group flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 transition",
                      on ? "bg-primary/10 ring-1 ring-primary/40" : "hover:bg-subcanvas",
                      empty && "cursor-not-allowed opacity-35",
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-9 w-9 place-items-center transition",
                        on ? "scale-110" : "opacity-55 group-hover:opacity-100",
                      )}
                    >
                      <Circle
                        className="h-7 w-7 text-ink-soft"
                        strokeDasharray="3 3"
                        fill="none"
                      />
                    </span>
                    <span
                      className={cn(
                        "text-[11px] font-bold",
                        on ? "text-primary-strong" : "text-ink-soft",
                      )}
                    >
                      {T("무색", "Colorless")}
                      {n != null && <span className="ml-0.5 font-normal text-ink-soft/70">{n}</span>}
                    </span>
                  </button>
                );
              })()}
            </div>
          </section>

          {/* 코스트 — 미니 곡선 그래프 */}
          <section>
            <p className="mb-2 text-label-sm font-bold uppercase tracking-wide text-ink-soft">
              {T("코스트(에너지)", "Cost (energy)")}
              {facets && <span className="ml-1.5 font-normal normal-case">{T("· 곡선", "· curve")}</span>}
            </p>
            <div className="flex items-end gap-1.5">
              {COSTS.map((c) => {
                const on = active("cost", c);
                const n = costCounts[c] ?? 0;
                const h = facets ? Math.max(3, Math.round((n / costMax) * 40)) : 0;
                const empty = facets != null && !on && n === 0;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggle("cost", c)}
                    aria-pressed={on}
                    disabled={empty}
                    title={facets ? `${T("코스트", "Cost")} ${c} · ${n}` : `${T("코스트", "Cost")} ${c}`}
                    className={cn(
                      "flex flex-1 flex-col items-center gap-1 rounded-lg pt-1 transition",
                      empty ? "cursor-not-allowed opacity-35" : "hover:bg-subcanvas/70",
                    )}
                  >
                    {facets && (
                      <span className="flex h-[42px] w-full items-end justify-center">
                        <span
                          style={{ height: `${h}px` }}
                          className={cn(
                            "w-full max-w-[22px] rounded-t-[3px] transition-all",
                            on ? "bg-primary" : "bg-primary/25 group-hover:bg-primary/40",
                          )}
                        />
                      </span>
                    )}
                    <span
                      className={cn(
                        "grid h-8 w-8 place-items-center rounded-lg text-body-md font-black transition",
                        on
                          ? "bg-primary text-white shadow-sm"
                          : "bg-subcanvas text-ink-soft hover:text-ink",
                      )}
                    >
                      {c}
                    </span>
                    {facets && (
                      <span className="text-[10px] tabular-nums text-ink-soft/70">{n}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          <PillGroup
            title={T("카드 타입", "Card type")}
            items={CARD_TYPES.map((t) => ({ key: t.slug, label: en ? t.en : t.label }))}
            isOn={(k) => active("type", k)}
            onPick={(k) => toggle("type", k)}
            counts={facets?.type}
          />

          {/* 보조 필터 — 희귀도만 접어 둔다 */}
          <div className="border-t border-line/60 pt-3">
            <button
              type="button"
              onClick={() => setAdv((v) => !v)}
              className="flex w-full items-center gap-1.5 text-label-md font-bold text-ink-soft transition hover:text-ink"
            >
              <ChevronDown
                className={cn("h-4 w-4 transition", (adv || rarityActive) && "rotate-180")}
              />
              {T("보조 필터", "More filters")}
              <span className="ml-1 text-label-sm font-semibold text-ink-soft/70">{T("희귀도", "Rarity")}</span>
              {rarityActive && (
                <span className="grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-black text-white">
                  ●
                </span>
              )}
            </button>

            {(adv || rarityActive) && (
              <div className="mt-3 flex flex-col gap-4">
                <PillGroup
                  title={T("희귀도", "Rarity")}
                  items={CARD_RARITIES.map((r) => ({ key: r.slug, label: en ? r.en : r.label }))}
                  isOn={(k) => active("rarity", k)}
                  onPick={(k) => toggle("rarity", k)}
                  counts={facets?.rarity}
                />
              </div>
            )}
          </div>
        </div>
    </div>
  );
}

function PillGroup({
  title,
  items,
  isOn,
  onPick,
  counts,
}: {
  title: string;
  items: { key: string; label: string }[];
  isOn: (key: string) => boolean;
  onPick: (key: string) => void;
  counts?: Record<string, number>;
}) {
  return (
    <section>
      <p className="mb-2 text-label-sm font-bold uppercase tracking-wide text-ink-soft">{title}</p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((it) => {
          const on = isOn(it.key);
          const n = counts?.[it.key];
          const empty = counts != null && !on && n === 0;
          return (
            <button
              key={it.key}
              type="button"
              onClick={() => onPick(it.key)}
              aria-pressed={on}
              disabled={empty}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-body-sm font-semibold transition",
                on
                  ? "bg-primary text-white shadow-sm"
                  : "bg-subcanvas text-ink-soft hover:bg-subcanvas/70 hover:text-ink",
                empty && "cursor-not-allowed opacity-35",
              )}
            >
              {it.label}
              {n != null && (
                <span
                  className={cn(
                    "tabular-nums",
                    on ? "text-white/75" : "text-ink-soft/60",
                  )}
                >
                  {n}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

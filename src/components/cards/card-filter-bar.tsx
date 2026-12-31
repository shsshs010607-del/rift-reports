"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Circle, X } from "lucide-react";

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

const SELECT_CLS =
  "h-8 w-full rounded-md border border-line bg-card px-2 text-body-sm text-ink focus:border-primary focus:outline-none";

/**
 * 카드 검색 필터 — 담백한 사이드바.
 *
 *  · 확장팩은 단일 선택 드롭다운 하나로 — 세트를 고르면 목록이 곧바로 좁아진다.
 *  · 영역은 작은 색 아이콘, 코스트·유형·희귀도는 조밀한 각진 태그.
 *  · `facets` 로 각 옵션의 매칭 카드 수를 보여준다.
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

  /** 확장팩은 한 번에 하나만 — 빈 값(전체)이면 쿼리를 지운다. */
  const pickSet = (code: string) => {
    const next = new URLSearchParams(params.toString());
    if (!code) next.delete("setCode");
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
  const curSet = params.get("setCode") ?? "";

  return (
    <div
      aria-busy={pending}
      className={cn("rounded-lg border border-line bg-card p-3 transition-opacity", pending && "opacity-70")}
    >
      {/* 헤더 */}
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-label-lg font-bold text-ink">{T("카드 찾기", "Card filters")}</h2>
        <div className="flex items-center gap-2 text-[11.5px] text-ink-soft">
          {facets && (
            <span>
              <b className="font-semibold tabular-nums text-ink">{facets.total.toLocaleString()}</b>
              {T("장", " cards")}
            </span>
          )}
          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="font-semibold text-primary-strong hover:underline"
            >
              {T("전체 해제", "Clear all")}
            </button>
          )}
        </div>
      </div>

      {/* 활성 필터 */}
      {activeChips.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {activeChips.map(({ key: k, value: v }) => {
            const label = k === "cost" ? v : ((en ? LABELS_EN[k] : LABELS[k])?.[v] ?? v);
            return (
              <button
                key={`${k}:${v}`}
                type="button"
                onClick={() => (k === "setCode" ? pickSet("") : toggle(k, v))}
                className="inline-flex items-center gap-1 rounded border border-primary/30 bg-primary/5 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-primary-strong transition hover:bg-primary/10"
              >
                {(en ? KEY_LABEL_EN[k] : KEY_LABEL[k]) ?? k} · {label}
                <X className="h-3 w-3" />
              </button>
            );
          })}
        </div>
      )}

      {/* 확장팩 — 단일 선택 드롭다운 */}
      <label className="mt-3 flex flex-col gap-1">
        <span className="text-[11px] font-semibold text-ink-soft">{T("확장팩", "Set")}</span>
        <select value={curSet} onChange={(e) => pickSet(e.target.value)} className={SELECT_CLS}>
          <option value="">
            {T("전체", "All")}
            {facets ? ` · ${facets.total.toLocaleString()}${T("장", " cards")}` : ""}
          </option>
          {CARD_SETS.map((s) => {
            const n = facets?.setCode?.[s.code];
            return (
              <option key={s.code} value={s.code} disabled={facets != null && (n ?? 0) === 0}>
                {s.code} {en ? s.name : s.label}
                {n != null ? ` (${n})` : ""}
              </option>
            );
          })}
        </select>
      </label>

      {/* 모바일에서만 접히는 나머지 필터 */}
      <button
        type="button"
        onClick={() => setOpenMobile((v) => !v)}
        className="mt-3 flex w-full items-center justify-between border-t border-line pt-2.5 text-[11.5px] font-semibold text-ink-soft transition hover:text-ink xl:hidden"
      >
        <span>{T("영역 · 코스트 · 유형 · 희귀도", "Domain, cost, type, rarity")}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition", openMobile && "rotate-180")} />
      </button>

      <div className={cn("mt-3 flex-col gap-3 border-t border-line pt-3 xl:flex", openMobile ? "flex" : "hidden")}>
        {/* 영역 — 작은 색 아이콘 그리드 */}
        <section>
          <p className="mb-1.5 text-[11px] font-semibold text-ink-soft">{T("영역", "Domain")}</p>
          <div className="grid grid-cols-4 gap-1">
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
                    "group flex flex-col items-center gap-0.5 rounded-md border px-1 pb-1 pt-1.5 transition",
                    on ? "border-primary/50 bg-primary/5" : "border-line bg-card hover:border-ink/25",
                    empty && "cursor-not-allowed opacity-35",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/domains/${d.slug}.svg`}
                    alt=""
                    width={24}
                    height={24}
                    className={cn(
                      "h-6 w-6 transition",
                      on ? "" : "opacity-55 grayscale group-hover:opacity-100 group-hover:grayscale-0",
                    )}
                  />
                  <span
                    className={cn(
                      "text-[10.5px] font-semibold leading-none",
                      on ? "text-primary-strong" : "text-ink-soft",
                    )}
                  >
                    {en ? d.en : d.label}
                    {n != null && <span className="ml-0.5 font-normal tabular-nums text-ink-soft/60">{n}</span>}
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
                    "group flex flex-col items-center gap-0.5 rounded-md border px-1 pb-1 pt-1.5 transition",
                    on ? "border-primary/50 bg-primary/5" : "border-line bg-card hover:border-ink/25",
                    empty && "cursor-not-allowed opacity-35",
                  )}
                >
                  <span className="grid h-6 w-6 place-items-center">
                    <Circle
                      className={cn("h-5 w-5 text-ink-soft", on ? "" : "opacity-70 group-hover:opacity-100")}
                      strokeDasharray="3 3"
                      fill="none"
                    />
                  </span>
                  <span
                    className={cn(
                      "text-[10.5px] font-semibold leading-none",
                      on ? "text-primary-strong" : "text-ink-soft",
                    )}
                  >
                    {T("무색", "Colorless")}
                    {n != null && <span className="ml-0.5 font-normal tabular-nums text-ink-soft/60">{n}</span>}
                  </span>
                </button>
              );
            })()}
          </div>
        </section>

        {/* 코스트 — 0~7 한 줄, 분포는 배경 높이로 */}
        <section>
          <p className="mb-1.5 text-[11px] font-semibold text-ink-soft">{T("코스트", "Cost")}</p>
          <div className="flex items-stretch gap-1">
            {COSTS.map((c) => {
              const on = active("cost", c);
              const n = costCounts[c] ?? 0;
              const empty = facets != null && !on && n === 0;
              const pct = facets ? Math.round((n / costMax) * 100) : 0;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggle("cost", c)}
                  aria-pressed={on}
                  disabled={empty}
                  title={facets ? `${T("코스트", "Cost")} ${c} · ${n}` : `${T("코스트", "Cost")} ${c}`}
                  className={cn(
                    "relative flex h-9 min-w-0 flex-1 flex-col items-center justify-center overflow-hidden rounded border transition",
                    on ? "border-primary bg-primary text-white" : "border-line bg-card text-ink-soft hover:border-ink/30",
                    empty && "cursor-not-allowed opacity-35",
                  )}
                >
                  {facets && !on && (
                    <span
                      aria-hidden
                      style={{ height: `${Math.max(10, pct)}%` }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 bg-primary/10"
                    />
                  )}
                  <span className="relative text-[12px] font-bold leading-none">{c}</span>
                  {facets && (
                    <span
                      className={cn(
                        "relative text-[9px] leading-tight tabular-nums",
                        on ? "text-white/80" : "text-ink-soft/60",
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

        <FilterTags title={T("카드 타입", "Card type")}>
          {CARD_TYPES.map((t) => (
            <FilterTag
              key={t.slug}
              on={active("type", t.slug)}
              count={facets?.type?.[t.slug]}
              onClick={() => toggle("type", t.slug)}
              label={en ? t.en : t.label}
            />
          ))}
        </FilterTags>

        <FilterTags title={T("희귀도", "Rarity")}>
          {CARD_RARITIES.map((r) => (
            <FilterTag
              key={r.slug}
              on={active("rarity", r.slug)}
              count={facets?.rarity?.[r.slug]}
              onClick={() => toggle("rarity", r.slug)}
              label={en ? r.en : r.label}
            />
          ))}
        </FilterTags>
      </div>
    </div>
  );
}

function FilterTags({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <p className="mb-1.5 text-[11px] font-semibold text-ink-soft">{title}</p>
      <div className="flex flex-wrap gap-1">{children}</div>
    </section>
  );
}

function FilterTag({
  on,
  count,
  onClick,
  label,
}: {
  on: boolean;
  count?: number;
  onClick: () => void;
  label: string;
}) {
  const empty = count != null && !on && count === 0;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      disabled={empty}
      className={cn(
        "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11.5px] leading-none transition",
        on
          ? "border-primary bg-primary font-semibold text-white"
          : "border-line bg-card text-ink-soft hover:border-ink/30 hover:text-ink",
        empty && "cursor-not-allowed opacity-35",
      )}
    >
      {label}
      {count != null && (
        <span className={cn("text-[10.5px] tabular-nums", on ? "text-white/80" : "text-ink-soft/60")}>{count}</span>
      )}
    </button>
  );
}

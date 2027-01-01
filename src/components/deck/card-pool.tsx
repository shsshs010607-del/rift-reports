"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus, Search, X, ChevronDown, Check } from "lucide-react";

import type { Card, CardType } from "@/lib/types/card";
import type { Deck, ResolvedDeck } from "@/lib/types/deck";
import { matchesIdentity, matchesLegendChampion, planAdd } from "@/lib/deck/deck-model";
import { CARD_DOMAINS, CARD_RARITIES, CARD_SETS, CARD_TYPES } from "@/lib/constants";
import { LocalizedCard } from "@/components/cards/localized-card";
import { cn } from "@/lib/utils";
import { resolveCardText } from "@/lib/types/card";
import { useLang } from "@/lib/i18n/use-lang";

type ApiResponse = { count: number; cards: Card[] };

export type PoolTab =
  "all" | "legend" | "champion" | "main" | "battlefield" | "rune" | "side";

const TABS: { key: PoolTab; label: string; labelEn: string; apiType?: CardType }[] = [
  { key: "all", label: "전체", labelEn: "All" },
  { key: "legend", label: "전설", labelEn: "Legend", apiType: "legend" },
  { key: "champion", label: "선발 챔피언", labelEn: "Champion", apiType: "champion" },
  { key: "main", label: "주 덱", labelEn: "Main deck" },
  { key: "battlefield", label: "전장", labelEn: "Battlefield", apiType: "battlefield" },
  { key: "rune", label: "룬", labelEn: "Runes", apiType: "rune" },
  { key: "side", label: "사이드덱", labelEn: "Side deck" },
];

const MAIN_TYPES: CardType[] = ["champion", "unit", "spell", "gear"];
// 카드 DB 가 1~5탄(1,155장)으로 늘어 타입별 최대 장수(유닛 399장)를 덮도록 올렸다.
const LIMIT = 500;
// 타입 필터가 없는 탭(전체·주 덱·사이드덱)은 전량을 받는다 — /api/cards 최대치.
const ALL_LIMIT = 2000;
const COSTS = ["0", "1", "2", "3", "4", "5", "6", "7"]; // "7" = 7 이상
const TYPE_LABEL = Object.fromEntries(CARD_TYPES.map((t) => [t.slug, t.label])) as Record<string, string>;
const RARITY_LABEL = Object.fromEntries(CARD_RARITIES.map((r) => [r.slug, r.label])) as Record<string, string>;
const DOMAIN_LABEL = Object.fromEntries(CARD_DOMAINS.map((d) => [d.slug, d.label])) as Record<string, string>;

type SortKey = "default" | "costAsc" | "costDesc" | "name";
const SORTS: { key: SortKey; label: string; labelEn: string }[] = [
  { key: "default", label: "기본", labelEn: "Default" },
  { key: "costAsc", label: "코스트 낮은순", labelEn: "Cost ↑" },
  { key: "costDesc", label: "코스트 높은순", labelEn: "Cost ↓" },
  { key: "name", label: "이름순", labelEn: "Name" },
];

type Filters = {
  domains: string[];
  sets: string[];
  costs: string[];
  types: string[];
  rarities: string[];
  powers: string[];
  keywords: string[];
  tags: string[];
};
const EMPTY_FILTERS: Filters = {
  domains: [],
  sets: [],
  costs: [],
  types: [],
  rarities: [],
  powers: [],
  keywords: [],
  tags: [],
};
const POWERS = ["1", "2", "3", "4", "5", "6", "7"]; // "7" = 7 이상

const costKey = (c: Card) => (typeof c.cost === "number" ? String(Math.min(c.cost, 7)) : null);
const powerKey = (c: Card) => (typeof c.power === "number" && c.power > 0 ? String(Math.min(c.power, 7)) : null);

// 룰 텍스트의 [키워드] 표기에서 키워드만 뽑는다. 룬 아이콘([분노 룬] 등)과 비용 기호([휴식])는 제외하고 "맹공 2" → "맹공".
const KEYWORD_SKIP = new Set(["휴식"]);
const kwCache = new WeakMap<Card, string[]>();
function keywordsOf(c: Card): string[] {
  const hit = kwCache.get(c);
  if (hit) return hit;
  const set = new Set<string>();
  for (const m of c.text.matchAll(/\[([^\]]{1,12})\]/g)) {
    const k = m[1].replace(/\s*\d+$/, "").trim();
    if (!k || KEYWORD_SKIP.has(k)) continue;
    // "[>]" · "[>>]" 같은 연결 기호는 키워드가 아니다(카드 텍스트의 문장 연결 표시).
    if (!/[A-Za-z가-힣]/.test(k)) continue;
    // 룬 아이콘([분노 룬], [Any Rune] 등)은 키워드가 아니라 비용 기호라 뺀다.
    if (k.endsWith("룬") || k.endsWith("Rune")) continue;
    set.add(k);
  }
  const arr = [...set];
  kwCache.set(c, arr);
  return arr;
}

/** skip 그룹만 빼고 나머지 필터를 적용 — 각 칩의 "선택하면 몇 장" 개수를 세기 위한 패싯 계산용. */
function passes(c: Card, f: Filters, skip?: keyof Filters, kwAll = false): boolean {
  if (skip !== "domains" && f.domains.length > 0) {
    // 무색 카드(전장 등)는 색 필터와 무관하게 항상 남긴다 (예전 API colorlessOk 동작과 동일).
    if (c.domains.length > 0 && !c.domains.some((d) => f.domains.includes(d))) return false;
  }
  if (skip !== "sets" && f.sets.length > 0 && !f.sets.includes(c.setCode)) return false;
  if (skip !== "costs" && f.costs.length > 0) {
    const k = costKey(c);
    if (k == null || !f.costs.includes(k)) return false;
  }
  if (skip !== "types" && f.types.length > 0 && !f.types.includes(c.type)) return false;
  if (skip !== "rarities" && f.rarities.length > 0 && !f.rarities.includes(c.rarity)) return false;
  if (skip !== "powers" && f.powers.length > 0) {
    const k = powerKey(c);
    if (k == null || !f.powers.includes(k)) return false;
  }
  if (skip !== "keywords" && f.keywords.length > 0) {
    const have = keywordsOf(c);
    const ok = kwAll ? f.keywords.every((k) => have.includes(k)) : have.some((k) => f.keywords.includes(k));
    if (!ok) return false;
  }
  if (skip !== "tags" && f.tags.length > 0 && !c.subtypes.some((t) => f.tags.includes(t))) return false;
  return true;
}

/**
 * 덱 빌더 좌측 — 존 탭 + 검색(/api/cards) + 카드 그리드.
 * 카드를 누르면 planAdd 규칙에 따라 전설/챔피언 슬롯 또는 해당 존으로 들어간다.
 */
export function CardPool({
  tab,
  onTabChange,
  rd,
  deck,
  onPick,
  onRemove,
  onResults,
}: {
  tab: PoolTab;
  onTabChange: (t: PoolTab) => void;
  rd: ResolvedDeck;
  deck: Deck;
  onPick: (card: Card) => void;
  onRemove: (card: Card) => void;
  onResults: (cards: Card[]) => void;
}) {
  const lang = useLang();
  const en = lang === "en";
  const T = (ko: string, english: string) => (en ? english : ko);
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortKey>("default");
  const [showAdv, setShowAdv] = useState(false);
  const [kwAll, setKwAll] = useState(false); // 키워드: false=하나라도 / true=모두 가진 카드
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [collection, setCollection] = useState<Record<string, number>>({});
  const [ownedOnly, setOwnedOnly] = useState(false);
  const [setOpen, setSetOpen] = useState(false);
  const setWrapRef = useRef<HTMLDivElement>(null);

  // 확장팩 팝오버 바깥을 누르면 닫는다.
  useEffect(() => {
    if (!setOpen) return;
    const onDown = (e: MouseEvent) => {
      if (setWrapRef.current && !setWrapRef.current.contains(e.target as Node)) setSetOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [setOpen]);

  useEffect(() => {
    fetch("/api/collection")
      .then((r) => (r.ok ? r.json() : {}))
      .then((m: Record<string, number>) => setCollection(m ?? {}))
      .catch(() => {});
  }, []);
  const hasCollection = Object.keys(collection).length > 0;

  const apiType = TABS.find((t) => t.key === tab)?.apiType;

  const isSide = tab === "side";
  const target = isSide ? "side" : "main";

  // 사이드덱 탭에선 사이드덱 장수를, 그 외엔 주 덱(+전설·챔피언 슬롯) 장수를 보여준다.
  const qtyById = useMemo(() => {
    const m = new Map<string, number>();
    if (isSide) {
      for (const e of deck.side ?? []) m.set(e.id, e.qty);
      return m;
    }
    for (const e of deck.entries) m.set(e.id, e.qty);
    if (rd.legend) m.set(rd.legend.id, (m.get(rd.legend.id) ?? 0) + 1);
    if (rd.champion) m.set(rd.champion.id, (m.get(rd.champion.id) ?? 0) + 1);
    return m;
  }, [isSide, deck.entries, deck.side, rd.legend, rd.champion]);

  const onResultsRef = useRef(onResults);
  onResultsRef.current = onResults;
  const rdRef = useRef(rd);
  rdRef.current = rd;

  useEffect(() => {
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        // 타입 필터가 없는 탭(전체·주 덱)은 전량을 받아 클라에서 색 정체성으로 거른다.
        // (limit 90 이면 수집번호 앞쪽 카드만 와서 색 하나가 통째로 빠지는 버그)
        const sp = new URLSearchParams({ limit: apiType ? String(LIMIT) : String(ALL_LIMIT) });
        // 영역·확장팩·코스트·유형·희귀도는 다중 선택 + 패싯 개수 때문에 서버가 아니라 클라에서 거른다.
        // (확장팩도 서버 쿼리 대신 클라 필터 — 탭 카드가 이미 전량(최대 2,000장) 내려온다.)
        if (q.trim()) sp.set("q", q.trim());
        if (apiType) sp.set("type", apiType);
        const res = await fetch(`/api/cards?${sp}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as ApiResponse;
        const mainLike = tab === "main" || tab === "side";
        const filtered = mainLike
          ? data.cards.filter(
              (c) => MAIN_TYPES.includes(c.type) && matchesIdentity(rdRef.current, c),
            )
          : data.cards;
        setCards(filtered);
        onResultsRef.current(data.cards);
      } catch (err) {
        if ((err as Error).name !== "AbortError")
          setError(en ? "Could not load cards." : "카드를 불러오지 못했습니다.");
      } finally {
        setLoading(false);
      }
    }, 280);
    return () => {
      ctrl.abort();
      clearTimeout(t);
    };
    // rd.legend/champion 변경 시 주 덱 색 필터 갱신
  }, [q, apiType, tab, rd.legend?.id, rd.champion?.id]);

  const idColors = rd.legend?.domains ?? rd.champion?.domains ?? [];
  const idLabels = CARD_DOMAINS.filter((d) => idColors.includes(d.slug));

  // 존 탭 규칙(+보유 필터)까지 적용한 기준 목록 — 사용자 필터·패싯 개수는 이 위에서 계산한다.
  const baseCards = useMemo(
    () =>
      cards.filter((card) => {
        if (ownedOnly && !((collection[card.id] ?? 0) > 0)) return false;
        if (tab === "all") return true;
        // "선발 챔피언" 탭은 전설과 이름이 같은 챔피언만 (지정 슬롯 전용).
        // 다른 챔피언은 "주 덱" 탭에 나온다.
        if (tab === "champion") return matchesLegendChampion(rd, card);
        if (tab === "rune") return matchesIdentity(rd, card); // 색 맞는 룬 (가득 차도 표시)
        if (planAdd(deck, rd, card, target).kind !== "blocked") return true;
        // 못 넣는 카드라도 이미 덱에 있으면(=최대 도달) 남겨서 -버튼을 받는다
        return (qtyById.get(card.id) ?? 0) > 0;
      }),
    [cards, ownedOnly, collection, tab, rd, deck, target, qtyById],
  );

  // 이 탭에서 의미 있는 필터 그룹만 노출 (룬·전장엔 코스트/희귀도 구분이 무의미).
  const showCost = tab === "all" || tab === "main" || tab === "side" || tab === "champion";
  const typeOptions: CardType[] =
    tab === "all" ? (CARD_TYPES.map((t) => t.slug) as CardType[]) : tab === "main" || tab === "side" ? MAIN_TYPES : [];

  const visibleCards = useMemo(() => {
    const list = baseCards.filter((c) => passes(c, filters, undefined, kwAll));
    if (sort === "default") return list;
    const byCost = (a: Card, b: Card) => (a.cost ?? 99) - (b.cost ?? 99);
    const sorted = [...list];
    const nm = (c: Card) => resolveCardText(c, lang).name;
    if (sort === "costAsc") sorted.sort((a, b) => byCost(a, b) || nm(a).localeCompare(nm(b)));
    else if (sort === "costDesc") sorted.sort((a, b) => -byCost(a, b) || nm(a).localeCompare(nm(b)));
    else sorted.sort((a, b) => nm(a).localeCompare(nm(b)));
    return sorted;
  }, [baseCards, filters, sort, kwAll, lang]);

  // 패싯: 다른 필터를 적용한 상태에서 각 칩을 켜면 남는 장수.
  const facets = useMemo(() => {
    const count = (skip: keyof Filters, keyOf: (c: Card) => string | null) => {
      const m: Record<string, number> = {};
      for (const c of baseCards) {
        if (!passes(c, filters, skip, kwAll)) continue;
        const k = keyOf(c);
        if (k != null) m[k] = (m[k] ?? 0) + 1;
      }
      return m;
    };
    const domainCount: Record<string, number> = {};
    for (const c of baseCards) {
      if (!passes(c, filters, "domains", kwAll)) continue;
      for (const d of c.domains) domainCount[d] = (domainCount[d] ?? 0) + 1;
    }
    const countMany = (skip: keyof Filters, keysOf: (c: Card) => string[]) => {
      const m: Record<string, number> = {};
      for (const c of baseCards) {
        if (!passes(c, filters, skip, kwAll)) continue;
        for (const k of keysOf(c)) m[k] = (m[k] ?? 0) + 1;
      }
      return m;
    };
    return {
      domains: domainCount,
      sets: count("sets", (c) => c.setCode),
      costs: count("costs", costKey),
      types: count("types", (c) => c.type),
      rarities: count("rarities", (c) => c.rarity),
      powers: count("powers", powerKey),
      keywords: countMany("keywords", keywordsOf),
      tags: countMany("tags", (c) => c.subtypes),
    };
  }, [baseCards, filters, kwAll]);

  // 키워드·지역/종족 칩 후보 — 다른 필터와 무관하게 이 탭 카드 전체에서 뽑아 칩이 깜빡이지 않게 한다.
  // 키워드는 현재 언어(한글/영문) 토큰을 먼저 — 3~5탄은 한글판이 없어 영문 키워드가 섞여 있다.
  const keywordOptions = useMemo(() => {
    const freq = topOptions(baseCards, keywordsOf, 1);
    const local = (k: string) => (en ? !/[가-힣]/.test(k) : /[가-힣]/.test(k));
    return [...freq].sort((a, b) => Number(local(b)) - Number(local(a)));
  }, [baseCards, en]);
  const tagOptions = useMemo(() => topOptions(baseCards, (c) => c.subtypes, 2), [baseCards]);
  const [showAllTags, setShowAllTags] = useState(false);
  const [showAllKeywords, setShowAllKeywords] = useState(false);
  const showPower = showCost && baseCards.some((c) => powerKey(c) != null);

  const toggleIn = (key: keyof Filters, v: string) =>
    setFilters((f) => ({ ...f, [key]: f[key].includes(v) ? f[key].filter((x) => x !== v) : [...f[key], v] }));
  const advCount =
    filters.costs.length +
    filters.types.length +
    filters.rarities.length +
    filters.powers.length +
    filters.keywords.length +
    filters.tags.length;
  const activeCount = filters.domains.length + filters.sets.length + advCount;
  const resetFilters = () => setFilters(EMPTY_FILTERS);

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-line bg-card p-3">
      {/* 존 탭 */}
      <div className="flex flex-wrap items-center gap-x-3 border-b border-line" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => onTabChange(t.key)}
            className={cn(
              "-mb-px border-b-2 px-0.5 pb-1.5 pt-0.5 text-[13.5px] transition",
              tab === t.key
                ? "border-primary font-bold text-ink"
                : "border-transparent font-semibold text-ink-soft hover:text-ink",
            )}
          >
            {en ? t.labelEn : t.label}
          </button>
        ))}
      </div>

      {/* 1줄째 — 검색 · 확장팩(다중) · 정렬 · 상세 필터 */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="relative min-w-[150px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-soft" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={T("카드명 또는 효과 검색", "Search name or text")}
            className="h-8 w-full rounded-md border border-line bg-card pl-8 pr-2 text-body-sm text-ink placeholder:text-ink-soft/60 focus:border-primary focus:outline-none"
          />
        </div>

        {/* 확장팩 — 다중 선택 팝오버 */}
        <div className="relative" ref={setWrapRef}>
          <button
            type="button"
            onClick={() => setSetOpen((v) => !v)}
            aria-expanded={setOpen}
            className={cn(
              "inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-md border px-2 text-body-sm font-semibold transition",
              filters.sets.length > 0
                ? "border-primary/50 bg-primary/5 text-primary-strong"
                : "border-line bg-card text-ink-soft hover:text-ink",
            )}
          >
            {filters.sets.length > 0 ? `${T("확장팩", "Set")} ${filters.sets.length}` : T("확장팩 전체", "All sets")}
            <ChevronDown className={cn("h-3.5 w-3.5 transition", setOpen && "rotate-180")} />
          </button>
          {setOpen && (
            <div className="absolute right-0 z-40 mt-1 w-56 rounded-md border border-line bg-card p-1 shadow-e2">
              <div className="flex items-center justify-between px-1.5 py-0.5">
                <span className="text-[11px] font-semibold text-ink-soft">{T("확장팩 (다중 선택)", "Sets (multi-select)")}</span>
                {filters.sets.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, sets: [] }))}
                    className="text-[11px] font-semibold text-primary-strong hover:underline"
                  >
                    {T("초기화", "Clear")}
                  </button>
                )}
              </div>
              <ul>
                {CARD_SETS.map((s) => {
                  const on = filters.sets.includes(s.code);
                  const n = facets.sets[s.code] ?? 0;
                  const empty = !on && n === 0;
                  return (
                    <li key={s.code}>
                      <button
                        type="button"
                        onClick={() => toggleIn("sets", s.code)}
                        disabled={empty}
                        aria-pressed={on}
                        className={cn(
                          "flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left text-[12.5px] transition",
                          on ? "bg-primary/5 font-semibold text-ink" : "text-ink-soft hover:bg-subcanvas hover:text-ink",
                          empty && "cursor-not-allowed opacity-40",
                        )}
                      >
                        <span
                          className={cn(
                            "grid h-3.5 w-3.5 shrink-0 place-items-center rounded-[3px] border",
                            on ? "border-primary bg-primary text-white" : "border-line bg-card",
                          )}
                        >
                          {on && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                        </span>
                        <span className="font-mono text-[11px] font-bold">{s.code}</span>
                        <span className="truncate">{en ? s.name : s.label}</span>
                        <span className="ml-auto text-[11px] tabular-nums text-ink-soft/70">{n}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          aria-label={T("정렬", "Sort")}
          className="h-8 rounded-md border border-line bg-card px-1.5 text-body-sm text-ink focus:border-primary focus:outline-none"
        >
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>
              {en ? s.labelEn : s.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setShowAdv((v) => !v)}
          aria-expanded={showAdv}
          className={cn(
            "inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-md border px-2 text-body-sm font-semibold transition",
            showAdv ? "border-ink/25 bg-surface-container text-ink" : "border-line bg-card text-ink-soft hover:text-ink",
          )}
        >
          {T("상세 필터", "Filters")}
          {advCount > 0 && (
            <span className="rounded-[3px] bg-primary px-1 text-[10px] font-bold leading-4 text-white tabular-nums">{advCount}</span>
          )}
          <ChevronDown className={cn("h-3.5 w-3.5 transition", showAdv && "rotate-180")} />
        </button>
      </div>

      {/* 2줄째 — 영역 아이콘 · 내 컬렉션만 · 결과 수 */}
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {CARD_DOMAINS.map((d) => {
          const on = filters.domains.includes(d.slug);
          const n = facets.domains[d.slug] ?? 0;
          const empty = !on && n === 0;
          return (
            <button
              key={d.slug}
              type="button"
              onClick={() => toggleIn("domains", d.slug)}
              aria-pressed={on}
              disabled={empty}
              title={`${en ? d.en : d.label} ${n}`}
              className={cn(
                "group inline-flex items-center gap-1 rounded-md border px-1.5 py-1 transition",
                on ? "border-primary/50 bg-primary/5" : "border-line bg-card hover:border-ink/25",
                empty && "cursor-not-allowed opacity-35",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/domains/${d.slug}.svg`}
                alt=""
                width={18}
                height={18}
                className={cn(
                  "h-[18px] w-[18px] transition",
                  on ? "" : "opacity-60 grayscale group-hover:opacity-100 group-hover:grayscale-0",
                )}
              />
              <span className={cn("text-[11px] font-semibold leading-none", on ? "text-primary-strong" : "text-ink-soft")}>
                {en ? d.en : d.label}
                <span className="ml-0.5 font-normal tabular-nums text-ink-soft/60">{n}</span>
              </span>
            </button>
          );
        })}
        {hasCollection && (
          <label className="ml-0.5 inline-flex cursor-pointer select-none items-center gap-1 text-[11.5px] font-semibold text-ink-soft">
            <input
              type="checkbox"
              checked={ownedOnly}
              onChange={(e) => setOwnedOnly(e.target.checked)}
              className="h-3.5 w-3.5 accent-primary"
            />
            {T("내 컬렉션만", "Owned only")}
          </label>
        )}
        <span className="ml-auto flex items-center gap-2 text-[11.5px] text-ink-soft">
          {idLabels.length > 0 && (
            <span className="hidden items-center gap-1 sm:inline-flex">
              {T("덱 색", "Colours")}
              {idLabels.map((d) => (
                <span key={d.slug} className="inline-flex items-center gap-1 font-semibold text-ink">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                  {en ? d.en : d.label}
                </span>
              ))}
            </span>
          )}
          <span className="tabular-nums">
            {loading
              ? T("검색 중…", "Searching…")
              : error
                ? error
                : en
                  ? `${visibleCards.length.toLocaleString("en-US")} cards`
                  : `${visibleCards.length.toLocaleString("ko-KR")}장`}
          </span>
        </span>
      </div>

      {/* 상세 필터 — 조밀한 각진 태그 */}
      {showAdv && (
        <div className="flex max-h-[320px] flex-col gap-2 overflow-y-auto rounded-md border border-line bg-surface-container-low px-2.5 py-2">
          {typeOptions.length > 1 && (
            <FilterGroup title={T("유형", "Type")}>
              {typeOptions.map((t) => {
                const on = filters.types.includes(t);
                const n = facets.types[t] ?? 0;
                return (
                  <Tag key={t} on={on} disabled={!on && n === 0} onClick={() => toggleIn("types", t)} count={n}>
                    {(en ? Object.fromEntries(CARD_TYPES.map((x) => [x.slug, x.en])) : TYPE_LABEL)[t] ?? t}
                  </Tag>
                );
              })}
            </FilterGroup>
          )}

          {showCost && (
            <FilterGroup title={T("코스트", "Cost")}>
              <div className="flex w-full items-stretch gap-1">
                {(() => {
                  const max = Math.max(1, ...COSTS.map((c) => facets.costs[c] ?? 0));
                  return COSTS.map((c) => {
                    const on = filters.costs.includes(c);
                    const n = facets.costs[c] ?? 0;
                    const empty = !on && n === 0;
                    const pct = Math.round((n / max) * 100);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleIn("costs", c)}
                        aria-pressed={on}
                        disabled={empty}
                        title={`${T("코스트", "Cost")} ${c === "7" ? "7+" : c} · ${n}`}
                        className={cn(
                          "relative flex h-8 min-w-0 flex-1 flex-col items-center justify-center overflow-hidden rounded border transition",
                          on ? "border-primary bg-primary text-white" : "border-line bg-card text-ink-soft hover:border-ink/30",
                          empty && "cursor-not-allowed opacity-35",
                        )}
                      >
                        {!on && (
                          <span
                            aria-hidden
                            style={{ height: `${Math.max(10, pct)}%` }}
                            className="pointer-events-none absolute inset-x-0 bottom-0 bg-primary/10"
                          />
                        )}
                        <span className="relative text-[12px] font-bold leading-none">{c === "7" ? "7+" : c}</span>
                        <span
                          className={cn(
                            "relative text-[9px] leading-tight tabular-nums",
                            on ? "text-white/80" : "text-ink-soft/60",
                          )}
                        >
                          {n}
                        </span>
                      </button>
                    );
                  });
                })()}
              </div>
            </FilterGroup>
          )}

          <FilterGroup title={T("희귀도", "Rarity")}>
            {CARD_RARITIES.map((r) => {
              const on = filters.rarities.includes(r.slug);
              const n = facets.rarities[r.slug] ?? 0;
              return (
                <Tag key={r.slug} on={on} disabled={!on && n === 0} onClick={() => toggleIn("rarities", r.slug)} count={n}>
                  {en ? r.en : r.label}
                </Tag>
              );
            })}
          </FilterGroup>

          {showPower && (
            <FilterGroup title={T("위력", "Might")}>
              {POWERS.map((p) => {
                const on = filters.powers.includes(p);
                const n = facets.powers[p] ?? 0;
                return (
                  <Tag key={p} on={on} disabled={!on && n === 0} onClick={() => toggleIn("powers", p)} count={n}>
                    {p === "7" ? "7+" : p}
                  </Tag>
                );
              })}
            </FilterGroup>
          )}

          {tagOptions.length > 0 && (
            <FilterGroup title={T("지역 · 종족", "Region · species")}>
              {(showAllTags ? tagOptions : tagOptions.slice(0, 8)).map((t) => {
                const on = filters.tags.includes(t);
                const n = facets.tags[t] ?? 0;
                return (
                  <Tag key={t} on={on} disabled={!on && n === 0} onClick={() => toggleIn("tags", t)} count={n}>
                    {t}
                  </Tag>
                );
              })}
              {tagOptions.length > 8 && (
                <button
                  type="button"
                  onClick={() => setShowAllTags((v) => !v)}
                  className="px-1 text-[11px] font-semibold text-primary-strong hover:underline"
                >
                  {showAllTags ? T("접기", "Collapse") : en ? `+${tagOptions.length - 8} more` : `+${tagOptions.length - 8}개`}
                </button>
              )}
            </FilterGroup>
          )}

          {keywordOptions.length > 0 && (
            <FilterGroup
              title={T("키워드", "Keyword")}
              aside={
                <span className="inline-flex overflow-hidden rounded border border-line bg-card">
                  <button
                    type="button"
                    onClick={() => setKwAll(false)}
                    aria-pressed={!kwAll}
                    className={cn(
                      "px-1.5 py-0.5 text-[10.5px] transition",
                      !kwAll ? "bg-surface-container-high font-bold text-ink" : "text-ink-soft hover:text-ink",
                    )}
                  >
                    {T("하나라도", "Any")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setKwAll(true)}
                    aria-pressed={kwAll}
                    className={cn(
                      "px-1.5 py-0.5 text-[10.5px] transition",
                      kwAll ? "bg-surface-container-high font-bold text-ink" : "text-ink-soft hover:text-ink",
                    )}
                  >
                    {T("모두 포함", "All")}
                  </button>
                </span>
              }
            >
              {(showAllKeywords ? keywordOptions : keywordOptions.slice(0, 10)).map((k) => {
                const on = filters.keywords.includes(k);
                const n = facets.keywords[k] ?? 0;
                return (
                  <Tag key={k} on={on} disabled={!on && n === 0} onClick={() => toggleIn("keywords", k)} count={n}>
                    {k}
                  </Tag>
                );
              })}
              {keywordOptions.length > 10 && (
                <button
                  type="button"
                  onClick={() => setShowAllKeywords((v) => !v)}
                  className="px-1 text-[11px] font-semibold text-primary-strong hover:underline"
                >
                  {showAllKeywords ? T("접기", "Collapse") : en ? `+${keywordOptions.length - 10} more` : `+${keywordOptions.length - 10}개`}
                </button>
              )}
            </FilterGroup>
          )}
        </div>
      )}

      {/* 활성 필터 요약 */}
      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          {filters.domains.map((d) => (
            <ActiveTag
              key={`d-${d}`}
              label={`${T("영역", "Domain")} · ${(en ? CARD_DOMAINS.find((x) => x.slug === d)?.en : DOMAIN_LABEL[d]) ?? d}`}
              onClear={() => toggleIn("domains", d)}
            />
          ))}
          {filters.sets.map((s) => {
            const set = CARD_SETS.find((x) => x.code === s);
            return (
              <ActiveTag
                key={`s-${s}`}
                label={`${T("확장팩", "Set")} · ${en ? (set?.name ?? s) : (set?.label ?? s)}`}
                onClear={() => toggleIn("sets", s)}
              />
            );
          })}
          {filters.costs.map((c) => (
            <ActiveTag
              key={`c-${c}`}
              label={`${T("코스트", "Cost")} · ${c === "7" ? "7+" : c}`}
              onClear={() => toggleIn("costs", c)}
            />
          ))}
          {filters.types.map((t) => (
            <ActiveTag
              key={`t-${t}`}
              label={`${T("유형", "Type")} · ${
                (en ? CARD_TYPES.find((x) => x.slug === t)?.en : TYPE_LABEL[t]) ?? t
              }`}
              onClear={() => toggleIn("types", t)}
            />
          ))}
          {filters.rarities.map((r) => (
            <ActiveTag
              key={`r-${r}`}
              label={`${T("희귀도", "Rarity")} · ${
                (en ? CARD_RARITIES.find((x) => x.slug === r)?.en : RARITY_LABEL[r]) ?? r
              }`}
              onClear={() => toggleIn("rarities", r)}
            />
          ))}
          {filters.powers.map((p) => (
            <ActiveTag
              key={`p-${p}`}
              label={`${T("위력", "Might")} · ${p === "7" ? "7+" : p}`}
              onClear={() => toggleIn("powers", p)}
            />
          ))}
          {filters.keywords.map((k) => (
            <ActiveTag key={`k-${k}`} label={`${T("키워드", "Keyword")} · ${k}`} onClear={() => toggleIn("keywords", k)} />
          ))}
          {filters.tags.map((t) => (
            <ActiveTag key={`g-${t}`} label={`${T("태그", "Tag")} · ${t}`} onClear={() => toggleIn("tags", t)} />
          ))}
          <button
            type="button"
            onClick={resetFilters}
            className="ml-1 text-[11px] font-semibold text-ink-soft transition hover:text-error"
          >
            {T("전체 해제", "Clear all")}
          </button>
        </div>
      )}

      {/* 결과 — 모든 카드가 동일한 -/+ 조작 (전설·선발 챔피언은 1장 제한). */}
      <ul className="grid max-h-[62vh] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
        {visibleCards.length === 0 && !loading && !error && (
          <li className="col-span-full py-8 text-center text-body-sm text-ink-soft">
            {T("조건에 맞는 카드가 없어요.", "No cards match these filters.")}
            {activeCount > 0 && (
              <button type="button" onClick={resetFilters} className="ml-1 font-bold text-primary-strong underline">
                {T("필터 해제", "Clear filters")}
              </button>
            )}
          </li>
        )}
        {visibleCards
          .map((card) => {
            const inDeck = qtyById.get(card.id) ?? 0;
            const owned = collection[card.id] ?? 0;
            const plan = planAdd(deck, rd, card, target);
            const blocked = plan.kind === "blocked";
            // 전설·챔피언 슬롯은 1장뿐 — 이미 선택돼 있으면 +는 막는다(자기 자신 중복 방지).
            const isSlot = plan.kind === "legend" || plan.kind === "champion";
            const plusDisabled = blocked || (isSlot && inDeck > 0);
            const plusTitle = blocked
              ? plan.reason
              : plan.kind === "legend"
                ? T("전설로 선택", "Set as legend")
                : plan.kind === "champion"
                  ? T("선발 챔피언으로 선택", "Set as chosen champion")
                  : plan.kind === "side"
                    ? T("사이드덱에 한 장 추가", "Add one to the side deck")
                    : T("한 장 추가", "Add one");
            return (
              <li key={card.id}>
                <div
                  className={cn(
                    "group relative overflow-hidden rounded-xl border border-line bg-subcanvas transition",
                    blocked && inDeck === 0 && "opacity-45",
                    inDeck > 0 && "border-primary/50",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onPick(card)}
                    disabled={plusDisabled}
                    title={plusTitle}
                    className="block w-full disabled:cursor-not-allowed"
                  >
                    <div className="relative">
                      <LocalizedCard
                        card={card}
                        sizes="150px"
                        className={cn(
                          "!rounded-none transition",
                          !plusDisabled && "group-hover:brightness-90",
                        )}
                      />
                      {typeof card.cost === "number" && (
                        <span className="absolute left-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-black/70 text-label-sm font-bold text-white">
                          {card.cost}
                        </span>
                      )}
                      {inDeck > 0 && (
                        <span className="absolute right-1 top-1 rounded-full bg-primary px-1.5 text-label-sm font-bold text-white">
                          ×{inDeck}
                        </span>
                      )}
                      {owned > 0 && (
                        <span className="absolute left-1 bottom-1 rounded bg-emerald/90 px-1 text-[10px] font-bold text-white">
                          {T("보유", "Owned")} {owned}
                        </span>
                      )}
                    </div>
                    <p className="truncate px-1.5 py-1 text-label-sm text-ink">
                      {resolveCardText(card, lang).name}
                    </p>
                  </button>
                  {/* 카드 이미지 위 -/+ — 모바일에서도 손가락으로 바로 넣고 뺄 수 있게 항상 노출 */}
                  <div className="pointer-events-none absolute inset-x-1 bottom-8 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onRemove(card)}
                      disabled={inDeck === 0}
                      title={T("한 장 빼기", "Remove one")}
                      className={cn(
                        "pointer-events-auto grid h-7 w-7 place-items-center rounded-full bg-black/70 text-white shadow-xs transition",
                        inDeck > 0 ? "hover:bg-error active:scale-95" : "invisible",
                      )}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onPick(card)}
                      disabled={plusDisabled}
                      title={plusTitle}
                      className={cn(
                        "pointer-events-auto grid h-7 w-7 place-items-center rounded-full bg-black/70 text-white shadow-xs transition",
                        plusDisabled ? "invisible" : "hover:bg-primary active:scale-95",
                      )}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
      </ul>
    </div>
  );
}

/** 카드들에서 값(키워드·태그)을 모아 빈도순으로. minCount 미만은 잡음이라 뺀다. */
function topOptions(cards: Card[], valuesOf: (c: Card) => string[], minCount: number): string[] {
  const m = new Map<string, number>();
  for (const c of cards) for (const v of valuesOf(c)) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()]
    .filter(([, n]) => n >= minCount)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko"))
    .map(([v]) => v);
}

function FilterGroup({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold text-ink-soft">{title}</p>
        {aside}
      </div>
      <div className="flex flex-wrap gap-1">{children}</div>
    </section>
  );
}

function Tag({
  on,
  disabled,
  onClick,
  count,
  children,
}: {
  on: boolean;
  disabled?: boolean;
  onClick: () => void;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={on}
      className={cn(
        "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11.5px] leading-none transition",
        on
          ? "border-primary bg-primary font-semibold text-white"
          : "border-line bg-card text-ink-soft hover:border-ink/30 hover:text-ink",
        disabled && "cursor-not-allowed opacity-35",
      )}
    >
      {children}
      <span className={cn("text-[10.5px] tabular-nums", on ? "text-white/80" : "text-ink-soft/60")}>{count}</span>
    </button>
  );
}

function ActiveTag({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button
      type="button"
      onClick={onClear}
      className="inline-flex items-center gap-1 rounded border border-primary/30 bg-primary/5 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-primary-strong transition hover:bg-primary/10"
    >
      {label}
      <X className="h-3 w-3" />
    </button>
  );
}

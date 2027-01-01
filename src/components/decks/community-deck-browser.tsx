"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flag,
  Heart,
  Layers,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { CARD_DOMAINS } from "@/lib/constants";
import { parseDeckCodeRefs } from "@/lib/deck/deck-code";
import { decklistName, formatDecklistImport } from "@/lib/deck/deck-text";
import { DecklistCopyButtons } from "@/components/deck/decklist-copy-buttons";
import { fmtKstDate } from "@/lib/datetime";
import {
  COMMUNITY_DECK_HIDE_THRESHOLD,
  COMMUNITY_REPORT_REASONS,
  sanitizeCommunityQuery,
  type CommunityCardInfo,
  type CommunityDeckItem,
  type CommunityDeckLegendFacet,
  type CommunityDeckListResponse,
  type CommunityDeckSort,
  type CommunityLegendInfo,
} from "@/lib/community-decks";
import type { CardDomain } from "@/lib/types/card";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type CommunityFilterState = {
  legend: string;
  domain: "" | CardDomain;
  q: string;
  sort: CommunityDeckSort;
};

const DOMAIN = Object.fromEntries(CARD_DOMAINS.map((d) => [d.slug, d]));
const shortLegend = (name: string | null) => (name ?? "").split(/[,–-]/)[0].trim() || "레전드";
const PAGE_SIZE = 12;

/**
 * 유저 덱 탭 — 공개 목록·필터(전설·영역·검색·정렬), 덱 펼쳐 보기, 덱리스트(한글/영문) 복사,
 * 시뮬레이터에서 열기, 추천(좋아요) 토글, 작성자 삭제, 타인 신고(3명 자동 숨김).
 * 목록은 /api/community-decks 에서 받고, 필터는 주소(?tab=community&…)에 반영해 공유할 수 있게 둔다.
 */
export function CommunityDeckBrowser({
  lang,
  legends,
  initialFilters,
  userId,
  authChecked,
  reloadKey,
  onRequestUpload,
}: {
  lang: Lang;
  legends: Record<string, CommunityLegendInfo>;
  initialFilters: CommunityFilterState;
  userId: string | null;
  authChecked: boolean;
  /** 부모(덱 올리기 성공 등)가 목록을 다시 불러오게 할 때 올리는 값. */
  reloadKey: number;
  onRequestUpload: () => void;
}) {
  const en = lang === "en";
  const base = en ? "/en" : "";
  const T = (ko: string, english: string) => (en ? english : ko);
  const router = useRouter();

  const [legend, setLegend] = useState(initialFilters.legend);
  const [domain, setDomain] = useState<"" | CardDomain>(initialFilters.domain);
  const [q, setQ] = useState(initialFilters.q);
  const [qInput, setQInput] = useState(initialFilters.q);
  const [sort, setSort] = useState<CommunityDeckSort>(initialFilters.sort);
  const [page, setPage] = useState(1);
  const [retryKey, setRetryKey] = useState(0);

  const [items, setItems] = useState<CommunityDeckItem[]>([]);
  const [cards, setCards] = useState<Record<string, CommunityCardInfo>>({});
  const [legendFacets, setLegendFacets] = useState<CommunityDeckLegendFacet[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [ready, setReady] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [busyId, setBusyId] = useState<string | null>(null);

  const [reportTarget, setReportTarget] = useState<CommunityDeckItem | null>(null);
  const [reportReason, setReportReason] = useState<string>(COMMUNITY_REPORT_REASONS[0]);
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const [flash, setFlash] = useState<string | null>(null);
  const notify = useCallback((msg: string) => setFlash(msg), []);
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 3200);
    return () => clearTimeout(t);
  }, [flash]);

  // 검색어 디바운스
  useEffect(() => {
    const t = setTimeout(() => {
      const next = sanitizeCommunityQuery(qInput);
      setQ((prev) => {
        if (prev !== next) setPage(1);
        return next;
      });
    }, 320);
    return () => clearTimeout(t);
  }, [qInput]);

  // 목록 불러오기 (로그인 확인이 끝난 뒤에 한 번만 — is_liked·is_owner 가 세션과 맞도록)
  useEffect(() => {
    if (!authChecked) return;
    const ac = new AbortController();
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (legend) params.set("legend", legend);
    if (domain) params.set("domain", domain);
    if (q) params.set("q", q);
    if (sort !== "latest") params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", String(PAGE_SIZE));

    fetch(`/api/community-decks?${params.toString()}`, { signal: ac.signal, cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as Partial<CommunityDeckListResponse> & { error?: string };
        if (!res.ok) throw new Error(data.error ?? "유저 덱을 불러오지 못했습니다.");
        setItems(data.items ?? []);
        setCards((prev) => ({ ...prev, ...(data.cards ?? {}) }));
        setLegendFacets(data.legendFacets ?? []);
        setTotal(data.total ?? 0);
        setHasMore(Boolean(data.hasMore));
        setReady(data.ready !== false);
      })
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "AbortError") return;
        setError(e instanceof Error ? e.message : "유저 덱을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (!ac.signal.aborted) setLoading(false);
      });

    return () => ac.abort();
  }, [authChecked, userId, legend, domain, q, sort, page, reloadKey, retryKey]);

  // 주소 동기화 (공유·뒤로가기용) — tab=community 는 항상 붙인다.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set("tab", "community");
    if (legend) params.set("legend", legend);
    else params.delete("legend");
    if (domain) params.set("domain", domain);
    else params.delete("domain");
    if (q) params.set("q", q);
    else params.delete("q");
    if (sort !== "latest") params.set("sort", sort);
    else params.delete("sort");
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  }, [legend, domain, q, sort]);

  function resetFilters() {
    setLegend("");
    setDomain("");
    setQ("");
    setQInput("");
    setSort("latest");
    setPage(1);
  }

  async function toggleLike(item: CommunityDeckItem) {
    if (busyId) return;
    if (!userId) {
      router.push(`${base}/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/community-decks/${item.id}/like`, { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { liked?: boolean; like_count?: number; error?: string };
      if (!res.ok) throw new Error(data.error ?? "추천을 처리하지 못했습니다.");
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id
            ? { ...it, is_liked: Boolean(data.liked), like_count: Number(data.like_count) || 0 }
            : it,
        ),
      );
    } catch (e) {
      notify(e instanceof Error ? e.message : "추천을 처리하지 못했습니다.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteDeck(item: CommunityDeckItem) {
    if (busyId) return;
    const ok = window.confirm(
      T(`"${item.title}" 덱을 삭제할까요? 삭제하면 되돌릴 수 없습니다.`, `Delete "${item.title}"? This cannot be undone.`),
    );
    if (!ok) return;
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/community-decks/${item.id}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "덱을 삭제하지 못했습니다.");
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      setTotal((t) => Math.max(0, t - 1));
      notify(T("덱을 삭제했습니다.", "Deck deleted."));
    } catch (e) {
      notify(e instanceof Error ? e.message : "덱을 삭제하지 못했습니다.");
    } finally {
      setBusyId(null);
    }
  }

  function openReport(item: CommunityDeckItem) {
    setReportTarget(item);
    setReportReason(COMMUNITY_REPORT_REASONS[0]);
    setReportError(null);
  }

  async function submitReport() {
    if (!reportTarget || reportBusy) return;
    setReportBusy(true);
    setReportError(null);
    try {
      const res = await fetch(`/api/community-decks/${reportTarget.id}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: reportReason }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        hidden?: boolean;
        duplicate?: boolean;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "신고를 접수하지 못했습니다.");
      if (data.hidden) {
        setItems((prev) => prev.filter((it) => it.id !== reportTarget.id));
        setTotal((t) => Math.max(0, t - 1));
        notify(T("신고가 접수되어 덱이 숨겨졌습니다.", "Reported — the deck is now hidden."));
      } else if (data.duplicate) {
        notify(T("이미 신고한 덱입니다.", "You already reported this deck."));
      } else {
        notify(T("신고가 접수되었습니다.", "Report received."));
      }
      setReportTarget(null);
    } catch (e) {
      setReportError(e instanceof Error ? e.message : "신고를 접수하지 못했습니다.");
    } finally {
      setReportBusy(false);
    }
  }

  const facetTotal = legendFacets.reduce((s, f) => s + f.count, 0);
  const filterActive = Boolean(legend || domain || q || sort !== "latest");
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const loginHref = `${base}/login?next=${encodeURIComponent(`${base}/decks?tab=community`)}`;
  const firstLoading = loading && items.length === 0;

  return (
    <div className="mt-4">
      {/* 필터 바 */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <form
            className="relative min-w-0 flex-1 basis-56"
            onSubmit={(e) => {
              e.preventDefault();
              setQ(sanitizeCommunityQuery(qInput));
              setPage(1);
            }}
            role="search"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-soft" />
            <input
              type="search"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder={T("제목·작성자·메모 검색", "Search title, author, note")}
              aria-label={T("제목·작성자·메모 검색", "Search title, author, note")}
              className="h-9 w-full rounded-full border border-line bg-card pl-9 pr-3 text-label-md text-ink placeholder:text-ink-soft/70 focus:border-primary focus:outline-none"
            />
          </form>
          <div className="flex items-center gap-1.5" role="group" aria-label={T("정렬", "Sort")}>
            <LegendChip
              on={sort === "latest"}
              onClick={() => {
                setSort("latest");
                setPage(1);
              }}
            >
              {T("최신순", "Latest")}
            </LegendChip>
            <LegendChip
              on={sort === "likes"}
              onClick={() => {
                setSort("likes");
                setPage(1);
              }}
            >
              {T("추천순", "Most liked")}
            </LegendChip>
          </div>
        </div>

        {legendFacets.length > 0 && (
          <FilterRow label={T("전설", "Legend")}>
            <LegendChip
              on={legend === ""}
              onClick={() => {
                setLegend("");
                setPage(1);
              }}
            >
              {T("전체", "All")} {facetTotal}
            </LegendChip>
            {legendFacets.map((f) => {
              const info = legends[f.code];
              const label = info ? shortLegend(en ? info.en : (info.ko ?? info.n)) : f.code;
              return (
                <LegendChip
                  key={f.code}
                  on={legend === f.code}
                  onClick={() => {
                    setLegend(legend === f.code ? "" : f.code);
                    setPage(1);
                  }}
                >
                  {label} {f.count}
                </LegendChip>
              );
            })}
          </FilterRow>
        )}

        <FilterRow label={T("영역", "Domain")}>
          <LegendChip
            on={domain === ""}
            onClick={() => {
              setDomain("");
              setPage(1);
            }}
          >
            {T("전체", "All")}
          </LegendChip>
          {CARD_DOMAINS.map((d) => (
            <LegendChip
              key={d.slug}
              on={domain === d.slug}
              onClick={() => {
                setDomain(domain === d.slug ? "" : d.slug);
                setPage(1);
              }}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
              {en ? d.en : d.label}
            </LegendChip>
          ))}
        </FilterRow>

        <span className="text-label-sm text-ink-soft">
          {firstLoading ? (
            T("불러오는 중…", "Loading…")
          ) : (
            <>
              {en ? (
                <>
                  <b className="text-ink">{total}</b> decks{q ? ` · “${q}”` : ""}
                </>
              ) : (
                <>
                  총 <b className="text-ink">{total}</b>덱{q ? ` · 「${q}」` : ""}
                </>
              )}
            </>
          )}
        </span>
      </div>

      {error ? (
        <div className="mt-4 rounded-2xl border border-error/30 bg-error-container px-4 py-8 text-center">
          <p className="text-body-md font-semibold text-on-error-container">{error}</p>
          <button
            type="button"
            onClick={() => setRetryKey((k) => k + 1)}
            className="mt-3 rounded-md border border-line bg-card px-3 py-1.5 text-label-md font-bold text-ink hover:border-primary/40"
          >
            {T("다시 불러오기", "Try again")}
          </button>
        </div>
      ) : !ready ? (
        <div className="mt-4 rounded-2xl border border-line bg-card px-6 py-14 text-center">
          <p className="text-title-md font-bold text-ink">{T("유저 덱 게시판을 준비 중입니다", "Community decks are coming soon")}</p>
          <p className="mt-1 text-body-sm text-ink-soft">{T("잠시 후 다시 확인해 주세요.", "Please check back in a moment.")}</p>
        </div>
      ) : firstLoading ? (
        <div className="mt-4 grid items-start gap-3 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-[208px] animate-pulse rounded-2xl border border-line bg-card" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-line bg-card px-6 py-14 text-center">
          <p className="text-title-md font-bold text-ink">
            {filterActive
              ? T("조건에 맞는 유저 덱이 없습니다", "No community decks match these filters")
              : T("아직 올라온 유저 덱이 없습니다", "No community decks yet")}
          </p>
          {filterActive ? (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-md border border-line px-3 py-1.5 text-label-md font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink"
            >
              {T("필터 초기화", "Clear filters")}
            </button>
          ) : (
            <div className="mt-4 flex justify-center">
              {userId ? (
                <button
                  type="button"
                  onClick={onRequestUpload}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#f59e0b] px-3 py-1.5 text-label-md font-bold text-[#1a1205] transition hover:bg-[#fbbf24]"
                >
                  <Plus className="h-4 w-4" />
                  {T("덱 올리기", "Post a deck")}
                </button>
              ) : (
                <Link
                  href={loginHref}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#f59e0b] px-3 py-1.5 text-label-md font-bold text-[#1a1205] transition hover:bg-[#fbbf24]"
                >
                  <Plus className="h-4 w-4" />
                  {T("로그인하고 덱 올리기", "Sign in and post a deck")}
                </Link>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 grid items-start gap-3 md:grid-cols-2">
          {items.map((d, i) => (
            <CommunityDeckCard
              key={d.id}
              deck={d}
              priority={i < 4}
              legends={legends}
              cards={cards}
              en={en}
              base={base}
              busy={busyId === d.id}
              onLike={() => toggleLike(d)}
              onDelete={() => deleteDeck(d)}
              onReport={() => openReport(d)}
            />
          ))}
        </div>
      )}

      {/* 페이지네이션 */}
      {!error && ready && total > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label={T("이전 페이지", "Previous page")}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-3 py-1.5 text-label-md font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            {T("이전", "Prev")}
          </button>
          <span className="text-label-md font-bold text-ink-soft">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={!hasMore}
            onClick={() => setPage((p) => p + 1)}
            aria-label={T("다음 페이지", "Next page")}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-3 py-1.5 text-label-md font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink disabled:opacity-40"
          >
            {T("다음", "Next")}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 토스트 */}
      {flash && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[95] flex justify-center px-4" role="status">
          <p className="rounded-full bg-[#0b1220] px-4 py-2 text-label-md font-bold text-white shadow-lg">{flash}</p>
        </div>
      )}

      {/* 신고 모달 */}
      {reportTarget && (
        <div
          className="fixed inset-0 z-[85] flex items-start justify-center overflow-y-auto bg-scrim/60 p-4 backdrop-blur-sm"
          onClick={() => setReportTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="community-deck-report-title"
            className="my-8 w-full max-w-sm rounded-xl border border-line bg-card shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 id="community-deck-report-title" className="text-title-md font-bold text-ink">
                {T("덱 신고", "Report deck")}
              </h2>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                aria-label={T("닫기", "Close")}
                className="grid h-8 w-8 place-items-center rounded-md text-ink-soft transition hover:bg-subcanvas hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-col gap-3 p-4">
              <p className="text-body-sm text-ink-soft">
                <strong className="font-bold text-ink">{reportTarget.title}</strong>{" "}
                {T(
                  `덱을 신고합니다. 서로 다른 사람 ${COMMUNITY_DECK_HIDE_THRESHOLD}명이 신고하면 덱이 자동으로 숨겨집니다.`,
                  `will be reported. ${COMMUNITY_DECK_HIDE_THRESHOLD} different reporters hide the deck automatically.`,
                )}
              </p>
              <div className="flex flex-col gap-1.5">
                {COMMUNITY_REPORT_REASONS.map((r) => (
                  <label
                    key={r}
                    className="flex items-center gap-2 rounded-md border border-line px-3 py-2 text-body-sm text-ink"
                  >
                    <input
                      type="radio"
                      name="community-deck-report-reason"
                      value={r}
                      checked={reportReason === r}
                      onChange={() => setReportReason(r)}
                      className="accent-[#dc2626]"
                    />
                    {r}
                  </label>
                ))}
              </div>
              {reportError && <p className="text-body-sm font-semibold text-coral">{reportError}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportTarget(null)}
                  className="rounded-md border border-line px-3 py-1.5 text-label-md font-bold text-ink-soft transition hover:text-ink"
                >
                  {T("취소", "Cancel")}
                </button>
                <button
                  type="button"
                  onClick={submitReport}
                  disabled={reportBusy}
                  className="rounded-md bg-coral px-4 py-1.5 text-label-md font-bold text-white transition hover:opacity-90 disabled:opacity-60"
                >
                  {reportBusy ? T("접수 중…", "Sending…") : T("신고하기", "Report")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="shrink-0 pt-1.5 text-label-sm font-bold text-ink-soft">{label}</span>
      <div className="relative min-w-0 flex-1">
        <div className="flex flex-wrap gap-1.5 sm:flex-nowrap sm:overflow-x-auto sm:pb-1 sm:[scrollbar-width:none] sm:[mask-image:linear-gradient(to_right,transparent,black_10px,black_calc(100%-18px),transparent)] sm:[&::-webkit-scrollbar]:hidden">
          {children}
        </div>
      </div>
    </div>
  );
}

function LegendChip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-label-sm font-bold transition",
        on
          ? "border-primary bg-primary text-white"
          : "border-line bg-card text-ink-soft hover:border-primary/40 hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function CommunityDeckCard({
  deck,
  priority,
  legends,
  cards,
  en,
  base,
  busy,
  onLike,
  onDelete,
  onReport,
}: {
  deck: CommunityDeckItem;
  priority?: boolean;
  legends: Record<string, CommunityLegendInfo>;
  cards: Record<string, CommunityCardInfo>;
  en: boolean;
  base: string;
  busy: boolean;
  onLike: () => void;
  onDelete: () => void;
  onReport: () => void;
}) {
  const T = (ko: string, english: string) => (en ? english : ko);
  const [open, setOpen] = useState(false);

  const info = legends[deck.legend_code];
  const img = info?.img ?? null;
  const legendName = info ? (en ? info.en : (info.ko ?? info.n)) : (deck.legend_name ?? deck.legend_code);

  const parsed = useMemo(() => parseDeckCodeRefs(deck.deck_code), [deck.deck_code]);
  const nameOf = (ref: string) => {
    const c = cards[ref];
    if (!c) return ref;
    return en ? (c.en ?? c.n) : (c.ko ?? c.n);
  };
  const mainEntries = parsed?.main ?? [];
  const sideEntries = parsed?.side ?? [];
  const mainCount = parsed ? mainEntries.reduce((n, e) => n + e.qty, 0) : deck.main_count;
  const sideCount = parsed ? sideEntries.reduce((n, e) => n + e.qty, 0) : deck.side_count;

  // 덱 코드 → 리프트아틀라스와 이 사이트 임포터가 같이 읽는 텍스트 덱리스트(한글/영문).
  const decklists = useMemo(() => {
    if (!parsed) return null;
    const build = (which: "en" | "ko") => {
      const nameAt = (ref: string) => {
        const c = cards[ref];
        const display = c ? ((which === "en" ? c.en : c.ko) ?? c.n) : ref;
        return decklistName(display, which);
      };
      const rows = (list: { ref: string; qty: number }[]) =>
        list.map((e) => ({ name: nameAt(e.ref), qty: e.qty }));
      const zoneOf = (ref: string) => cards[ref]?.t;
      return formatDecklistImport({
        legend: parsed.legendRef ? nameAt(parsed.legendRef) : null,
        champion: parsed.championRef ? nameAt(parsed.championRef) : null,
        main: rows(mainEntries.filter((e) => zoneOf(e.ref) !== "rune" && zoneOf(e.ref) !== "battlefield")),
        battlefields: rows(mainEntries.filter((e) => zoneOf(e.ref) === "battlefield")),
        runes: rows(mainEntries.filter((e) => zoneOf(e.ref) === "rune")),
        side: rows(sideEntries),
      });
    };
    return { ko: build("ko"), en: build("en") };
  }, [parsed, cards, mainEntries, sideEntries]);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line/70 bg-card">
      <div className="flex">
        {/* 레전드 아트 */}
        <div className="relative w-[84px] shrink-0 bg-subcanvas sm:w-[104px]">
          {img ? (
            <Image
              src={img}
              alt=""
              fill
              sizes="104px"
              priority={priority}
              className="object-cover object-[50%_18%]"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <span className="flex gap-1">
                {deck.domains.map((dm) => (
                  <span
                    key={dm}
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: DOMAIN[dm]?.color ?? "#888" }}
                  />
                ))}
              </span>
            </div>
          )}
        </div>

        {/* 정보 */}
        <div className="flex min-w-0 flex-1 flex-col p-3">
          <div className="flex flex-wrap items-center gap-1">
            {deck.is_owner && (
              <span className="rounded bg-emerald/10 px-1.5 py-0.5 text-label-sm font-semibold text-emerald">
                {T("내 덱", "Mine")}
              </span>
            )}
            {deck.has_banned && (
              <span
                className="rounded border border-error/30 bg-error/10 px-1.5 py-0.5 text-label-sm font-bold text-error"
                title={T("한국 스탠다드 금지 카드가 포함되어 있습니다.", "Contains cards banned in Korean Standard.")}
              >
                {T("금지 카드 포함", "Banned card")}
              </span>
            )}
          </div>
          <h3 className="mt-1 line-clamp-2 text-body-md font-bold leading-snug text-ink">{deck.title}</h3>

          <div className="mt-1.5 flex items-center gap-1.5 text-[12px] text-ink-soft">
            <span className="flex shrink-0 gap-0.5">
              {deck.domains.map((dm) => (
                <span
                  key={dm}
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: DOMAIN[dm]?.color ?? "#888" }}
                />
              ))}
            </span>
            <span className="truncate font-semibold text-ink">{legendName}</span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-ink-soft">
            <span className="truncate font-semibold text-ink-soft">{deck.author_name}</span>
            <span>{fmtKstDate(deck.created_at)}</span>
            <span className="inline-flex items-center gap-0.5 text-coral">
              <Heart className={cn("h-3 w-3", deck.is_liked && "fill-coral")} />
              {deck.like_count}
            </span>
            <span className="inline-flex items-center gap-0.5">
              <Layers className="h-3 w-3" />
              {mainCount}
              {sideCount > 0 ? `+${sideCount}` : ""}
            </span>
          </div>
        </div>
      </div>

      {deck.description && (
        <p className="whitespace-pre-line break-words border-t border-line/60 px-3 py-2 text-body-sm leading-relaxed text-ink-soft line-clamp-4">
          {deck.description}
        </p>
      )}

      {/* 덱 구성 */}
      <div className="border-t border-line/60 px-3 py-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-2 text-left text-label-sm font-bold text-ink-soft transition hover:text-primary-strong"
        >
          <span className="truncate">
            {parsed
              ? en
                ? `Deck · main ${mainCount}${sideCount > 0 ? ` · side ${sideCount}` : ""}`
                : `덱 구성 · 주 덱 ${mainCount}장${sideCount > 0 ? ` · 사이드 ${sideCount}장` : ""}`
              : T("덱 구성", "Deck list")}
          </span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 transition", open && "rotate-180")} />
        </button>

        {open && parsed && (
          <div className="mt-2 flex flex-col gap-2 text-[13px] leading-relaxed text-ink-soft">
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {parsed.legendRef && (
                <span>
                  <b className="text-ink">{T("전설", "Legend")}</b> {nameOf(parsed.legendRef)}
                </span>
              )}
              {parsed.championRef && (
                <span>
                  <b className="text-ink">{T("챔피언", "Champion")}</b> {nameOf(parsed.championRef)}
                </span>
              )}
            </div>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-0.5 sm:grid-cols-3">
              {mainEntries.map((e) => (
                <li key={e.ref} className="truncate">
                  <span className="font-mono text-[11px] text-ink-soft/70">{e.qty}×</span> {nameOf(e.ref)}
                </li>
              ))}
            </ul>
            {sideEntries.length > 0 && (
              <div>
                <p className="font-bold text-ink">{T("사이드덱", "Side deck")}</p>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-0.5 sm:grid-cols-3">
                  {sideEntries.map((e) => (
                    <li key={e.ref} className="truncate">
                      <span className="font-mono text-[11px] text-ink-soft/70">{e.qty}×</span> {nameOf(e.ref)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 액션 */}
      <div className="mt-auto flex flex-col gap-1.5 border-t border-line/60 p-2.5">
        <div className="flex items-center gap-1.5">
          <Link
            href={`${base}/sim/deck?d=${encodeURIComponent(deck.deck_code)}`}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-primary px-3 text-label-sm font-bold text-white transition hover:bg-primary-container"
          >
            {T("시뮬레이터에서 열기", "Open in builder")} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {decklists && <DecklistCopyButtons ko={decklists.ko} en={decklists.en} />}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onLike}
            disabled={busy}
            aria-pressed={deck.is_liked}
            title={deck.is_liked ? T("추천 취소", "Remove like") : T("추천하기", "Like")}
            className={cn(
              "inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border text-label-md font-bold transition disabled:opacity-60",
              deck.is_liked
                ? "border-coral/50 bg-coral/10 text-coral"
                : "border-line bg-card text-ink-soft hover:border-coral/40 hover:text-coral",
            )}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Heart className={cn("h-4 w-4", deck.is_liked && "fill-coral")} />
            )}
            {T("추천", "Like")} {deck.like_count}
          </button>
          {deck.is_owner ? (
            <button
              type="button"
              onClick={onDelete}
              disabled={busy}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-line bg-card px-3 text-label-md font-semibold text-ink-soft transition hover:border-error/50 hover:bg-error/10 hover:text-error disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {T("삭제", "Delete")}
            </button>
          ) : (
            <button
              type="button"
              onClick={onReport}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-line bg-card px-3 text-label-md font-semibold text-ink-soft transition hover:border-coral/40 hover:text-coral"
            >
              <Flag className="h-3.5 w-3.5" />
              {T("신고", "Report")}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

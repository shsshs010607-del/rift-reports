"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Flag, ImageOff, Info, MessageCircle, Plus, Search, X } from "lucide-react";
import type { User } from "@supabase/supabase-js";

import { fmtKstDate } from "@/lib/datetime";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";
import {
  MARKET_DISCLAIMER,
  MARKET_HIGH_PRICE_KRW,
  MARKET_REPORT_REASONS,
  MARKET_TYPES,
  formatMarketPrice,
  marketConditionLabel,
  marketConditionShort,
  marketLanguageLabel,
  marketStatusLabel,
  marketTradeLabel,
  type MarketListingItem,
  type MarketListResponse,
} from "@/lib/market";
import { ListingFormModal } from "@/components/market/listing-form-modal";
import type { MarketListingStatus } from "@/lib/types/database";

export type MarketInitialQuery = {
  type: "sell" | "buy";
  status: MarketListingStatus | "all";
  q: string;
  language: "" | "ko" | "en" | "other";
  foil: "" | "true" | "false";
  sort: "latest" | "price_asc" | "price_desc";
  openNew: boolean;
};

/** 인기 카드 바로 검색 — 카드 DB(한글명)에 있는 이름만. */
const POPULAR_CARDS = ["야스오", "이렐리아", "럭스", "징크스", "티모", "아리", "리 신", "세트"];

const STATUS_TABS: { value: MarketListingStatus | "all"; label: string }[] = [
  { value: "active", label: "거래가능" },
  { value: "reserved", label: "예약중" },
  { value: "sold", label: "완료" },
  { value: "all", label: "전체" },
];

const PAGE_SIZE = 24;

/**
 * /market 거래 탭 — 필터·목록·매물 등록 모달·신고·작성자 상태 전환.
 * 목록은 /api/market 에서 받고, 필터가 바뀌면 주소(?type=...&q=...)도 같이 바꿔 공유할 수 있게 둔다.
 */
export function MarketView({ initial }: { initial: MarketInitialQuery }) {
  const [type, setType] = useState<"sell" | "buy">(initial.type);
  const [status, setStatus] = useState<MarketListingStatus | "all">(initial.status);
  const [qInput, setQInput] = useState(initial.q);
  const [q, setQ] = useState(initial.q);
  const [language, setLanguage] = useState<"" | "ko" | "en" | "other">(initial.language);
  const [foil, setFoil] = useState<"" | "true" | "false">(initial.foil);
  const [sort, setSort] = useState<"latest" | "price_asc" | "price_desc">(initial.sort);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [items, setItems] = useState<MarketListingItem[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [ready, setReady] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [reportTarget, setReportTarget] = useState<MarketListingItem | null>(null);
  const [reportReason, setReportReason] = useState<string>(MARKET_REPORT_REASONS[0]);
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const [flash, setFlash] = useState<string | null>(null);

  const notify = useCallback((msg: string) => setFlash(msg), []);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 3800);
    return () => clearTimeout(t);
  }, [flash]);

  // 로그인 상태
  useEffect(() => {
    if (!hasSupabaseEnv) {
      setAuthChecked(true);
      return;
    }
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      setAuthChecked(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
      setAuthChecked(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // 로그인 후 /market?new=1 로 돌아오면 등록 모달을 자동으로 연다.
  useEffect(() => {
    if (!authChecked || !initial.openNew || !user) return;
    setFormOpen(true);
    const params = new URLSearchParams(window.location.search);
    params.delete("new");
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [authChecked, initial.openNew, user]);

  // 검색어 디바운스
  useEffect(() => {
    const t = setTimeout(() => {
      const next = qInput.trim().slice(0, 40);
      setQ((prev) => {
        if (prev !== next) setPage(1);
        return next;
      });
    }, 320);
    return () => clearTimeout(t);
  }, [qInput]);

  // 목록 불러오기
  useEffect(() => {
    const ac = new AbortController();
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    params.set("type", type);
    params.set("status", status);
    if (q) params.set("q", q);
    if (language) params.set("language", language);
    if (foil) params.set("foil", foil);
    params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", String(PAGE_SIZE));

    fetch(`/api/market?${params.toString()}`, { signal: ac.signal, cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as Partial<MarketListResponse> & { error?: string };
        if (!res.ok) throw new Error(data.error ?? "매물 목록을 불러오지 못했습니다.");
        setItems(data.items ?? []);
        setTotal(data.total ?? 0);
        setHasMore(Boolean(data.hasMore));
        setReady(data.ready !== false);
      })
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "AbortError") return;
        setError(e instanceof Error ? e.message : "매물 목록을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (!ac.signal.aborted) setLoading(false);
      });

    return () => ac.abort();
  }, [type, status, q, language, foil, sort, page, reloadKey]);

  // 주소 동기화 (공유·뒤로가기용)
  useEffect(() => {
    const params = new URLSearchParams();
    if (type !== "sell") params.set("type", type);
    if (status !== "active") params.set("status", status);
    if (q) params.set("q", q);
    if (language) params.set("language", language);
    if (foil) params.set("foil", foil);
    if (sort !== "latest") params.set("sort", sort);
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [type, status, q, language, foil, sort]);

  function applyQuickSearch(name: string) {
    setQInput(name);
    setQ(name);
    setPage(1);
  }

  function resetFilters() {
    setType("sell");
    setStatus("active");
    setQInput("");
    setQ("");
    setLanguage("");
    setFoil("");
    setSort("latest");
    setPage(1);
  }

  function handleCreated(item: MarketListingItem) {
    setFormOpen(false);
    notify("매물을 등록했습니다.");
    // 방금 올린 매물이 보이도록 필터를 맞춘다.
    setType(item.type);
    setStatus("active");
    setQInput("");
    setQ("");
    setLanguage("");
    setFoil("");
    setSort("latest");
    setPage(1);
    setReloadKey((k) => k + 1);
  }

  async function patchStatus(item: MarketListingItem, next: "active" | "reserved" | "sold") {
    if (busyId) return;
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/market/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = (await res.json().catch(() => ({}))) as { item?: MarketListingItem; error?: string };
      if (!res.ok || !data.item) throw new Error(data.error ?? "상태를 바꾸지 못했습니다.");
      const updated = data.item;
      const visible = status === "all" ? true : updated.status === status;
      setItems((prev) => {
        if (!visible) return prev.filter((it) => it.id !== item.id);
        return prev.map((it) => (it.id === item.id ? updated : it));
      });
      if (!visible) setTotal((t) => Math.max(0, t - 1));
      notify(next === "reserved" ? "예약중으로 바꿨습니다." : next === "sold" ? "판매완료로 바꿨습니다." : "거래가능으로 되돌렸습니다.");
    } catch (e) {
      notify(e instanceof Error ? e.message : "상태를 바꾸지 못했습니다.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteListing(item: MarketListingItem) {
    if (busyId) return;
    if (!window.confirm("이 매물을 삭제할까요? 삭제하면 되돌릴 수 없습니다.")) return;
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/market/${item.id}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "매물을 삭제하지 못했습니다.");
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      setTotal((t) => Math.max(0, t - 1));
      notify("매물을 삭제했습니다.");
    } catch (e) {
      notify(e instanceof Error ? e.message : "매물을 삭제하지 못했습니다.");
    } finally {
      setBusyId(null);
    }
  }

  function openReport(item: MarketListingItem) {
    setReportTarget(item);
    setReportReason(MARKET_REPORT_REASONS[0]);
    setReportError(null);
  }

  async function submitReport() {
    if (!reportTarget || reportBusy) return;
    setReportBusy(true);
    setReportError(null);
    try {
      const res = await fetch(`/api/market/${reportTarget.id}/report`, {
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
        notify("신고가 접수되어 매물이 숨겨졌습니다.");
      } else if (data.duplicate) {
        notify("이미 신고한 매물입니다.");
      } else {
        notify("신고가 접수되었습니다. 확인 후 조치하겠습니다.");
      }
      setReportTarget(null);
    } catch (e) {
      setReportError(e instanceof Error ? e.message : "신고를 접수하지 못했습니다.");
    } finally {
      setReportBusy(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const loginHref = `/login?next=${encodeURIComponent("/market?new=1")}`;

  return (
    <div className="flex flex-col gap-4">
      {/* 헤더 */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-headline-md font-bold text-ink">카드 거래</h1>
          <p className="mt-0.5 text-body-md text-ink-soft">
            리프트바운드 카드를 사고파는 개인 간 직거래 게시판입니다. 매물을 찾고 연락 링크로 바로 대화하세요.
          </p>
        </div>
        {user ? (
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#f59e0b] px-4 py-2 text-label-lg font-bold text-[#1a1205] transition hover:bg-[#fbbf24]"
          >
            <Plus className="h-4 w-4" />
            매물 등록
          </button>
        ) : (
          <Link
            href={loginHref}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#f59e0b] px-4 py-2 text-label-lg font-bold text-[#1a1205] transition hover:bg-[#fbbf24]"
          >
            <Plus className="h-4 w-4" />
            Google 로그인하고 매물 등록
          </Link>
        )}
      </div>

      {/* 면책 문구 */}
      <p className="flex items-start gap-1.5 rounded-md border border-amber/30 bg-amber/[0.06] px-3 py-2 text-body-sm text-ink-soft">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" />
        <span>
          {MARKET_DISCLAIMER} 30만원 이상 고가 카드는 직거래로 상태를 확인하고 거래하세요.
        </span>
      </p>

      {/* 필터 */}
      <section className="rounded-lg border border-line bg-card" aria-label="매물 필터">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 pt-2">
          <div className="flex items-center gap-1" role="tablist" aria-label="거래 종류">
            {MARKET_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={type === t.value}
                onClick={() => {
                  setType(t.value);
                  setPage(1);
                }}
                className={cn(
                  "-mb-px border-b-2 px-3 py-2 text-title-md transition",
                  type === t.value
                    ? "border-[#f59e0b] font-bold text-ink"
                    : "border-transparent font-semibold text-ink-soft hover:text-ink",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1 pb-2">
            {STATUS_TABS.map((s) => (
              <button
                key={s.value}
                type="button"
                aria-pressed={status === s.value}
                onClick={() => {
                  setStatus(s.value);
                  setPage(1);
                }}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-label-md transition",
                  status === s.value
                    ? "border-primary bg-primary/10 font-bold text-primary-strong"
                    : "border-line font-semibold text-ink-soft hover:border-primary/40 hover:text-ink",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-2 p-3 sm:grid-cols-2 lg:flex lg:items-center">
          <form
            className="relative sm:col-span-2 lg:flex-1"
            onSubmit={(e) => {
              e.preventDefault();
              setQ(qInput.trim().slice(0, 40));
              setPage(1);
            }}
            role="search"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              type="search"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="카드 이름 또는 코드 검색 (예: 야스오, OGN-001)"
              aria-label="카드 이름 또는 코드 검색"
              className="w-full rounded-md border border-line bg-card py-1.5 pl-9 pr-3 text-body-md text-ink placeholder:text-ink-soft/70 focus:border-primary focus:outline-none"
            />
          </form>
          <select
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value as MarketInitialQuery["language"]);
              setPage(1);
            }}
            aria-label="언어"
            className="rounded-md border border-line bg-card px-2 py-1.5 text-body-sm text-ink focus:border-primary focus:outline-none"
          >
            <option value="">언어 전체</option>
            <option value="ko">한글판</option>
            <option value="en">영문판</option>
          </select>
          <select
            value={foil}
            onChange={(e) => {
              setFoil(e.target.value as MarketInitialQuery["foil"]);
              setPage(1);
            }}
            aria-label="포일 여부"
            className="rounded-md border border-line bg-card px-2 py-1.5 text-body-sm text-ink focus:border-primary focus:outline-none"
          >
            <option value="">포일 전체</option>
            <option value="true">포일만</option>
            <option value="false">일반만</option>
          </select>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as MarketInitialQuery["sort"]);
              setPage(1);
            }}
            aria-label="정렬"
            className="rounded-md border border-line bg-card px-2 py-1.5 text-body-sm text-ink focus:border-primary focus:outline-none"
          >
            <option value="latest">최신순</option>
            <option value="price_asc">낮은 가격순</option>
            <option value="price_desc">높은 가격순</option>
          </select>
        </div>
      </section>

      {/* 인기 카드 바로 검색 */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-label-md font-bold text-ink-soft">인기 카드 바로 검색</span>
        {POPULAR_CARDS.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => applyQuickSearch(name)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-label-md font-semibold transition",
              q === name
                ? "border-primary bg-primary/10 font-bold text-primary-strong"
                : "border-line bg-card text-ink-soft hover:border-primary/40 hover:text-ink",
            )}
          >
            {name}
          </button>
        ))}
      </div>

      {/* 결과 요약 */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm text-ink-soft">
        <p>
          {loading ? (
            "매물을 불러오는 중…"
          ) : (
            <>
              <strong className="font-bold text-ink">{total.toLocaleString("ko-KR")}</strong>개 매물
              {q ? ` · 「${q}」 검색` : ""}
            </>
          )}
        </p>
        {user && (
          <p className="text-label-sm text-ink-soft">
            내가 올린 매물은 카드 아래에서 예약중·판매완료·삭제로 바꿀 수 있습니다. 매물은 30일 뒤 자동으로 내려갑니다.
          </p>
        )}
      </div>

      {/* 목록 */}
      {error ? (
        <div className="rounded-lg border border-error/30 bg-error-container px-4 py-6 text-center">
          <p className="text-body-md font-semibold text-on-error-container">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-3 rounded-md border border-line bg-card px-3 py-1.5 text-label-md font-bold text-ink hover:border-primary/40"
          >
            다시 불러오기
          </button>
        </div>
      ) : !ready ? (
        <div className="rounded-lg border border-line bg-card px-6 py-12 text-center">
          <p className="text-title-md font-bold text-ink">거래 게시판을 준비 중입니다</p>
          <p className="mt-1 text-body-sm text-ink-soft">잠시 후 다시 확인해 주세요.</p>
        </div>
      ) : loading && items.length === 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[150px] animate-pulse rounded-lg border border-line bg-card" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-card px-6 py-12 text-center">
          <p className="text-title-md font-bold text-ink">
            {q ? "검색 조건에 맞는 매물이 없습니다" : "아직 등록된 매물이 없습니다"}
          </p>
          <p className="mt-1 text-body-sm text-ink-soft">
            {q
              ? `「${q}」 검색 결과가 없습니다. 다른 카드 이름이나 카드 코드로 찾아보거나, 첫 매물을 올려 보세요.`
              : "첫 매물을 올리거나 위의 인기 카드로 원하는 카드를 찾아보세요."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {q && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-md border border-line px-3 py-1.5 text-label-md font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink"
              >
                필터 초기화
              </button>
            )}
            {user ? (
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="rounded-md bg-[#f59e0b] px-3 py-1.5 text-label-md font-bold text-[#1a1205] transition hover:bg-[#fbbf24]"
              >
                매물 등록
              </button>
            ) : (
              <Link
                href={loginHref}
                className="rounded-md bg-[#f59e0b] px-3 py-1.5 text-label-md font-bold text-[#1a1205] transition hover:bg-[#fbbf24]"
              >
                Google 로그인하고 매물 등록
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <ListingCard
              key={item.id}
              item={item}
              isOwner={Boolean(user && item.user_id === user.id)}
              busy={busyId === item.id}
              onPatch={patchStatus}
              onDelete={deleteListing}
              onReport={openReport}
            />
          ))}
        </div>
      )}

      {/* 페이지네이션 */}
      {!error && ready && total > PAGE_SIZE && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="이전 페이지"
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-3 py-1.5 text-label-md font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            이전
          </button>
          <span className="text-label-md font-bold text-ink-soft">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={!hasMore}
            onClick={() => setPage((p) => p + 1)}
            aria-label="다음 페이지"
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-3 py-1.5 text-label-md font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink disabled:opacity-40"
          >
            다음
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 토스트 */}
      {flash && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4" role="status">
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
            aria-labelledby="market-report-title"
            className="my-8 w-full max-w-sm rounded-xl border border-line bg-card shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 id="market-report-title" className="text-title-md font-bold text-ink">
                매물 신고
              </h2>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                aria-label="닫기"
                className="grid h-8 w-8 place-items-center rounded-md text-ink-soft transition hover:bg-subcanvas hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-col gap-3 p-4">
              <p className="text-body-sm text-ink-soft">
                <strong className="font-bold text-ink">{reportTarget.card_name_ko}</strong> 매물을 신고합니다. 서로
                다른 사람 3명이 신고하면 매물이 자동으로 숨겨집니다.
              </p>
              <div className="flex flex-col gap-1.5">
                {MARKET_REPORT_REASONS.map((r) => (
                  <label key={r} className="flex items-center gap-2 rounded-md border border-line px-3 py-2 text-body-sm text-ink">
                    <input
                      type="radio"
                      name="market-report-reason"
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
                  취소
                </button>
                <button
                  type="button"
                  onClick={submitReport}
                  disabled={reportBusy}
                  className="rounded-md bg-coral px-4 py-1.5 text-label-md font-bold text-white transition hover:opacity-90 disabled:opacity-60"
                >
                  {reportBusy ? "접수 중…" : "신고하기"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 매물 등록 모달 */}
      <ListingFormModal
        open={formOpen}
        defaultType={type}
        onClose={() => setFormOpen(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}

function ListingCard({
  item,
  isOwner,
  busy,
  onPatch,
  onDelete,
  onReport,
}: {
  item: MarketListingItem;
  isOwner: boolean;
  busy: boolean;
  onPatch: (item: MarketListingItem, next: "active" | "reserved" | "sold") => void;
  onDelete: (item: MarketListingItem) => void;
  onReport: (item: MarketListingItem) => void;
}) {
  const isSell = item.type === "sell";
  const sold = item.status === "sold";
  const highPrice = item.price_krw >= MARKET_HIGH_PRICE_KRW;
  const nameEnDiffers =
    item.card_name_en && item.card_name_en.toLowerCase() !== item.card_name_ko.toLowerCase()
      ? item.card_name_en
      : "";

  return (
    <article className="flex flex-col gap-2.5 rounded-lg border border-line bg-card p-3 transition hover:border-primary/30">
      <div className="flex gap-3">
        {/* 카드 이미지 */}
        <div className="relative aspect-[5/7] w-[78px] shrink-0 overflow-hidden rounded-md bg-subcanvas">
          {item.card_image_url ? (
            <Image
              src={item.card_image_url}
              alt={item.card_name_ko}
              fill
              sizes="78px"
              className="object-cover object-top"
            />
          ) : (
            <span className="grid h-full w-full place-items-center text-ink-soft/50">
              <ImageOff className="h-5 w-5" />
            </span>
          )}
        </div>

        {/* 정보 */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1">
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-label-sm",
                isSell ? "bg-primary/10 text-primary-strong" : "bg-amber/15 text-amber",
              )}
            >
              {isSell ? "팝니다" : "삽니다"}
            </span>
            <span className="rounded bg-subcanvas px-1.5 py-0.5 text-label-sm text-ink-soft">
              {marketLanguageLabel(item.language)}
            </span>
            {item.is_foil && (
              <span className="rounded bg-amber/15 px-1.5 py-0.5 text-label-sm text-amber">포일</span>
            )}
            <span
              className="rounded bg-subcanvas px-1.5 py-0.5 text-label-sm text-ink-soft"
              title={marketConditionLabel(item.condition)}
            >
              {marketConditionShort(item.condition)}
            </span>
            {item.status === "reserved" && (
              <span className="rounded bg-amber/15 px-1.5 py-0.5 text-label-sm text-amber">예약중</span>
            )}
            {item.status === "sold" && (
              <span className="rounded bg-subcanvas px-1.5 py-0.5 text-label-sm text-ink-soft">판매완료</span>
            )}
            {isOwner && (
              <span className="rounded bg-emerald/10 px-1.5 py-0.5 text-label-sm text-emerald">내 매물</span>
            )}
          </div>

          <h3 className="mt-1 truncate text-body-md font-bold text-ink">{item.card_name_ko}</h3>
          <p className="truncate text-body-sm text-ink-soft">
            {item.card_code && <span className="font-mono">{item.card_code}</span>}
            {item.card_code && nameEnDiffers ? " · " : ""}
            {nameEnDiffers}
          </p>

          <p className="mt-1.5 flex items-baseline gap-1.5">
            <span className={cn("text-title-md font-extrabold", sold ? "text-ink-soft" : "text-ink")}>
              {formatMarketPrice(item.price_krw)}
            </span>
            <span className="text-label-md font-semibold text-ink-soft">× {item.quantity}장</span>
          </p>
          <p className="text-body-sm text-ink-soft">
            {marketTradeLabel(item.trade_method)}
            {item.region ? ` · ${item.region}` : ""}
          </p>
        </div>
      </div>

      {highPrice && !sold && (
        <p className="rounded bg-amber/[0.08] px-2 py-1 text-label-sm font-semibold text-amber">
          30만원 이상 고가 카드입니다. 직거래로 상태 확인을 권장합니다.
        </p>
      )}

      {item.note && (
        <p className="line-clamp-2 rounded bg-subcanvas/70 px-2 py-1.5 text-body-sm text-ink-soft">{item.note}</p>
      )}

      {/* 작성자 · 작성일 */}
      <div className="flex items-center justify-between gap-2 text-label-sm text-ink-soft">
        <span className="truncate">
          <span className="font-bold text-ink-soft">{item.author_name}</span> · {fmtKstDate(item.created_at)}
        </span>
        <span className="shrink-0">~{fmtKstDate(item.expires_at)}</span>
      </div>

      {/* 버튼 */}
      <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-line/70 pt-2.5">
        {isOwner ? (
          <>
            {item.status !== "active" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onPatch(item, "active")}
                className="rounded-md border border-line px-2 py-1 text-label-md font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink disabled:opacity-50"
              >
                거래가능으로
              </button>
            )}
            {item.status !== "reserved" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onPatch(item, "reserved")}
                className="rounded-md border border-line px-2 py-1 text-label-md font-bold text-ink-soft transition hover:border-amber/50 hover:text-ink disabled:opacity-50"
              >
                예약중
              </button>
            )}
            {item.status !== "sold" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onPatch(item, "sold")}
                className="rounded-md border border-line px-2 py-1 text-label-md font-bold text-ink-soft transition hover:border-emerald/50 hover:text-ink disabled:opacity-50"
              >
                판매완료
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => onDelete(item)}
              className="ml-auto rounded-md px-2 py-1 text-label-md font-bold text-coral transition hover:bg-error-container disabled:opacity-50"
            >
              삭제
            </button>
          </>
        ) : (
          <>
            {item.status !== "sold" ? (
              <a
                href={item.contact_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1.5 text-label-md font-bold text-white transition hover:bg-primary-container"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                연락하기
              </a>
            ) : (
              <span className="rounded-md bg-subcanvas px-2.5 py-1.5 text-label-md font-bold text-ink-soft">
                거래완료된 매물
              </span>
            )}
            <button
              type="button"
              onClick={() => onReport(item)}
              className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-label-sm font-semibold text-ink-soft transition hover:text-coral"
            >
              <Flag className="h-3 w-3" />
              신고
            </button>
          </>
        )}
      </div>
    </article>
  );
}

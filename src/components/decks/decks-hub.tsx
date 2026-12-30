"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import type { User } from "@supabase/supabase-js";

import { MetaDeckBrowser, type DeckCardIndex } from "@/components/decks/meta-deck-browser";
import { CommunityDeckBrowser, type CommunityFilterState } from "@/components/decks/community-deck-browser";
import { CommunityDeckFormModal } from "@/components/decks/community-deck-form-modal";
import type { MetaDeckView } from "@/lib/meta-decks";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { CARD_DOMAIN_SLUGS, type CardDomain } from "@/lib/types/card";
import { sanitizeCommunityQuery, type CommunityLegendInfo } from "@/lib/community-decks";
import { cn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";

type HubTab = "tournament" | "community";

const EMPTY_FILTERS: CommunityFilterState = { legend: "", domain: "", q: "", sort: "latest" };

/**
 * /decks 탭 허브 — `대회 덱 | 유저 덱` + 상단 `덱 올리기` 버튼.
 * ?tab=community 는 페이지를 정적으로 유지하려고 마운트 후 window.location 에서 한 번만 읽는다
 * (메타 덱의 ?legend= 와 같은 방식). 탭·필터는 주소에 반영해 공유할 수 있게 둔다.
 */
export function DecksHub({
  lang,
  metaDecks,
  images,
  cardIndex,
  legends,
}: {
  lang: Lang;
  metaDecks: MetaDeckView[];
  images: Record<string, string>;
  cardIndex: DeckCardIndex;
  legends: Record<string, CommunityLegendInfo>;
}) {
  const en = lang === "en";
  const base = en ? "/en" : "";
  const T = (ko: string, english: string) => (en ? english : ko);

  const [tab, setTab] = useState<HubTab>("tournament");
  const [navReady, setNavReady] = useState(false);
  const [initialFilters, setInitialFilters] = useState<CommunityFilterState>(EMPTY_FILTERS);

  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // 1회성 업로드 파라미터: /sim/deck 의 "공개 올리기" → ?tab=community&new=1&d=<code>&name=<제목>
  const [pendingUpload, setPendingUpload] = useState<{ code: string; title: string } | null>(null);
  const [pendingNew, setPendingNew] = useState(false);
  const [loginReturn, setLoginReturn] = useState(`${base}/decks?tab=community`);

  const [formOpen, setFormOpen] = useState(false);
  const [prefill, setPrefill] = useState<{ code: string; title: string } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);

  const notify = useCallback((msg: string) => setFlash(msg), []);
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 3200);
    return () => clearTimeout(t);
  }, [flash]);

  // 주소 읽기 (?tab=community&legend=..&domain=..&q=..&sort=likes&new=1&d=..&name=..)
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const t: HubTab = sp.get("tab") === "community" ? "community" : "tournament";
    setTab(t);
    if (t === "community") {
      const legendRaw = (sp.get("legend") ?? "").trim().toUpperCase();
      const domainRaw = (sp.get("domain") ?? "").trim();
      setInitialFilters({
        legend: /^[A-Z]\d{1,4}$/.test(legendRaw) ? legendRaw : "",
        domain: (CARD_DOMAIN_SLUGS as readonly string[]).includes(domainRaw) ? (domainRaw as CardDomain) : "",
        q: sanitizeCommunityQuery(sp.get("q") ?? ""),
        sort: sp.get("sort") === "likes" ? "likes" : "latest",
      });
    }
    const code = (sp.get("d") ?? sp.get("deck") ?? "").trim().slice(0, 8000);
    const name = (sp.get("name") ?? "").trim().slice(0, 60);
    if (code) setPendingUpload({ code, title: name });
    if (sp.get("new") === "1") setPendingNew(true);
    setLoginReturn(`${window.location.pathname}${window.location.search}`);
    setNavReady(true);
  }, []);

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

  // 시뮬레이터에서 넘어온 덱(또는 로그인 후 ?new=1 복귀) — 로그인돼 있으면 올리기 모달을 바로 연다.
  useEffect(() => {
    if (!navReady || !authChecked) return;
    if (!pendingUpload && !pendingNew) return;
    if (!user) return;
    setTab("community");
    setPrefill(pendingUpload ?? null);
    setFormOpen(true);
    setPendingUpload(null);
    setPendingNew(false);
    const sp = new URLSearchParams(window.location.search);
    for (const k of ["new", "d", "deck", "name"]) sp.delete(k);
    sp.set("tab", "community");
    window.history.replaceState(null, "", `${window.location.pathname}?${sp.toString()}`);
  }, [navReady, authChecked, user, pendingUpload, pendingNew]);

  function switchTab(next: HubTab) {
    if (next === tab) return;
    setTab(next);
    setInitialFilters(EMPTY_FILTERS);
    const sp = new URLSearchParams(window.location.search);
    for (const k of ["new", "d", "deck", "name", "legend", "domain", "q", "sort"]) sp.delete(k);
    if (next === "community") sp.set("tab", "community");
    else sp.delete("tab");
    const qs = sp.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }

  function openUpload() {
    setPrefill(null);
    setFormOpen(true);
  }

  function handleCreated() {
    setFormOpen(false);
    setPrefill(null);
    setTab("community");
    setInitialFilters(EMPTY_FILTERS);
    const sp = new URLSearchParams(window.location.search);
    for (const k of ["new", "d", "deck", "name", "legend", "domain", "q", "sort"]) sp.delete(k);
    sp.set("tab", "community");
    window.history.replaceState(null, "", `${window.location.pathname}?${sp.toString()}`);
    setReloadKey((k) => k + 1);
    notify(T("덱을 올렸습니다.", "Deck posted."));
  }

  const loginHref = `${base}/login?next=${encodeURIComponent(`${base}/decks?tab=community&new=1`)}`;
  const promptLoginHref = `${base}/login?next=${encodeURIComponent(loginReturn)}`;
  const needsLogin = authChecked && !user && (pendingUpload !== null || pendingNew);

  return (
    <div>
      {/* 탭 + 덱 올리기 */}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-2 border-b border-line">
        <div className="flex items-center gap-1" role="tablist" aria-label={T("덱 탭", "Deck tabs")}>
          <HubTabButton active={tab === "tournament"} onClick={() => switchTab("tournament")}>
            {T("대회 덱", "Tournament decks")}
          </HubTabButton>
          <HubTabButton active={tab === "community"} onClick={() => switchTab("community")}>
            {T("유저 덱", "Community decks")}
          </HubTabButton>
        </div>
        {user ? (
          <button
            type="button"
            onClick={openUpload}
            className="mb-1.5 inline-flex items-center gap-1.5 rounded-md bg-[#f59e0b] px-4 py-2 text-label-lg font-bold text-[#1a1205] transition hover:bg-[#fbbf24]"
          >
            <Plus className="h-4 w-4" />
            {T("덱 올리기", "Post a deck")}
          </button>
        ) : (
          <Link
            href={loginHref}
            className="mb-1.5 inline-flex items-center gap-1.5 rounded-md bg-[#f59e0b] px-4 py-2 text-label-lg font-bold text-[#1a1205] transition hover:bg-[#fbbf24]"
          >
            <Plus className="h-4 w-4" />
            {T("덱 올리기", "Post a deck")}
          </Link>
        )}
      </div>

      {needsLogin && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber/30 bg-amber/[0.06] px-3 py-2 text-body-sm text-ink-soft">
          <span>
            {pendingUpload
              ? T("시뮬레이터에서 가져온 덱을 올리려면 로그인이 필요합니다.", "Sign in to post the deck from the builder.")
              : T("덱을 올리려면 로그인이 필요합니다.", "Sign in to post a deck.")}
          </span>
          <Link
            href={promptLoginHref}
            className="rounded-md bg-primary px-3 py-1.5 text-label-md font-bold text-white transition hover:bg-primary-container"
          >
            {T("로그인", "Sign in")}
          </Link>
        </div>
      )}

      {tab === "tournament" ? (
        metaDecks.length === 0 ? (
          <div className="note-card mt-4 grid place-items-center px-6 py-16 text-center">
            <p className="text-body-md text-ink-soft">
              {T("아직 등록된 메타 덱이 없습니다. 곧 채워집니다.", "No meta decks yet — they are on the way.")}
            </p>
          </div>
        ) : (
          <MetaDeckBrowser decks={metaDecks} images={images} cardIndex={cardIndex} />
        )
      ) : (
        <CommunityDeckBrowser
          lang={lang}
          legends={legends}
          initialFilters={initialFilters}
          userId={user?.id ?? null}
          authChecked={authChecked}
          reloadKey={reloadKey}
          onRequestUpload={openUpload}
        />
      )}

      <CommunityDeckFormModal
        open={formOpen}
        initialCode={prefill?.code ?? null}
        initialTitle={prefill?.title ?? null}
        onClose={() => setFormOpen(false)}
        onCreated={handleCreated}
      />

      {flash && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4" role="status">
          <p className="rounded-full bg-[#0b1220] px-4 py-2 text-label-md font-bold text-white shadow-lg">{flash}</p>
        </div>
      )}
    </div>
  );
}

function HubTabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "-mb-px border-b-2 px-3 py-2 text-title-md transition",
        active
          ? "border-[#f59e0b] font-bold text-ink"
          : "border-transparent font-semibold text-ink-soft hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

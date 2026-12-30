"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { Menu, X, Search, Home, ChevronDown, ArrowUpRight } from "lucide-react";
import { STATIC_SIM_PAGES, moreNav, primaryNav } from "@/lib/nav-groups";
import { NotificationBell } from "@/components/layout/notification-bell";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LogoMark } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { localePath, splitLocale, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/use-lang";
import type { User } from "@supabase/supabase-js";

type Group = ReturnType<typeof moreNav>[number];
type Item = { href: string; label: string; desc?: string };

/**
 * 상단바 — 게이밍 포털 톤의 어두운 탭바.
 * 핵심 메뉴 6개(티어리스트 → 메타 덱 → 카드 DB → 대회 일정 → 덱 시뮬레이터 → 리포트)를
 * 드롭다운 없이 1열에 노출하고, 보조 메뉴만 `더보기` 하나에 모은다.
 * 활성 탭은 로고의 골드와 맞춘 앰버 밑줄로 표시한다.
 */
export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const primary = primaryNav(lang);
  const groups = moreNav(lang);
  const L = (href: string) => localePath(lang, href);

  useEffect(() => {
    if (!hasSupabaseEnv) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) =>
      setUser(session?.user ?? null),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  // /en 접두사를 뺀 경로로 활성 메뉴를 판단한다.
  const bare = splitLocale(pathname).path;
  const isActive = (href: string) =>
    href === "/" ? bare === "/" : bare === href || bare.startsWith(href + "/");

  // /cards 와 /cards/proxy 처럼 접두사가 겹치면 가장 긴 경로만 활성으로 본다.
  // 쿼리만 다른 항목은 경로 활성 판정에서 뺀다.
  const bestPath = [...primary.map((i) => i.href), ...groups.flatMap((g) => g.items.map((i) => i.href))]
    .filter((h) => !h.includes("?"))
    .filter((h) => h.startsWith("/") && !h.endsWith(".html") && isActive(h))
    .sort((a, b) => b.length - a.length)[0];
  const itemActive = (href: string) =>
    !href.includes("?") && !!bestPath && href.split("?")[0] === bestPath;
  const groupActive = (g: Group) => g.items.some((i) => itemActive(i.href));

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (term) router.push(`${L("/cards")}?q=${encodeURIComponent(term)}`);
  };

  const t = {
    home: lang === "en" ? "Home" : "홈",
    search: lang === "en" ? "Search cards…" : "카드 검색…",
    login: lang === "en" ? "Sign in" : "로그인",
    profile: lang === "en" ? "My profile" : "내 프로필",
    menu: lang === "en" ? "Menu" : "메뉴",
    more: lang === "en" ? "More" : "더보기",
    core: lang === "en" ? "Main" : "주요 메뉴",
    logo: lang === "en" ? "RIBA.GG home" : "리바지지 홈",
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0b1220] text-white shadow-[0_1px_0_rgba(255,255,255,0.06),0_8px_24px_rgba(2,6,23,0.28)]">
      <div className="mx-auto flex h-[60px] max-w-[1280px] items-center px-4 sm:px-gutter-desktop">
        <Link href={L("/")} aria-label={t.logo} className="mr-2 flex shrink-0 items-center xl:mr-4">
          <LogoMark className="h-8 w-[132px] rounded-md" />
        </Link>

        {/* 1열 핵심 메뉴 — 왼쪽부터 자주 쓰는 순서. 활성 항목은 아래 앰버 탭선. */}
        <nav className="hidden items-stretch self-stretch min-[1120px]:flex" aria-label={t.core}>
          {primary.map((item) => {
            const { url, external } = subHref(item.href);
            const active = itemActive(item.href);
            const cls = cn(
              "group relative flex items-center whitespace-nowrap px-2.5 text-[13.5px] transition-colors",
              active ? "font-bold text-white" : "font-medium text-slate-300 hover:text-white",
            );
            const body = (
              <>
                {item.label}
                {active && (
                  <span
                    aria-hidden
                    className="absolute inset-x-1.5 bottom-0 h-[2px] rounded-t-[2px] bg-[#f59e0b]"
                  />
                )}
              </>
            );
            return external ? (
              <a
                key={item.href}
                href={L(url)}
                target="_blank"
                rel="noopener noreferrer"
                className={cls}
                aria-current={active ? "page" : undefined}
              >
                {body}
              </a>
            ) : (
              <Link key={item.href} href={L(url)} className={cls} aria-current={active ? "page" : undefined}>
                {body}
              </Link>
            );
          })}
          <MoreMenu groups={groups} active={groups.some(groupActive)} itemActive={itemActive} lang={lang} label={t.more} />
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <form onSubmit={submitSearch} className="relative hidden items-center xl:flex">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.search}
              aria-label={t.search}
              className="w-40 rounded-md border border-white/15 bg-white/[0.07] py-1.5 pl-9 pr-3 text-[12.5px] text-white transition-[width] duration-200 placeholder:text-slate-400 focus:w-56 focus:border-[#f59e0b] focus:bg-white/[0.12] focus:outline-none 2xl:w-48 2xl:focus:w-64"
            />
          </form>

          <span className="mx-1 hidden h-5 w-px bg-white/15 xl:block" aria-hidden />

          <LangToggle lang={lang} path={bare} />
          <ThemeToggle onDark />
          <NotificationBell onDark />

          {user ? (
            <Link
              href={L("/me")}
              aria-label={t.profile}
              className="ml-0.5 flex items-center rounded-full transition hover:opacity-90"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#2563eb] text-[13px] font-bold text-white ring-1 ring-white/20">
                {(user.email ?? "U")[0].toUpperCase()}
              </span>
            </Link>
          ) : (
            <Link
              href={L("/login")}
              className="ml-1 hidden rounded-md bg-[#2563eb] px-3 py-1.5 text-[13px] font-bold text-white transition hover:bg-[#1d4ed8] sm:inline-flex"
            >
              {t.login}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="ml-0.5 grid h-8 w-8 place-items-center rounded-md border border-white/15 text-slate-300 transition hover:bg-white/10 hover:text-white min-[1120px]:hidden"
            aria-label={t.menu}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* ── 모바일 메뉴: 핵심 메뉴 먼저, 보조 메뉴는 아래 묶음으로 ── */}
      {open && (
        <div className="max-h-[calc(100vh-60px)] overflow-y-auto border-t border-white/10 bg-[#0b1220] min-[1120px]:hidden">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-1 px-gutter-desktop py-3">
            <form onSubmit={submitSearch} className="relative mb-2 flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t.search}
                aria-label={t.search}
                className="w-full rounded-md border border-white/15 bg-white/[0.07] py-2.5 pl-10 pr-4 text-[14px] text-white placeholder:text-slate-400 focus:border-[#f59e0b] focus:outline-none"
              />
            </form>
            <Link
              href={L("/")}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2.5 text-[15px] transition-colors",
                isActive("/") ? "bg-white/10 font-bold text-white" : "text-slate-300 hover:bg-white/[0.06] hover:text-white",
              )}
            >
              <Home className="h-[18px] w-[18px]" />
              {t.home}
            </Link>

            <div className="mt-2 grid grid-cols-2 gap-1">
              {primary.map((item) => {
                const { url, external } = subHref(item.href);
                const active = itemActive(item.href);
                const cls = cn(
                  "flex items-center justify-between gap-1 rounded-lg px-3 py-2.5 text-[14px] transition-colors",
                  active ? "bg-[#b45309] font-bold text-white" : "bg-white/[0.05] text-slate-200 hover:bg-white/10",
                );
                return external ? (
                  <a key={item.href} href={L(url)} target="_blank" rel="noopener noreferrer" className={cls}>
                    <span className="truncate">{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
                  </a>
                ) : (
                  <Link key={item.href} href={L(url)} onClick={() => setOpen(false)} className={cls}>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {groups.map((g) => (
              <div key={g.label} className="mt-2">
                <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  {g.label}
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {g.items.map((item) => {
                    const { url, external } = subHref(item.href);
                    const cls = cn(
                      "block truncate rounded-lg px-3 py-2 text-[13.5px] transition-colors",
                      itemActive(item.href)
                        ? "bg-white/10 font-bold text-white"
                        : "text-slate-300 hover:bg-white/[0.06] hover:text-white",
                    );
                    return external ? (
                      <a key={item.href} href={L(url)} target="_blank" rel="noopener noreferrer" className={cls}>
                        {item.label}
                      </a>
                    ) : (
                      <Link key={item.href} href={L(url)} onClick={() => setOpen(false)} className={cls}>
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}

            <Link
              href={L(user ? "/me" : "/login")}
              onClick={() => setOpen(false)}
              className="mt-3 flex items-center justify-center rounded-md bg-[#2563eb] px-3 py-2.5 text-[14px] font-bold text-white"
            >
              {user ? t.profile : t.login}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

/** 영문판 페이지가 아직 없는 경로 — /en/... 404 대신 영문 홈으로 보낸다. */
const NO_EN_PATH = /^\/(community|notifications|onboarding|admin|market)(\/|$)/;

/** KR / EN 전환 — 현재 경로를 유지한 채 접두사만 바꾼다. */
function LangToggle({ lang, path }: { lang: Lang; path: string }) {
  const router = useRouter();
  const go = (next: Lang) => {
    if (next === lang) return;
    const search = typeof window !== "undefined" ? window.location.search : "";
    const base =
      next === "en"
        ? NO_EN_PATH.test(path)
          ? "/en"
          : `/en${path === "/" ? "" : path}` || "/en"
        : path;
    router.push(`${base || "/"}${search}`);
  };
  return (
    <div
      className="flex items-center gap-0.5 rounded-md border border-white/15 bg-white/[0.07] p-0.5 text-[10px] font-bold"
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => go("ko")}
        aria-pressed={lang === "ko"}
        className={cn(
          "rounded-[3px] px-1.5 py-1 transition",
          lang === "ko" ? "bg-white text-slate-900" : "text-slate-300 hover:text-white",
        )}
      >
        KR
      </button>
      <button
        type="button"
        onClick={() => go("en")}
        aria-pressed={lang === "en"}
        className={cn(
          "rounded-[3px] px-1.5 py-1 transition",
          lang === "en" ? "bg-white text-slate-900" : "text-slate-300 hover:text-white",
        )}
      >
        EN
      </button>
    </div>
  );
}

function subHref(href: string): { url: string; external: boolean } {
  // 정적 HTML 페이지(예: /sim/origins — public/sim/*.html 로 서빙)와 외부 주소는
  // 앱 라우터가 아니라 새 탭으로 연다.
  if (href.endsWith(".html") || STATIC_SIM_PAGES.includes(href) || /^https?:\/\//i.test(href)) {
    return { url: href, external: true };
  }
  return { url: href, external: false };
}

/** `더보기` — 보조 메뉴 3묶음을 한 판에 펼치는 드롭다운. */
function MoreMenu({
  groups,
  active,
  itemActive,
  lang,
  label,
}: {
  groups: Group[];
  active: boolean;
  itemActive: (href: string) => boolean;
  lang: Lang;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const wrapRef = useRef<HTMLDivElement>(null);

  const openNow = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const closeSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 140);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative flex items-stretch" ref={wrapRef} onMouseEnter={openNow} onMouseLeave={closeSoon}>
      <button
        type="button"
        onClick={() => {
          clearTimeout(closeTimer.current);
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          "relative flex items-center gap-0.5 whitespace-nowrap px-2.5 text-[13.5px] transition-colors",
          active ? "font-bold text-white" : "font-medium text-slate-300 hover:text-white",
        )}
      >
        {label}
        <ChevronDown className={cn("h-3.5 w-3.5 transition", open ? "rotate-180 text-[#fbbf24]" : "text-slate-500")} />
        {active && (
          <span aria-hidden className="absolute inset-x-1.5 bottom-0 h-[2px] rounded-t-[2px] bg-[#f59e0b]" />
        )}
      </button>

      {open && (
        // pt-2 = 버튼과 메뉴 사이를 hover 가능한 다리로 만들어 메뉴가 닫히지 않게 한다.
        <div className="absolute right-0 top-full z-50 pt-2">
          <div className="w-[720px] overflow-hidden rounded-lg border border-white/10 bg-[#0f172a] shadow-e3">
            <div className="grid grid-cols-4 gap-px bg-white/10">
              {groups.map((g) => (
                <div key={g.label} className="bg-[#0f172a] p-2.5">
                  <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                    {g.label}
                  </p>
                  {g.items.map((item) => (
                    <MenuItem
                      key={item.href}
                      item={item}
                      active={itemActive(item.href)}
                      onNavigate={() => setOpen(false)}
                      lang={lang}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-white/10 px-3.5 py-2">
              <span className="text-[11px] text-slate-400">
                {lang === "en" ? "Everything else lives here" : "가끔 쓰는 메뉴는 여기에 모았습니다"}
              </span>
              <Link
                href={localePath(lang, "/about")}
                onClick={() => setOpen(false)}
                className="text-[11px] font-semibold text-slate-300 hover:text-white"
              >
                {lang === "en" ? "About" : "사이트 소개"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuItem({
  item,
  active,
  onNavigate,
  lang,
}: {
  item: Item;
  active: boolean;
  onNavigate: () => void;
  lang: Lang;
}) {
  const { url, external } = subHref(item.href);
  const cls = cn(
    "block rounded-md px-2 py-1.5 transition-colors",
    active ? "bg-white/10 text-white" : "text-slate-200 hover:bg-white/[0.07] hover:text-white",
  );
  const body = (
    <>
      <span className={cn("block text-[12.5px] leading-snug", active && "font-bold")}>{item.label}</span>
      {item.desc && <span className="block text-[10.5px] leading-snug text-slate-400">{item.desc}</span>}
    </>
  );
  return external ? (
    <a href={localePath(lang, url)} target="_blank" rel="noopener noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <Link href={localePath(lang, url)} onClick={onNavigate} className={cls} aria-current={active ? "page" : undefined}>
      {body}
    </Link>
  );
}

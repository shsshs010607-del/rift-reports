"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { Menu, X, Search, Home, ChevronDown } from "lucide-react";
import { STATIC_SIM_PAGES, navGroups } from "@/lib/nav-groups";
import { NotificationBell } from "@/components/layout/notification-bell";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LogoMark } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { localePath, splitLocale, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/use-lang";
import type { User } from "@supabase/supabase-js";

type Group = ReturnType<typeof navGroups>[number];
type Item = Group["items"][number];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const groups = navGroups(lang);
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
  // 쿼리만 다른 항목(/tiers?quiz=1 등)은 경로 활성 판정에서 뺀다.
  // 안 빼면 /tiers 에서 '카드·덱'과 '도구'가 동시에 켜진다.
  const bestPath = groups
    .flatMap((g) => g.items.filter((i) => !i.href.includes("?")).map((i) => i.href))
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
    comingSoon: lang === "en" ? "Coming soon" : "준비 중",
    logo: lang === "en" ? "RIBA.GG home" : "리바지지 홈",
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-outline-variant bg-surface-container-lowest/95 backdrop-blur">
      <div className="mx-auto flex h-[60px] max-w-[1280px] items-center px-4 sm:px-gutter-desktop">
        <Link href={L("/")} aria-label={t.logo} className="mr-3 flex shrink-0 items-center xl:mr-5">
          <LogoMark className="h-8 w-[132px] rounded-md" />
        </Link>

        {/* 큰 메뉴 4개 — 로고 옆에 붙여 시선이 왼쪽에서 오른쪽으로 한 번에 흐르게 한다. */}
        <nav className="hidden items-center gap-0.5 min-[1140px]:flex">
          {groups.map((g) => (
            <GroupMenu
              key={g.label}
              group={g}
              active={groupActive(g)}
              itemActive={itemActive}
              lang={lang}
            />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <form onSubmit={submitSearch} className="relative hidden items-center lg:flex">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-outline" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.search}
              aria-label={t.search}
              className="w-40 rounded-md border border-outline-variant bg-surface-container-low py-1.5 pl-9 pr-3 text-body-sm text-on-surface transition-[width] duration-200 placeholder:text-outline focus:w-56 focus:border-primary focus:bg-surface-container-lowest focus:outline-none 2xl:w-48 2xl:focus:w-64"
            />
          </form>

          <span className="mx-1 hidden h-5 w-px bg-outline-variant lg:block" aria-hidden />

          <LangToggle lang={lang} path={bare} />
          <ThemeToggle />
          <NotificationBell />

          {user ? (
            <Link
              href={L("/me")}
              aria-label={t.profile}
              className="flex items-center gap-2 rounded-full transition hover:opacity-90"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-primary-fixed text-[13px] font-bold text-on-primary-fixed-variant">
                {(user.email ?? "U")[0].toUpperCase()}
              </span>
            </Link>
          ) : (
            <Link
              href={L("/login")}
              className="hidden rounded-md bg-primary px-3 py-1.5 text-[13px] font-bold text-white transition hover:bg-primary-container sm:inline-flex"
            >
              {t.login}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-8 w-8 place-items-center rounded-md border border-outline-variant text-on-surface-variant transition hover:bg-surface-container min-[1140px]:hidden"
            aria-label={t.menu}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* ── 모바일 메뉴: 기능별 묶음 ── */}
      {open && (
        <div className="max-h-[calc(100vh-60px)] overflow-y-auto border-t border-outline-variant/60 bg-surface min-[1140px]:hidden">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-1 px-gutter-desktop py-3">
            <form onSubmit={submitSearch} className="relative mb-1 flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-outline" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t.search}
                aria-label={t.search}
                className="w-full rounded-md border border-outline-variant bg-surface-container-low py-2.5 pl-10 pr-4 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
              />
            </form>
            <Link
              href={L("/")}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-2 rounded-xl px-space-sm py-space-sm text-title-md transition-colors",
                isActive("/")
                  ? "bg-surface-container-high font-bold text-primary"
                  : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
              )}
            >
              <Home className="h-[18px] w-[18px]" />
              {t.home}
            </Link>
            {groups.map((g) => (
              <div key={g.label} className="mt-2">
                <div className="px-space-sm pb-1 text-label-sm font-bold uppercase tracking-wide text-outline">
                  {g.label}
                </div>
                {g.items.map((item) => {
                  const { url, external, disabled } = subHref(item.href);
                  const rule = item.divider ? (
                    <div className="my-1 ml-space-sm border-t border-outline-variant/50" />
                  ) : null;
                  if (disabled)
                    return (
                      <Fragment key={item.href}>
                        {rule}
                        <span className="block px-space-sm py-2 text-body-md text-on-surface-variant/60">
                          {item.label} · {t.comingSoon}
                        </span>
                      </Fragment>
                    );
                  const cls = cn(
                    "block rounded-xl px-space-sm py-2.5 text-body-lg transition-colors",
                    itemActive(item.href)
                      ? "bg-surface-container-high font-bold text-primary"
                      : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
                  );
                  return (
                    <Fragment key={item.href}>
                      {rule}
                      {external ? (
                        <a
                          href={L(url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cls}
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link href={L(url)} onClick={() => setOpen(false)} className={cls}>
                          {item.label}
                        </Link>
                      )}
                    </Fragment>
                  );
                })}
              </div>
            ))}
            <Link
              href={L(user ? "/me" : "/login")}
              onClick={() => setOpen(false)}
              className="btn-primary mt-space-sm"
            >
              {user ? t.profile : t.login}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

/** KR / EN 전환 — 현재 경로를 유지한 채 접두사만 바꾼다. */
function LangToggle({ lang, path }: { lang: Lang; path: string }) {
  const router = useRouter();
  const go = (next: Lang) => {
    if (next === lang) return;
    const search = typeof window !== "undefined" ? window.location.search : "";
    const base = next === "en" ? `/en${path === "/" ? "" : path}` || "/en" : path;
    router.push(`${base || "/"}${search}`);
  };
  return (
    <div
      className="flex items-center gap-0.5 rounded-md border border-outline-variant bg-surface-container-low p-0.5 text-label-sm font-bold"
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => go("ko")}
        aria-pressed={lang === "ko"}
        className={cn(
          "rounded-[3px] px-1.5 py-1 transition",
          lang === "ko" ? "bg-primary text-white" : "text-on-surface-variant hover:text-on-surface",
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
          lang === "en" ? "bg-primary text-white" : "text-on-surface-variant hover:text-on-surface",
        )}
      >
        EN
      </button>
    </div>
  );
}

function subHref(href: string): { url: string; external: boolean; disabled: boolean } {
  // 정적 HTML 페이지(예: /sim/origins — public/sim/*.html 로 서빙)와 외부 주소는
  // 앱 라우터가 아니라 새 탭으로 연다.
  if (href.endsWith(".html") || STATIC_SIM_PAGES.includes(href) || /^https?:\/\//i.test(href)) {
    return { url: href, external: true, disabled: false };
  }
  return { url: href, external: false, disabled: false };
}

function GroupMenu({
  group,
  active,
  itemActive,
  lang,
}: {
  group: Group;
  active: boolean;
  itemActive: (href: string) => boolean;
  lang: Lang;
}) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const openNow = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const closeSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  return (
    <div className="relative" onMouseEnter={openNow} onMouseLeave={closeSoon}>
      <button
        type="button"
        onClick={() => {
          clearTimeout(closeTimer.current);
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          "flex items-center gap-0.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-[14px] transition-colors",
          active
            ? "bg-primary-fixed font-bold text-primary"
            : "font-medium text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
        )}
      >
        {group.label}
        <ChevronDown
          className={cn("h-3.5 w-3.5 text-outline transition", open && "rotate-180 text-primary")}
        />
      </button>

      {open && (
        // pt-2 = 버튼과 메뉴 사이를 hover 가능한 다리로 만들어 메뉴가 닫히지 않게 한다.
        <div className="absolute left-0 top-full z-50 pt-2">
          <div className="min-w-[230px] overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest py-1 shadow-e2">
            {group.items.map((item) => (
              <Fragment key={item.href}>
                {item.divider && <div className="my-1 border-t border-outline-variant/50" />}
                <MenuItem
                  item={item}
                  active={itemActive(item.href)}
                  onNavigate={() => setOpen(false)}
                  lang={lang}
                />
              </Fragment>
            ))}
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
  const { url, external, disabled } = subHref(item.href);
  if (disabled) {
    return (
      <span className="flex items-center justify-between px-3.5 py-2 text-body-sm text-on-surface-variant/60">
        {item.label}
        <span className="text-label-sm">{lang === "en" ? "Soon" : "준비 중"}</span>
      </span>
    );
  }
  const cls = cn(
    "block px-3.5 py-2 transition-colors hover:bg-surface-container",
    active ? "text-primary" : "text-on-surface",
  );
  const body = (
    <>
      <span className={cn("block text-body-md", active && "font-bold")}>{item.label}</span>
      {item.desc && <span className="block text-label-sm text-on-surface-variant">{item.desc}</span>}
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

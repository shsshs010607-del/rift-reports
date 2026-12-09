"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useLang } from "@/lib/i18n/use-lang";

/**
 * 카드 검색창.
 *
 * useSearchParams 를 쓰지 않는다 — /cards 는 정적(ISR) 페이지라서, URL 을 읽는 클라이언트
 * 컴포넌트는 Suspense 폴백으로만 프리렌더되고 검색창이 정적 HTML 에서 사라진다.
 * 지금 필터는 제출 시점에 window.location.search 로 직접 읽어 유지한다.
 */
export function CardSearchBox({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const lang = useLang();
  const base = lang === "en" ? "/en/cards" : "/cards";
  const [value, setValue] = useState(initial);

  // ?q=… 로 바로 들어온 경우 주소의 검색어를 채운다(정적 HTML 에는 URL 이 없으므로 마운트 후 반영).
  useEffect(() => {
    setValue(new URLSearchParams(window.location.search).get("q") ?? "");
  }, []);

  const go = (q: string) => {
    const next = new URLSearchParams(window.location.search);
    next.delete("page");
    if (q) next.set("q", q);
    else next.delete("q");
    const qs = next.toString();
    router.push(qs ? `${base}?${qs}` : base, { scroll: false });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        go(value.trim());
      }}
      className="group relative"
    >
      <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-soft transition group-focus-within:text-primary" />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={
          lang === "en"
            ? "Search card name, text or term (e.g. Ahri, Ganking, Conquer)"
            : "카드명 · 효과 · 용어 검색 (예: 아리, Ganking, 정복)"
        }
        className="w-full rounded-2xl border-2 border-line bg-card py-4 pl-14 pr-32 text-body-lg text-ink shadow-e1 outline-none transition placeholder:text-ink-soft/60 focus:border-primary focus:shadow-e2 focus:ring-4 focus:ring-primary/10"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            go("");
          }}
          className="absolute right-[92px] top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition hover:bg-subcanvas hover:text-ink"
          aria-label={lang === "en" ? "Clear" : "지우기"}
        >
          <X className="h-4 w-4" />
        </button>
      )}
      <button
        type="submit"
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-primary px-5 py-2.5 text-label-lg font-bold text-white shadow-[0_4px_14px_rgba(70,72,212,0.3)] transition hover:bg-primary-container"
      >
        {lang === "en" ? "Search" : "검색"}
      </button>
    </form>
  );
}

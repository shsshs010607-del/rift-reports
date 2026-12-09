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
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-outline transition group-focus-within:text-primary" />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={
          lang === "en"
            ? "Search card name, text or term (e.g. Ahri, Ganking, Conquer)"
            : "카드명 · 효과 · 용어 검색 (예: 아리, Ganking, 정복)"
        }
        className="w-full rounded-md border border-outline-variant bg-surface-container-lowest py-3 pl-11 pr-32 text-[14px] text-on-surface outline-none transition placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/10"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            go("");
          }}
          className="absolute right-[88px] top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-[3px] text-outline transition hover:bg-surface-container hover:text-on-surface"
          aria-label={lang === "en" ? "Clear" : "지우기"}
        >
          <X className="h-4 w-4" />
        </button>
      )}
      <button
        type="submit"
        className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-[4px] bg-primary px-4 py-2 text-[12px] font-bold text-white transition hover:bg-primary-container"
      >
        {lang === "en" ? "Search" : "검색"}
      </button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useLang } from "@/lib/i18n/use-lang";

/** 홈 상단 — 카드 DB 빠른 검색. */
export function HomeCardSearch() {
  const router = useRouter();
  const lang = useLang();
  const base = lang === "en" ? "/en/cards" : "/cards";
  const [q, setQ] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    router.push(term ? `${base}?q=${encodeURIComponent(term)}` : base);
  }

  return (
    <form onSubmit={submit} className="relative flex w-full items-center">
      <Search className="pointer-events-none absolute left-3 h-4 w-4 text-outline" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={lang === "en" ? "Search cards by name or text" : "카드명, 효과 텍스트로 검색"}
        aria-label={lang === "en" ? "Search cards" : "카드 검색"}
        className="h-10 w-full rounded-md border border-outline-variant bg-surface-container-low pl-9 pr-[68px] text-[13px] text-on-surface placeholder:text-outline focus:border-primary focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/10"
      />
      <button
        type="submit"
        className="absolute right-1 top-1 grid h-8 place-items-center rounded-[4px] bg-primary px-3 text-[12px] font-bold text-white transition hover:bg-primary-container"
      >
        {lang === "en" ? "Search" : "검색"}
      </button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useLang } from "@/lib/i18n/use-lang";
import { cn } from "@/lib/utils";

/**
 * 홈 상단 — 카드 DB 빠른 검색.
 * `tone="dark"` 는 히어로 배너(어두운 남색) 위에서 쓰는 큰 검색창이다.
 */
export function HomeCardSearch({ tone = "light" }: { tone?: "light" | "dark" }) {
  const router = useRouter();
  const lang = useLang();
  const base = lang === "en" ? "/en/cards" : "/cards";
  const [q, setQ] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    router.push(term ? `${base}?q=${encodeURIComponent(term)}` : base);
  }

  const dark = tone === "dark";

  return (
    <form onSubmit={submit} className="relative flex w-full items-center">
      <Search
        className={cn(
          "pointer-events-none absolute h-4 w-4",
          dark ? "left-3.5 text-slate-400" : "left-3 text-outline",
        )}
      />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={
          dark
            ? lang === "en"
              ? "Search cards"
              : "카드 이름이나 효과로 검색"
            : lang === "en"
              ? "Search cards by name or text"
              : "카드명, 효과 텍스트로 검색"
        }
        aria-label={lang === "en" ? "Search cards" : "카드 검색"}
        className={cn(
          "w-full text-on-surface placeholder:text-outline focus:outline-none",
          dark
            ? "h-11 rounded-lg border border-white/20 bg-white/[0.97] pl-10 pr-[84px] text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/40"
            : "h-10 rounded-md border border-outline-variant bg-surface-container-low pl-9 pr-[68px] text-[13px] focus:border-primary focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/10",
        )}
      />
      <button
        type="submit"
        className={cn(
          "absolute grid place-items-center rounded-[4px] bg-primary font-bold text-white transition hover:bg-primary-container",
          dark
            ? "right-1.5 top-1.5 h-8 bg-[#2563eb] px-4 text-[12.5px] hover:bg-[#1d4ed8]"
            : "right-1 top-1 h-8 px-3 text-[12px]",
        )}
      >
        {lang === "en" ? "Search" : "검색"}
      </button>
    </form>
  );
}

"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CardSortKey } from "@/lib/cards/query";
import { useLang } from "@/lib/i18n/use-lang";

export type { CardSortKey };

const SORTS: { key: CardSortKey; label: string; labelEn: string }[] = [
  { key: "cost", label: "코스트", labelEn: "Cost" },
  { key: "number", label: "수집번호", labelEn: "Number" },
  { key: "power", label: "위력", labelEn: "Might" },
  { key: "name", label: "이름", labelEn: "Name" },
];

/**
 * 카드 목록 정렬 — 기준 버튼 + 오름/내림차순 토글. URL ?sort=&dir= 로 반영.
 *
 * 현재 정렬 상태는 `search`(쿼리스트링)로 받는다. useSearchParams 를 쓰면 정적 /cards 의
 * 프리렌더에서 이 바가 통째로 폴백이 되므로, 페이지·필터 목록이 아는 값을 그대로 넘긴다.
 */
export function CardSortBar({ search = "" }: { search?: string }) {
  const router = useRouter();
  const lang = useLang();
  const base = lang === "en" ? "/en/cards" : "/cards";
  const [pending, start] = useTransition();
  const params = new URLSearchParams(search);

  const sort = (params.get("sort") as CardSortKey) || "cost";
  const dir = params.get("dir") === "desc" ? "desc" : "asc";

  const push = (nextSort: CardSortKey, nextDir: "asc" | "desc") => {
    const next = new URLSearchParams(search);
    next.delete("page");
    if (nextSort === "cost") next.delete("sort");
    else next.set("sort", nextSort);
    if (nextDir === "asc") next.delete("dir");
    else next.set("dir", nextDir);
    const qs = next.toString();
    start(() => router.push(qs ? `${base}?${qs}` : base, { scroll: false }));
  };

  return (
    <div
      aria-busy={pending}
      className={cn(
        "mb-3 flex flex-wrap items-center gap-1 text-label-sm transition-opacity",
        pending && "opacity-60",
      )}
    >
      <span className="mr-0.5 text-ink-soft">{lang === "en" ? "Sort" : "정렬"}</span>
      {SORTS.map((s) => (
        <button
          key={s.key}
          type="button"
          onClick={() => push(s.key, dir)}
          className={cn(
            "rounded-lg px-2 py-1 font-semibold transition",
            sort === s.key
              ? "bg-primary text-white"
              : "text-ink-soft hover:bg-subcanvas hover:text-ink",
          )}
        >
          {lang === "en" ? s.labelEn : s.label}
        </button>
      ))}
      <button
        type="button"
        onClick={() => push(sort, dir === "asc" ? "desc" : "asc")}
        aria-label={
          lang === "en" ? (dir === "asc" ? "Ascending" : "Descending") : dir === "asc" ? "오름차순" : "내림차순"
        }
        className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 font-semibold text-ink-soft transition hover:bg-subcanvas hover:text-ink"
      >
        {dir === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />}
        {lang === "en" ? (dir === "asc" ? "Asc" : "Desc") : dir === "asc" ? "오름차순" : "내림차순"}
      </button>
    </div>
  );
}

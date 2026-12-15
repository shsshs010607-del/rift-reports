"use client";

import { useState } from "react";
import { Check, Code, Copy } from "lucide-react";

import { copyText } from "@/lib/clipboard";
import { useLang } from "@/lib/i18n/use-lang";
import { cn } from "@/lib/utils";

type Lang = "ko" | "en";
type Done = Lang | "code" | "fail" | null;

/**
 * 덱리스트 복사 묶음 — 카드 이름을 한글/영문 중에 골라 복사한다.
 *
 * 리포트 본문(DeckShowcase)·덱 시뮬레이터·메타 덱 카드가 같은 모양, 같은 라벨,
 * 같은 반응(복사됨 1.6초)을 쓰도록 이 한 곳에 모았다. 덱 코드(rr1…)가 있으면
 * 오른쪽에 작은 아이콘 버튼으로 남겨 둔다 — 코드가 필요한 사람을 위한 보조 동작.
 */
export function DecklistCopyButtons({
  ko,
  en,
  code,
  hint = true,
  className,
}: {
  /** 한글 카드명 덱리스트 */
  ko: string;
  /** 영문 카드명 덱리스트 (리프트아틀라스 임포트 형식) */
  en: string;
  /** 원본 덱 코드. 있으면 작은 '코드' 아이콘 버튼을 함께 보여 준다. */
  code?: string | null;
  /** 버튼 아래 한 줄 안내 */
  hint?: boolean;
  className?: string;
}) {
  const isEn = useLang() === "en";
  const T = (korean: string, english: string) => (isEn ? english : korean);
  const [done, setDone] = useState<Done>(null);

  const empty = !ko.trim() && !en.trim();
  const codes = code?.trim() ? code.trim() : null;

  const run = async (which: Lang | "code") => {
    const text = which === "ko" ? ko : which === "en" ? en : (codes ?? "");
    if (!text.trim()) return;
    const ok = await copyText(text);
    setDone(ok ? which : "fail");
    setTimeout(() => setDone((v) => (v === which || v === "fail" ? null : v)), 1600);
  };

  const langButton = (which: Lang) => {
    const copied = done === which;
    const failed = done === "fail";
    const label = failed
      ? T("복사 실패", "Copy failed")
      : copied
        ? T("복사됨!", "Copied!")
        : which === "en"
          ? T("영문 복사", "Copy EN")
          : T("한글 복사", "Copy KO");
    const full = which === "en" ? T("영문 덱리스트 복사 (리프트아틀라스 형식)", "Copy decklist in English (LiftAtlas format)") : T("한글 덱리스트 복사", "Copy decklist in Korean");
    return (
      <button
        key={which}
        type="button"
        onClick={() => run(which)}
        disabled={empty}
        title={full}
        aria-label={full}
        className={cn(
          "inline-flex min-h-9 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-label-sm font-bold transition",
          copied
            ? "border-emerald/60 bg-emerald/10 text-emerald"
            : failed
              ? "border-error/50 bg-error/10 text-error"
              : "border-line bg-card text-ink-soft hover:border-primary/40 hover:text-ink",
          empty && "cursor-not-allowed opacity-40",
        )}
      >
        {copied ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
        <span className="truncate">{label}</span>
      </button>
    );
  };

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-stretch gap-1.5" role="group" aria-label={T("덱리스트 복사", "Copy decklist")}>
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-1.5">{(["ko", "en"] as const).map(langButton)}</div>
        {codes && (
          <button
            type="button"
            onClick={() => run("code")}
            title={T("덱 코드 복사", "Copy deck code")}
            aria-label={T("덱 코드 복사", "Copy deck code")}
            className={cn(
              "grid w-9 shrink-0 place-items-center rounded-lg border transition",
              done === "code"
                ? "border-emerald/60 bg-emerald/10 text-emerald"
                : "border-line bg-card text-ink-soft hover:border-primary/40 hover:text-ink",
            )}
          >
            {done === "code" ? <Check className="h-4 w-4" /> : <Code className="h-4 w-4" />}
          </button>
        )}
      </div>
      {hint && (
        <p className="text-[10.5px] leading-tight text-outline">
          {T(
            "리프트아틀라스 붙여넣기 형식 · 영문은 해외 툴, 한글은 이 사이트 임포터용",
            "LiftAtlas paste format · EN for other tools, KO for this site's importer",
          )}
        </p>
      )}
      <span className="sr-only" role="status" aria-live="polite">
        {done === "code"
          ? T("덱 코드를 복사했습니다.", "Deck code copied.")
          : done === "ko"
            ? T("한글 덱리스트를 복사했습니다.", "Korean decklist copied.")
            : done === "en"
              ? T("영문 덱리스트를 복사했습니다.", "English decklist copied.")
              : done === "fail"
                ? T("복사하지 못했습니다. 브라우저 권한을 확인하세요.", "Copy failed. Check the browser permission.")
                : ""}
      </span>
    </div>
  );
}

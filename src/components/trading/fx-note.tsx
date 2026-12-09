"use client";

import type { FxRate } from "@/lib/fx";
import { useLang } from "@/lib/i18n/use-lang";

/** "1 USD ≈ ₩1,385 · 2026-09-07 기준" 환율 표기. */
export function FxNote({ fx, className = "" }: { fx: FxRate; className?: string }) {
  const lang = useLang();
  const en = lang === "en";
  return (
    <span className={`text-body-sm text-ink-soft ${className}`}>
      JustTCG · 1&nbsp;USD ≈ ₩{fx.usdKrw.toLocaleString("ko-KR")}
      <span className="text-ink-soft/70">
        {" "}
        · {fx.asOf} {en ? "rate" : "기준"}
        {fx.live ? "" : en ? " (reference)" : " (참고)"}
      </span>
    </span>
  );
}

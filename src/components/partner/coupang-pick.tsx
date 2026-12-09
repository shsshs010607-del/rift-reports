"use client";

import { ShoppingBag } from "lucide-react";
import { useLang } from "@/lib/i18n/use-lang";

/**
 * 쿠팡 파트너스 링크 — 화면을 해치지 않게 목록 맨 아래에 한 줄로만.
 *
 * 쿠팡 파트너스 활동 고지 문구가 링크 바로 아래에 있어야 하므로 두 요소를 한 덩어리로 둔다.
 * (최종 승인 심사에서 이 화면을 캡처해 제출한다.)
 */
const COUPANG_URL = "https://link.coupang.com/a/jjaMTxIqku";

export function CoupangPick({ className }: { className?: string }) {
  const lang = useLang();
  const en = lang === "en";
  return (
    <aside className={className}>
      <div className="flex flex-col gap-1.5 border-t border-line/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <a
          href={COUPANG_URL}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="group inline-flex items-center gap-2 text-body-sm font-semibold text-ink-soft transition hover:text-primary-strong"
        >
          <ShoppingBag className="h-4 w-4" />
          {en ? "Browse Riftbound cards and goods (Coupang)" : "리프트바운드 카드·굿즈 구경하기"}
          <span className="transition group-hover:translate-x-0.5">→</span>
        </a>
        <p className="text-[11px] leading-relaxed text-ink-soft/70">
          {en
            ? "This page is part of Coupang Partners and may earn a small commission."
            : "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다."}
        </p>
      </div>
    </aside>
  );
}

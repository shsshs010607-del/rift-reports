"use client";

import { ShoppingBag } from "lucide-react";
import { useLang } from "@/lib/i18n/use-lang";
import { cn } from "@/lib/utils";

/**
 * 쿠팡 파트너스 링크 — 화면을 해치지 않게 목록 맨 아래에 한 줄로만.
 *
 * 쿠팡 파트너스 활동 고지 문구가 링크 바로 아래에 있어야 하므로 두 요소를 한 덩어리로 둔다.
 * (최종 승인 심사에서 이 화면을 캡처해 제출한다.)
 */
const COUPANG_URL = "https://link.coupang.com/a/jjaMTxIqku";

const DISCLOSURE = "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";

export function CoupangPick({ className }: { className?: string }) {
  const lang = useLang();
  // 한국 쿠팡 파트너스 링크 — 영문판에는 노출하지 않는다.
  if (lang === "en") return null;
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
          리프트바운드 카드·굿즈 구경하기
          <span className="transition group-hover:translate-x-0.5">→</span>
        </a>
        <p className="text-[11px] leading-relaxed text-ink-soft/70">{DISCLOSURE}</p>
      </div>
    </aside>
  );
}

/**
 * 화면 흐름에 스며드는 한 줄짜리 쿠팡 용품 링크 — 덱 시뮬레이터·카드 정보용.
 *
 * 배너 박스·강조색 없이 본문과 같은 톤의 작은 텍스트 링크로 두고, 대가성 고지 문구를
 * 바로 옆에 같은 크기로 붙인다. 영문판에는 노출하지 않는다.
 */
export function CoupangInline({ className, label }: { className?: string; label?: string }) {
  const lang = useLang();
  if (lang === "en") return null;
  return (
    <aside className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-label-sm text-ink-soft", className)}>
      <a
        href={COUPANG_URL}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="group inline-flex items-center gap-1 font-medium text-ink-soft underline decoration-line underline-offset-2 transition hover:text-ink hover:decoration-ink"
      >
        <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden />
        {label ?? "덱 챙길 때 슬리브·덱박스·플레이매트 보기"}
        <span aria-hidden className="transition group-hover:translate-x-0.5">↗</span>
      </a>
      <span className="text-[11px] leading-relaxed text-ink-soft/60">{DISCLOSURE}</span>
    </aside>
  );
}

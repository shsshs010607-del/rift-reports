import { ArrowUpRight, Instagram } from "lucide-react";

import { SITE } from "@/lib/constants";
import { pick, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const BRAND = "#c13584";
const ready = (href: string) => Boolean(href) && href !== "#";

/**
 * 공식 인스타그램(@ribagg.kr) 팔로우 한 줄 배너.
 * 홈·리포트 하단처럼 본문이 끝나는 자리에 얇은 1px 보더로만 둔다(그라데이션 없음).
 * 링크 미확정("#")이면 아무것도 그리지 않는다.
 */
export function InstaFollowBar({ lang, className }: { lang: Lang; className?: string }) {
  if (!ready(SITE.instagram)) return null;
  const en = lang === "en";

  return (
    <a
      href={SITE.instagram}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex items-center gap-3 rounded-md border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 transition-colors",
        "hover:border-[#c13584]/55 hover:bg-white",
        className,
      )}
    >
      <span
        className="grid h-7 w-7 shrink-0 place-items-center rounded-[6px]"
        style={{ backgroundColor: `${BRAND}14`, color: BRAND }}
      >
        <Instagram className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12.5px] font-bold leading-tight text-on-surface">
          {pick(lang, "인스타그램", "Instagram")}{" "}
          <span className="font-mono text-[11.5px] font-semibold text-on-surface-variant">
            {SITE.instagramHandle}
          </span>
        </span>
        <span className="mt-0.5 block truncate text-[11.5px] leading-tight text-on-surface-variant">
          {pick(
            lang,
            "1팩 운빨 챌린지 · 메타 1분 요약 · 카드 뉴스",
            "Pack pulls, 1-minute meta recaps, card news",
          )}
        </span>
      </span>
      <span
        className="flex shrink-0 items-center gap-0.5 text-[11.5px] font-bold"
        style={{ color: BRAND }}
      >
        {pick(lang, "팔로우", "Follow")}
        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </a>
  );
}

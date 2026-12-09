import { ArrowUpRight } from "lucide-react";
import { SITE, RIFTBOUND_NEWS } from "@/lib/constants";
import { fmtKstDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { pick, type Lang } from "@/lib/i18n";
import { Panel, PanelHeader } from "@/components/ui/panel";

const TAG_STYLE: Record<string, string> = {
  공지: "bg-primary-fixed text-on-primary-fixed-variant",
  대회: "bg-secondary-fixed text-on-secondary-fixed-variant",
  이벤트: "bg-tertiary-fixed text-on-tertiary-fixed",
};

/** 리프트바운드 공식 소식 (수동 큐레이션) + 공식 채널 링크. */
export function OfficialLinks({ className, lang }: { className?: string; lang: Lang }) {
  const news = RIFTBOUND_NEWS.slice(0, 3);

  return (
    <Panel className={className} labelledBy="home-official-title">
      <PanelHeader
        title={pick(lang, "공식 소식", "Official news")}
        href={SITE.officialSite}
        linkLabel="playriftbound.com"
      />
      <ul className="divide-y divide-outline-variant/70">
        {news.map((n) => (
          <li key={n.url}>
            <a
              href={n.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2 px-3.5 py-2.5 transition hover:bg-surface-container-low"
            >
              <span
                className={cn(
                  "shrink-0 rounded-[3px] px-1.5 py-0.5 text-[10px] font-semibold",
                  TAG_STYLE[n.tag] ?? "bg-surface-container text-on-surface-variant",
                )}
              >
                {pick(lang, n.tag, n.tagEn)}
              </span>
              <span className="min-w-0 flex-1 truncate text-[13px] text-on-surface group-hover:text-primary">
                {pick(lang, n.title, n.titleEn)}
              </span>
              <time className="shrink-0 text-[11px] text-outline" dateTime={n.date}>
                {fmtKstDate(n.date)}
              </time>
            </a>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-1.5 border-t border-outline-variant/80 px-3.5 py-2.5">
        {[
          { href: SITE.officialSite, label: pick(lang, "공식 홈페이지", "Official site") },
          { href: SITE.officialTwitter, label: pick(lang, "공식 X", "Official X") },
          { href: SITE.officialYoutube, label: pick(lang, "공식 유튜브", "Official YouTube") },
        ].map((l) => (
          <a
            key={l.href}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 rounded-[3px] bg-surface-container px-2 py-1 text-[11px] font-semibold text-on-surface-variant transition hover:bg-surface-container-high hover:text-on-surface"
          >
            {l.label}
            <ArrowUpRight className="h-3 w-3 opacity-70" />
          </a>
        ))}
      </div>
    </Panel>
  );
}

"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";

import type { Tournament } from "@/lib/types/database";
import { KR_SIDO, KR_SIDO_EN } from "@/lib/constants";
import { useLang } from "@/lib/i18n/use-lang";
import { cn } from "@/lib/utils";
import {
  TournamentCard,
  STATUS_LABEL,
  STATUS_LABEL_EN,
  CATEGORY_LABEL,
  CATEGORY_LABEL_EN,
  categoryOf,
  EVENT_TYPES,
  eventTypeOf,
  type EventType,
} from "@/components/tournaments/tournament-card";
import { TournamentCalendar } from "@/components/tournaments/tournament-calendar";
import { EVENT_TYPES_EN } from "@/components/tournaments/tournament-card";

const STATUS_ORDER: Tournament["status"][] = ["ongoing", "upcoming", "finished"];
const CATEGORIES = ["all", "official", "shop", "community"] as const;
type Cat = (typeof CATEGORIES)[number];
type EvType = "all" | EventType;

function regionOf(t: Tournament): string {
  if (t.is_online) return "온라인";
  const hit = KR_SIDO.find((s) => t.location?.includes(s));
  return hit ?? "기타";
}

export function TournamentsView({ tournaments }: { tournaments: Tournament[] }) {
  const lang = useLang();
  const en = lang === "en";
  const T = (ko: string, english: string) => (en ? english : ko);
  const [cat, setCat] = useState<Cat>("all");
  const [region, setRegion] = useState<string>("all");
  const [evType, setEvType] = useState<EvType>("all");
  // null = 사용자가 아직 안 만짐 → 데스크톱(md+)은 펼침, 모바일은 접힘(달력이 목록을 화면 아래로 밀어내서). CSS 로 갈라 하이드레이션 깜빡임이 없다.
  const [calendarOpen, setCalendarOpen] = useState<boolean | null>(null);

  const eventTypes = useMemo(
    () => EVENT_TYPES.filter((et) => tournaments.some((t) => eventTypeOf(t) === et)),
    [tournaments],
  );

  const regions = useMemo(() => {
    const set = new Set(tournaments.map(regionOf));
    // 시/도 순서 유지 + 온라인/기타는 뒤로
    const ordered = [
      ...KR_SIDO.filter((s) => set.has(s)),
      ...["온라인", "기타"].filter((s) => set.has(s)),
    ];
    return ordered;
  }, [tournaments]);

  const filtered = useMemo(
    () =>
      tournaments.filter(
        (t) =>
          (cat === "all" || categoryOf(t) === cat) &&
          (region === "all" || regionOf(t) === region) &&
          (evType === "all" || eventTypeOf(t) === evType),
      ),
    [tournaments, cat, region, evType],
  );

  const groups = STATUS_ORDER.map((status) => ({
    status,
    items: filtered.filter((t) => t.status === status),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="flex flex-col gap-8">
      {/* 필터 */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-line/70 bg-card p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-label-sm font-bold text-ink-soft">{T("유형", "Type")}</span>
          {CATEGORIES.map((c) => (
            <Chip key={c} on={cat === c} onClick={() => setCat(c)}>
              {c === "all" ? T("전체", "All") : en ? CATEGORY_LABEL_EN[c] : CATEGORY_LABEL[c]}
            </Chip>
          ))}
        </div>
        {eventTypes.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-label-sm font-bold text-ink-soft">{T("대회 종류", "Event series")}</span>
            <Chip on={evType === "all"} onClick={() => setEvType("all")}>
              {T("전체", "All")}
            </Chip>
            {eventTypes.map((et) => (
              <Chip key={et} on={evType === et} onClick={() => setEvType(et)}>
                {en ? EVENT_TYPES_EN[et] : et}
              </Chip>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-label-sm font-bold text-ink-soft">{T("지역", "Region")}</span>
          <Chip on={region === "all"} onClick={() => setRegion("all")}>
            {T("전체", "All")}
          </Chip>
          {regions.map((r) => (
            <Chip key={r} on={region === r} onClick={() => setRegion(r)}>
              {en ? (KR_SIDO_EN[r] ?? (r === "온라인" ? "Online" : "Other")) : r}
            </Chip>
          ))}
        </div>
      </div>

      <section>
        <button
          type="button"
          onClick={() =>
            setCalendarOpen((v) => !(v ?? window.matchMedia("(min-width: 768px)").matches))
          }
          aria-expanded={calendarOpen ?? undefined}
          className="section-title mb-3 flex w-full items-center gap-1.5 text-left"
        >
          {T("달력", "Calendar")}
          <ChevronDown
            className={cn(
              "h-4 w-4 text-ink-soft transition-transform",
              calendarOpen === null ? "-rotate-90 md:rotate-0" : !calendarOpen && "-rotate-90",
            )}
          />
        </button>
        <div className={calendarOpen === null ? "hidden md:block" : calendarOpen ? "block" : "hidden"}>
          <TournamentCalendar tournaments={filtered} />
        </div>
      </section>

      {groups.length === 0 ? (
        <p className="rounded-2xl border border-line bg-card p-10 text-center text-body-md text-ink-soft">
          {T("조건에 맞는 대회가 없습니다.", "No events match these filters.")}
        </p>
      ) : (
        groups.map((g) => (
          <section key={g.status}>
            <h2 className="section-title mb-3">
              {en ? STATUS_LABEL_EN[g.status] : STATUS_LABEL[g.status]}
              <span className="ml-2 text-body-sm font-normal text-ink-soft">{g.items.length}</span>
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((t) => (
                <li key={t.id}>
                  <TournamentCard t={t} lang={lang} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

function Chip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-3 py-1 text-label-sm font-bold transition",
        on ? "bg-primary text-white shadow-sm" : "bg-subcanvas text-ink-soft hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

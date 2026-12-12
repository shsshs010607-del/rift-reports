"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  Heart,
  Layers,
  Loader2,
  Trash2,
  Trophy,
} from "lucide-react";

import { CARD_DOMAINS, CARD_SETS } from "@/lib/constants";
import { normLegend } from "@/lib/legend-name";
import { parseDeckCodeRefs } from "@/lib/deck/deck-code";
import { formatDecklistImport } from "@/lib/deck/deck-text";
import type { MetaDeckView } from "@/lib/meta-decks";
import { deleteMetaDeck } from "@/app/admin/actions";
import { saveDeck } from "@/lib/actions/decks";
import { useIsStaff } from "@/lib/use-is-staff";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n/use-lang";

const SET_LABEL = Object.fromEntries(CARD_SETS.map((s) => [s.code, s.label]));

const DOMAIN = Object.fromEntries(CARD_DOMAINS.map((d) => [d.slug, d]));
const shortLegend = (name: string | null) => (name ?? "").split(/[,–-]/)[0].trim() || "레전드";

/** 카드 ref(A299) → 미리보기·복사용 이름(en/ko)과 타입. 서버가 덱에 쓰인 카드만 골라 넘긴다. */
export type DeckCardIndex = Record<string, { n: string; en?: string; ko?: string; t: string }>;

/** 클립보드 복사 — https 가 아닌 환경이나 권한이 막힌 브라우저까지 처리. */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 아래 폴백 */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function MetaDeckBrowser({
  decks,
  images,
  cardIndex,
}: {
  decks: MetaDeckView[];
  images: Record<string, string>;
  cardIndex: DeckCardIndex;
}) {
  const isStaff = useIsStaff();
  const lang = useLang();
  const en = lang === "en";
  const T = (ko: string, english: string) => (en ? english : ko);
  const [list, setList] = useState(decks);

  const legends = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of list) if (d.legend_name) m.set(d.legend_name, (m.get(d.legend_name) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [list]);

  // ?legend=Kai'Sa 같은 유입(리포트·티어에서 링크)용 — useSearchParams 를 쓰면 덱 목록이
  // CSR 로 밀려 정적 HTML 이 비므로, 마운트 후 window.location 에서 한 번만 읽는다.
  const [urlLegend, setUrlLegend] = useState<string | null>(null);
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("legend");
    if (raw) setUrlLegend(raw);
  }, []);
  const initialLegend = useMemo(() => {
    if (!urlLegend) return null;
    const k = normLegend(urlLegend);
    const first2 = k.split(" ").slice(0, 2).join(" ");
    return legends.find(([n]) => normLegend(n) === k || normLegend(n).startsWith(first2))?.[0] ?? null;
  }, [urlLegend, legends]);

  // 덱들이 쓰는 확장팩 목록 (CARD_SETS 순서, 실제 등장하는 것만) + 각 개수
  const setCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of list) for (const s of d.sets) m.set(s, (m.get(s) ?? 0) + 1);
    return CARD_SETS.map((s) => [s.code, m.get(s.code) ?? 0] as const).filter(([, n]) => n > 0);
  }, [list]);

  const [legend, setLegend] = useState<string | null>(null);
  const [set, setSet] = useState<string | null>(null);
  const [tourneyOnly, setTourneyOnly] = useState(false);
  const [deleting, startDelete] = useTransition();
  const [err, setErr] = useState<string | null>(null);

  // URL 로 들어온 레전드가 있으면 (처음 한 번) 필터를 맞춘다.
  useEffect(() => {
    if (initialLegend) setLegend(initialLegend);
  }, [initialLegend]);

  const shown = list.filter(
    (d) =>
      (!legend || d.legend_name === legend) &&
      (!set || d.sets.includes(set)) &&
      (!tourneyOnly || d.is_tournament),
  );
  const tourneyCount = list.filter((d) => d.is_tournament).length;

  const onDelete = (deck: MetaDeckView) => {
    if (!confirm(en ? `Delete the meta deck "${deck.name}"?` : `메타 덱 "${deck.name}" 을(를) 삭제할까요?`)) return;
    startDelete(async () => {
      const res = await deleteMetaDeck(deck.id);
      if (res.error) setErr(res.error);
      else {
        setErr(null);
        setList((r) => r.filter((x) => x.id !== deck.id));
      }
    });
  };

  return (
    <div className="mt-4">
      {/* 필터 바 */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTourneyOnly((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-label-sm font-bold transition",
              tourneyOnly
                ? "border-amber-500 bg-amber-500/12 text-amber-700 dark:text-amber-300"
                : "border-line bg-card text-ink-soft hover:text-ink",
            )}
          >
            <Trophy className="h-3.5 w-3.5" />
            {T("대회 덱만", "Tournament decks")} ({tourneyCount})
          </button>
          <span className="text-label-sm text-ink-soft">
            {en ? (
              <>
                <b className="text-ink">{shown.length}</b> decks · current rules (bans applied)
              </>
            ) : (
              <>
                총 <b className="text-ink">{shown.length}</b>덱 · 현행 룰(밴 반영)
              </>
            )}
          </span>
          {isStaff && (
            <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-bold text-primary-strong">
              {T("운영진 · 카드에서 삭제 가능", "Staff · delete from card")}
            </span>
          )}
        </div>
        {err && <p className="text-body-sm text-coral">{err}</p>}

        {/* 확장팩 탭 */}
        {setCounts.length > 1 && (
          <FilterRow label={T("확장팩", "Set")}>
            <LegendChip on={set === null} onClick={() => setSet(null)}>
              {T("전체", "All")}
            </LegendChip>
            {setCounts.map(([code, n]) => (
              <LegendChip key={code} on={set === code} onClick={() => setSet(set === code ? null : code)}>
                {code} {en ? (CARD_SETS.find((x) => x.code === code)?.name ?? "") : (SET_LABEL[code] ?? "")} {n}
              </LegendChip>
            ))}
          </FilterRow>
        )}

        {/* 레전드 탭 */}
        {legends.length > 1 && (
          <FilterRow label={T("레전드", "Legend")}>
            <LegendChip on={legend === null} onClick={() => setLegend(null)}>
              {T("전체", "All")} {list.length}
            </LegendChip>
            {legends.map(([name, n]) => (
              <LegendChip
                key={name}
                on={legend === name}
                onClick={() => setLegend(legend === name ? null : name)}
              >
                {shortLegend(name)} {n}
              </LegendChip>
            ))}
          </FilterRow>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="py-14 text-center text-body-sm text-ink-soft">
          {T("해당하는 덱이 없습니다.", "No decks match these filters.")}
        </p>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {shown.map((d, i) => (
            <DeckCard
              key={d.id}
              priority={i < 6}
              deck={d}
              img={d.legend_ref ? images[d.legend_ref] : undefined}
              cardIndex={cardIndex}
              showTourneyBadge={!tourneyOnly}
              onDelete={isStaff ? () => onDelete(d) : undefined}
              deleting={deleting}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * 가로 스크롤 칩 줄. 예전에는 오른쪽이 그냥 잘려서 "OGS 프루빙 그라운…" 처럼
 * 글자가 끊긴 채로 보였다 — 양 끝 페이드를 넣어 스크롤 가능하다는 걸 보이게 하고,
 * 넓은 화면에서는 두 줄로 접어 전부 보이게 한다.
 */
function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="shrink-0 pt-1.5 text-label-sm font-bold text-ink-soft">{label}</span>
      <div className="relative min-w-0 flex-1">
        <div className="flex flex-wrap gap-1.5 sm:flex-nowrap sm:overflow-x-auto sm:pb-1 sm:[scrollbar-width:none] sm:[mask-image:linear-gradient(to_right,transparent,black_10px,black_calc(100%-18px),transparent)] sm:[&::-webkit-scrollbar]:hidden">
          {children}
        </div>
      </div>
    </div>
  );
}

function LegendChip({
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
        "inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-label-sm font-bold transition",
        on
          ? "border-primary bg-primary text-white"
          : "border-line bg-card text-ink-soft hover:border-primary/40 hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function DeckCard({
  deck,
  img,
  cardIndex,
  showTourneyBadge,
  onDelete,
  deleting,
  priority,
}: {
  /** 첫 화면에 보이는 카드 — 지연 로딩하면 일부 브라우저에서 레전드 아트가 늦게/안 뜬다. */
  priority?: boolean;
  deck: MetaDeckView;
  img?: string;
  cardIndex: DeckCardIndex;
  showTourneyBadge: boolean;
  onDelete?: () => void;
  deleting?: boolean;
}) {
  const lang = useLang();
  const en = lang === "en";
  const T = (ko: string, english: string) => (en ? english : ko);
  const [copiedLang, setCopiedLang] = useState<"en" | "ko" | null>(null);
  const [open, setOpen] = useState(false);

  const [saving, startSave] = useTransition();
  const [saved, setSaved] = useState(false);
  const save = () => {
    startSave(async () => {
      // 비로그인 상태면 saveDeck 내부 requireUser() 가 /login 으로 리다이렉트한다.
      const res = await saveDeck({ name: deck.name, code: deck.deck_code, legendName: deck.legend_name });
      if (!res.error) {
        setSaved(true);
        setTimeout(() => setSaved(false), 1400);
      }
    });
  };

  // 덱 코드 → 카드 ref. 이름은 서버가 덱에 쓰인 카드만 골라 넘긴 cardIndex 에서 찾는다.
  const parsed = useMemo(() => parseDeckCodeRefs(deck.deck_code), [deck.deck_code]);
  const nameOf = (ref: string) => cardIndex[ref]?.n ?? ref;
  // 리프트아틀라스 임포터는 "Draven, Glorious Executioner" 표기를 쓴다 — 영문 복사만 맞춰 준다.
  const enImportName = (name: string) =>
    name.replace(/\s*\((Starter|입문자)\)\s*$/i, "").replace(/\s+-\s+/g, ", ").trim();
  const nameIn = (ref: string, which: "en" | "ko") => {
    const c = cardIndex[ref];
    const display = c ? ((which === "en" ? c.en : c.ko) ?? c.n) : ref;
    return which === "en" ? enImportName(display) : display;
  };
  const mainCount = parsed?.main.reduce((n, e) => n + e.qty, 0) ?? 0;

  // 덱 코드 → 리프트아틀라스와 이 사이트 임포터가 같이 읽는 텍스트 덱리스트.
  // 섹션 이름은 두 임포터가 공통으로 아는 영문 표기를 쓰고, 카드 이름만 고른 언어로 쓴다.
  const copy = async (which: "en" | "ko") => {
    if (!parsed) return;
    const rows = (list: { ref: string; qty: number }[]) =>
      list.map((e) => ({ name: nameIn(e.ref, which), qty: e.qty }));
    const zoneOf = (ref: string) => cardIndex[ref]?.t;
    const text = formatDecklistImport({
      legend: parsed.legendRef ? nameIn(parsed.legendRef, which) : null,
      champion: parsed.championRef ? nameIn(parsed.championRef, which) : null,
      main: rows(parsed.main.filter((e) => zoneOf(e.ref) !== "rune" && zoneOf(e.ref) !== "battlefield")),
      battlefields: rows(parsed.main.filter((e) => zoneOf(e.ref) === "battlefield")),
      runes: rows(parsed.main.filter((e) => zoneOf(e.ref) === "rune")),
      side: rows(parsed.side),
    });
    if (await copyText(text)) {
      setCopiedLang(which);
      setTimeout(() => setCopiedLang((v) => (v === which ? null : v)), 1600);
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-line/70 bg-card">
      <div className="flex">
        {/* 레전드 아트 */}
        <div className="relative w-[84px] shrink-0 bg-subcanvas sm:w-[104px]">
          {img ? (
            <Image
              src={img}
              alt=""
              fill
              sizes="104px"
              priority={priority}
              className="object-cover object-[50%_18%]"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <span className="flex gap-1">
                {deck.domains.map((dm) => (
                  <span
                    key={dm}
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: DOMAIN[dm]?.color ?? "#888" }}
                  />
                ))}
              </span>
            </div>
          )}
        </div>

        {/* 정보 */}
        <div className="flex min-w-0 flex-1 flex-col p-3">
          <div className="flex items-start gap-1.5">
            {showTourneyBadge && deck.is_tournament && (
              <span className="mt-0.5 inline-flex shrink-0 items-center gap-0.5 rounded bg-amber-500/15 px-1 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                <Trophy className="h-2.5 w-2.5" />
                {T("대회", "Event")}
              </span>
            )}
            <h3 className="line-clamp-2 text-body-md font-bold leading-snug text-ink">{deck.name}</h3>
          </div>

          <div className="mt-1.5 flex items-center gap-1.5 text-[12px] text-ink-soft">
            <span className="flex shrink-0 gap-0.5">
              {deck.domains.map((dm) => (
                <span
                  key={dm}
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: DOMAIN[dm]?.color ?? "#888" }}
                />
              ))}
            </span>
            <span className="truncate font-semibold text-ink">{shortLegend(deck.legend_name)}</span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-ink-soft">
            {deck.author_name && <span className="truncate">{deck.author_name}</span>}
            <span className="inline-flex items-center gap-0.5 text-coral">
              <Heart className="h-3 w-3 fill-coral" />
              {deck.likes}
            </span>
            <span className="inline-flex items-center gap-0.5">
              <Layers className="h-3 w-3" />
              {deck.card_count}
            </span>
          </div>
        </div>
      </div>

      {/* 덱 구성 — 예전에는 시뮬레이터로 넘어가야만 덱 내용을 볼 수 있었다. */}
      <div className="border-t border-line/60 px-3 py-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-2 text-left text-label-sm font-bold text-ink-soft transition hover:text-primary-strong"
        >
          <span className="truncate">
            {parsed
              ? en
                ? `Deck · main ${mainCount}${parsed.side.length ? ` · side ${parsed.side.reduce((n, e) => n + e.qty, 0)}` : ""}`
                : `덱 구성 · 주 덱 ${mainCount}장${parsed.side.length ? ` · 사이드 ${parsed.side.reduce((n, e) => n + e.qty, 0)}장` : ""}`
              : T("덱 구성", "Deck list")}
          </span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 transition", open && "rotate-180")} />
        </button>

        {open && parsed && (
          <div className="mt-2 flex flex-col gap-2 text-[13px] leading-relaxed text-ink-soft">
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {parsed.legendRef && (
                <span>
                  <b className="text-ink">{T("전설", "Legend")}</b> {nameOf(parsed.legendRef)}
                </span>
              )}
              {parsed.championRef && (
                <span>
                  <b className="text-ink">{T("챔피언", "Champion")}</b> {nameOf(parsed.championRef)}
                </span>
              )}
            </div>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-0.5 sm:grid-cols-3">
              {parsed.main.map((e) => (
                <li key={e.ref} className="truncate">
                  <span className="font-mono text-[11px] text-ink-soft/70">{e.qty}×</span>{" "}
                  {nameOf(e.ref)}
                </li>
              ))}
            </ul>
            {parsed.side.length > 0 && (
              <div>
                <p className="font-bold text-ink">{T("사이드덱", "Side deck")}</p>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-0.5 sm:grid-cols-3">
                  {parsed.side.map((e) => (
                    <li key={e.ref} className="truncate">
                      <span className="font-mono text-[11px] text-ink-soft/70">{e.qty}×</span>{" "}
                      {nameOf(e.ref)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 액션 */}
      <div className="mt-auto flex flex-col gap-1.5 border-t border-line/60 p-2.5">
        <div className="flex items-center gap-1.5">
          <Link
            href={`${en ? "/en" : ""}/sim/deck?d=${encodeURIComponent(deck.deck_code)}`}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary px-3 py-2 text-label-sm font-bold text-white transition hover:bg-primary-container"
          >
            {T("덱 열기", "Open deck")} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            title={T("내 덱에 저장", "Save to my decks")}
            aria-label={T("내 덱에 저장", "Save to my decks")}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line text-ink-soft transition hover:border-primary/40 hover:text-ink disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : saved ? (
              <Check className="h-4 w-4 text-emerald" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </button>
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              disabled={deleting}
              title={T("메타 덱 삭제 (운영진)", "Delete meta deck (staff)")}
              aria-label={T("메타 덱 삭제", "Delete meta deck")}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line text-ink-soft transition hover:border-error/50 hover:bg-error/10 hover:text-error disabled:opacity-40"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>

        {parsed && (
          <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={T("덱리스트 복사", "Copy decklist")}>
            {(["en", "ko"] as const).map((which) => (
              <button
                key={which}
                type="button"
                onClick={() => copy(which)}
                aria-label={
                  which === "en"
                    ? T("영문 덱리스트 복사 (리프트아틀라스 형식)", "Copy decklist in English (LiftAtlas format)")
                    : T("한글 덱리스트 복사", "Copy decklist in Korean")
                }
                className={cn(
                  "inline-flex min-h-9 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-label-sm font-bold transition",
                  copiedLang === which
                    ? "border-emerald/60 bg-emerald/10 text-emerald"
                    : "border-line bg-card text-ink-soft hover:border-primary/40 hover:text-ink",
                )}
              >
                {copiedLang === which ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
                <span className="truncate">
                  {copiedLang === which
                    ? T("복사됨!", "Copied!")
                    : which === "en"
                      ? T("영문 복사", "Copy EN")
                      : T("한글 복사", "Copy KO")}
                </span>
              </button>
            ))}
            <span className="sr-only" role="status" aria-live="polite">
              {copiedLang ? T("덱리스트를 복사했습니다.", "Decklist copied.") : ""}
            </span>
          </div>
        )}

        {parsed && (
          <p className="text-[10.5px] leading-tight text-outline">
            {T(
              "리프트아틀라스 붙여넣기 형식 · 영문은 해외 툴, 한글은 이 사이트 임포터용",
              "LiftAtlas paste format · EN for other tools, KO for this site's importer",
            )}
          </p>
        )}
      </div>
    </div>
  );
}

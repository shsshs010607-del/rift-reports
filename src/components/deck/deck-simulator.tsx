"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeftRight, Check, ClipboardList, Copy, Download, Eraser, ImageDown, Layers, Sparkles, Upload, Users } from "lucide-react";

import { cardNumber, resolveCardText, type Card } from "@/lib/types/card";
import { EMPTY_DECK, type Deck } from "@/lib/types/deck";
import {
  encodeDeck,
  buildDeckRefMaps,
  encodeDeckCode,
  decodeDeck,
  decodeDeckCode,
  deckCardIds,
  isDeckCode,
} from "@/lib/deck/deck-code";
import { SaveDeckControls } from "@/components/deck/save-deck-controls";
import {
  addEntry,
  addSide,
  clearDeck,
  planAdd,
  renameDeck,
  resolveDeck,
  setChampion,
  setLegend,
  sideCount,
  validateDeck,
  zoneCounts,
  totalCards,
} from "@/lib/deck/deck-model";
import { renderDeckImage } from "@/lib/deck/deck-image";
import { formatResolvedDecklist } from "@/lib/deck/deck-text";
import { DecklistCopyButtons } from "@/components/deck/decklist-copy-buttons";
import { DeckChecklist, type ChecklistCard, type ChecklistSection } from "@/components/deck/deck-checklist";
import { CardPool, type PoolTab } from "@/components/deck/card-pool";
import { DeckList } from "@/components/deck/deck-list";
import { DeckSteps } from "@/components/deck/deck-steps";
import { CoupangInline } from "@/components/partner/coupang-pick";
import { RelatedReportLinks } from "@/components/reports/related-report-links";
import { SIM_REPORTS } from "@/lib/reports/related";
import { SampleHand } from "@/components/deck/sample-hand";
import { ImportDialog } from "@/components/deck/import-dialog";
import { DECK_RULES, SITE } from "@/lib/constants";
import { createDeckShare } from "@/lib/deck/deck-share";
import { cn, fileStamp } from "@/lib/utils";
import { useLang } from "@/lib/i18n/use-lang";

/**
 * 전설의 영역에 맞춰 룬을 자동으로 채운다.
 * 2색 → 6+6, 1색 → 12. 기존 룬 엔트리는 먼저 비운다.
 */
function fillRunes(
  d: Deck,
  legend: Card | undefined,
  runesByDomain: Map<string, Card>,
): Deck {
  const withoutRunes = {
    ...d,
    entries: d.entries.filter((e) => !runeIds(runesByDomain).has(e.id)),
  };
  if (!legend) return withoutRunes;
  const doms = legend.domains;
  let out = withoutRunes;
  if (doms.length >= 2) {
    for (const dm of doms.slice(0, 2)) {
      const rc = runesByDomain.get(dm);
      if (rc) out = addEntry(out, rc.id, 6);
    }
  } else if (doms.length === 1) {
    const rc = runesByDomain.get(doms[0]);
    if (rc) out = addEntry(out, rc.id, 12);
  }
  return out;
}
const runeIds = (m: Map<string, Card>) => new Set([...m.values()].map((c) => c.id));

export function DeckSimulator({
  initialDeck,
  initialCards,
}: {
  initialDeck?: Deck;
  initialCards?: Card[];
}) {
  const lang = useLang();
  const en = lang === "en";
  const router = useRouter();
  const searchParams = useSearchParams();

  const [deck, setDeck] = useState<Deck>(initialDeck ?? EMPTY_DECK);
  // 새 덱이면 전설 칸부터 시작 (가이드 흐름)
  const [poolTab, setPoolTab] = useState<PoolTab>(initialDeck?.legendId ? "main" : "legend");
  const [rightTab, setRightTab] = useState<"deck" | "hand" | "check">("deck");
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const flashMsg = useCallback((m: string) => {
    setFlash(m);
    setTimeout(() => setFlash(null), 2200);
  }, []);

  // 공유 URL(?d= / ?deck=)에서 덱을 복원하는 동안에는 URL 동기화를 멈춘다.
  const [restoring, setRestoring] = useState(() => Boolean(searchParams.get("d") || searchParams.get("deck")));
  const restoreStarted = useRef(false);

  const cacheRef = useRef<Map<string, Card>>(new Map((initialCards ?? []).map((c) => [c.id, c])));
  const registerCards = useCallback((cards: Card[]) => {
    for (const c of cards) cacheRef.current.set(c.id, c);
  }, []);

  // URL 의 덱 코드 복원 — 브라우저에서 한다(페이지를 정적으로 유지하려고).
  // 카드 목록은 /api/cards/data(정적·CDN 캐시)를 한 번만 받는다.
  useEffect(() => {
    if (restoreStarted.current) return;
    restoreStarted.current = true;
    const shortCode = searchParams.get("d");
    const longCode = searchParams.get("deck");
    if (!shortCode && !longCode) {
      setRestoring(false);
      return;
    }
    (async () => {
      try {
        const res = await fetch("/api/cards/data");
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as { cards?: Card[] };
        const all = data.cards ?? [];
        let next: Deck | null = null;
        if (isDeckCode(shortCode)) {
          const { idByRef } = buildDeckRefMaps(all);
          next = decodeDeckCode(shortCode, idByRef);
        } else {
          next = decodeDeck(longCode);
        }
        if (next) {
          const wanted = new Set(deckCardIds(next));
          for (const c of all) if (wanted.has(c.id)) cacheRef.current.set(c.id, c);
          setDeck(next);
          if (next.legendId) setPoolTab("main");
        }
      } catch {
        flashMsg(
          en
            ? "Could not load the shared deck. Please refresh in a moment."
            : "공유된 덱을 불러오지 못했어요. 잠시 후 새로고침해 주세요.",
        );
      } finally {
        setRestoring(false);
      }
    })();
    // searchParams 는 첫 진입 때만 본다(이후 덱 변경은 아래 URL 동기화가 담당).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 영역별 기본 룬 카드 (전설 선택 시 6+6 자동 채우기용)
  const runesByDomain = useRef<Map<string, Card>>(new Map());
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/cards?type=rune&limit=60");
        if (!res.ok) return;
        const data = (await res.json()) as { cards: Card[] };
        for (const c of data.cards) {
          if (c.domains.length === 1 && !runesByDomain.current.has(c.domains[0])) {
            runesByDomain.current.set(c.domains[0], c);
            cacheRef.current.set(c.id, c);
          }
        }
        // 이미 전설이 있고 그 카드가 캐시에 있으면 룬을 (재)정렬한다.
        // 전설 카드를 아직 모르면 기존 룬을 건드리지 않는다 (복원된 덱 훼손 방지).
        setDeck((d) => {
          if (!d.legendId) return d;
          const legendCard = cacheRef.current.get(d.legendId);
          if (!legendCard || runesByDomain.current.size === 0) return d;
          // 룬 12장이 이미 맞춰진 덱(7+5 같은 비대칭 배분 포함)은 그대로 둔다.
          if (zoneCounts(resolveDeck(d, cacheRef.current)).rune === DECK_RULES.runeCount) return d;
          return fillRunes(d, legendCard, runesByDomain.current);
        });
      } catch {
        /* 무시 */
      }
    })();
  }, []);

  // 가이드 흐름: 사용자가 탭을 직접 누르면 자동 이동 중단
  const autoFlow = useRef(true);
  const advance = (to: PoolTab) => {
    if (autoFlow.current) setPoolTab(to);
  };
  const handleTabChange = useCallback((t: PoolTab) => {
    autoFlow.current = false;
    setPoolTab(t);
  }, []);

  // 덱 변경 → URL(짧은 코드)만 동기화. 이전 세션 자동 복원은 하지 않음
  // (공유 URL ?d= / 저장한 덱에서 불러오기로만 로드).
  const lsCode = useMemo(() => encodeDeck(deck), [deck]);
  const shareCode = useMemo(() => {
    const { refById } = buildDeckRefMaps([...cacheRef.current.values()]);
    return encodeDeckCode(deck, refById) ?? lsCode;
  }, [deck, lsCode]);
  useEffect(() => {
    if (restoring) return; // 복원 중에 빈 덱으로 URL 을 갈아치우지 않는다
    const t = setTimeout(() => {
      // 영어판(/en/sim/deck)에서는 접두사를 유지한다. 빠뜨리면 주소가 /sim/deck 으로
      // 바뀌면서 화면 언어까지 한국어로 되돌아간다.
      const base = en ? "/en/sim/deck" : "/sim/deck";
      const url = shareCode
        ? `${base}?${isDeckCode(shareCode) ? "d" : "deck"}=${shareCode}`
        : base;
      router.replace(url, { scroll: false });
    }, 400);
    return () => clearTimeout(t);
  }, [shareCode, router, restoring, en]);

  const rd = useMemo(() => resolveDeck(deck, cacheRef.current), [deck]);
  // 복사용 덱리스트 — 한글 카드명 / 리프트아틀라스용 영문 카드명.
  const decklists = useMemo(
    () => ({ ko: formatResolvedDecklist(rd, "ko"), en: formatResolvedDecklist(rd, "en") }),
    [rd],
  );
  // 보유 카드 체크리스트 — 지금 짜고 있는 덱의 카드를 존별로 넘긴다.
  // 같은 카드가 주 덱·사이드덱에 따로 있으면 행(row) 열쇠도 따로 둔다.
  const checkSections = useMemo<ChecklistSection[]>(() => {
    const row = (zone: string, e: { card: Card; qty: number }): ChecklistCard => ({
      id: `${zone}:${e.card.id}`,
      name: resolveCardText(e.card, lang).name,
      code: cardNumber(e.card),
      qty: e.qty,
    });
    const slot = (zone: string, card: Card | null): ChecklistCard[] =>
      card
        ? [{
            id: `${zone}:${card.id}`,
            name: resolveCardText(card, lang).name,
            code: cardNumber(card),
            qty: 1,
          }]
        : [];
    return [
      { id: "legend", label: "전설", labelEn: "Legend", cards: slot("legend", rd.legend) },
      { id: "champion", label: "선발 챔피언", labelEn: "Chosen champion", cards: slot("champion", rd.champion) },
      { id: "main", label: "주 덱", labelEn: "Main deck", cards: rd.sections.main.map((e) => row("main", e)) },
      { id: "battlefield", label: "전장", labelEn: "Battlefields", cards: rd.sections.battlefield.map((e) => row("battlefield", e)) },
      { id: "rune", label: "룬", labelEn: "Runes", cards: rd.sections.rune.map((e) => row("rune", e)) },
      { id: "side", label: "사이드덱", labelEn: "Side deck", cards: rd.side.map((e) => row("side", e)) },
    ].filter((s) => s.cards.length > 0);
  }, [rd, lang]);

  const counts = useMemo(() => zoneCounts(rd), [rd]);
  const issues = useMemo(() => validateDeck(rd), [rd]);
  const errorCount = issues.filter((i) => i.level === "error").length;
  const total = totalCards(rd);
  const sideN = sideCount(rd);
  const isComplete =
    errorCount === 0 &&
    counts.legend === 1 &&
    counts.champion === 1 &&
    counts.battlefield === 3 &&
    counts.rune === 12 &&
    counts.main >= 39 &&
    counts.main <= 59;

  // 유저 덱 공개 올리기 주소 — 완성된 덱이면 /decks?tab=community&new=1&d=<코드>&name=<제목>
  // 으로 넘겨 모달을 바로 연다(로그인 안 돼 있으면 /decks 에서 로그인 안내).
  const communityHref = useMemo(() => {
    if (!isComplete || !shareCode) return null;
    const qs = new URLSearchParams();
    qs.set("tab", "community");
    qs.set("new", "1");
    qs.set(isDeckCode(shareCode) ? "d" : "deck", shareCode);
    // 기본 이름("새 덱")은 제목으로 넘기지 않는다 — 사용자가 직접 짓게 비워 둔다.
    const title = deck.name.trim();
    if (title && title !== EMPTY_DECK.name) qs.set("name", title.slice(0, 60));
    return `${en ? "/en" : ""}/decks?${qs.toString()}`;
  }, [isComplete, shareCode, deck.name, en]);

  // 풀에서 카드 클릭 — 슬롯/존 배치 + 가이드 흐름(전설→챔피언→주 덱까지만 자동 이동)
  const handlePick = useCallback(
    (card: Card) => {
      cacheRef.current.set(card.id, card);
      const plan = planAdd(deck, rd, card, poolTab === "side" ? "side" : "main");
      switch (plan.kind) {
        case "side":
          setDeck((d) => addSide(d, plan.id, 1));
          break;
        case "legend":
          setDeck((d) => fillRunes(setLegend(d, plan.id), card, runesByDomain.current));
          flashMsg(
            en
              ? `${card.name} chosen · 12 runes auto-filled → next: champion`
              : `${card.name} 선택 · 룬 12장 자동 채움 → 다음: 챔피언`,
          );
          advance("champion");
          break;
        case "champion":
          setDeck((d) => setChampion(d, plan.id));
          flashMsg(en ? "Chosen champion set → next: 39-card main deck" : "선발 챔피언 완료 → 다음: 주 덱 39장");
          advance("main");
          break;
        case "entry":
          setDeck((d) => addEntry(d, plan.id, 1));
          break;
        default:
          break; // blocked
      }
    },
    [deck, rd, poolTab],
  );

  const changeEntry = useCallback((id: string, delta: number) => {
    setDeck((d) => addEntry(d, id, delta));
  }, []);

  const changeSide = useCallback((id: string, delta: number) => {
    setDeck((d) => addSide(d, id, delta));
  }, []);

  // 카드 풀의 "-" — 사이드덱 탭이면 사이드 -1, 전설/선발 챔피언 카드면 슬롯을 비우고, 그 외는 일반 엔트리 -1.
  const handlePoolRemove = useCallback(
    (card: Card) => {
      if (poolTab === "side") {
        changeSide(card.id, -1);
        return;
      }
      if (rd.legend?.id === card.id) {
        setDeck((d) => fillRunes(setLegend(d, null), undefined, runesByDomain.current));
        return;
      }
      if (rd.champion?.id === card.id) {
        setDeck((d) => setChampion(d, null));
        return;
      }
      changeEntry(card.id, -1);
    },
    [poolTab, rd.legend, rd.champion, changeEntry, changeSide],
  );

  // 카드가 많은 덱은 ?d=... URL이 200자 넘게 길어져 공유할 때 지저분하다.
  // 짧은 링크(riba.gg/d/<id>)를 발급해 복사하고, 실패하면(네트워크 등) 기존 긴 URL로 대체한다.
  async function copyShareLink() {
    if (sharing) return;
    setSharing(true);
    try {
      let url = window.location.href;
      if (shareCode) {
        const result = await createDeckShare(shareCode);
        if ("id" in result) url = `${SITE.url}/d/${result.id}`;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* 무시 */
    } finally {
      setSharing(false);
    }
  }

  async function exportCode() {
    if (!shareCode) return;
    try {
      await navigator.clipboard.writeText(shareCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* 무시 */
    }
  }

  const [imgBusy, setImgBusy] = useState(false);
  async function saveImage() {
    if (imgBusy || (total === 0 && sideN === 0)) return;
    setImgBusy(true);
    try {
      const blob = await renderDeckImage(rd, {
        deckName: deck.name,
        code: isDeckCode(shareCode) ? shareCode : null,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(deck.name || "deck").replace(/[^\w가-힣 -]/g, "").trim() || "deck"}-${fileStamp()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      flashMsg(en ? "Deck image saved" : "덱 이미지를 저장했어요");
    } catch {
      flashMsg(en ? "Could not create the image. Please try again." : "이미지 생성에 실패했어요. 다시 시도해 주세요");
    } finally {
      setImgBusy(false);
    }
  }

  function applyImport(next: Deck) {
    // 가져온 덱의 카드는 ImportDialog 가 이미 캐시에 등록함
    setDeck(next);
    setImportOpen(false);
  }

  if (restoring) {
    return (
      <div className="grid place-items-center rounded-2xl border border-line bg-card px-6 py-20 text-center">
        <p className="text-body-md font-bold text-ink">
          {en ? "Loading the shared deck…" : "공유된 덱을 불러오는 중…"}
        </p>
        <p className="mt-1 text-body-sm text-ink-soft">
          {en
            ? "Reading the deck code and matching it against the card list."
            : "덱 코드를 해석해 카드 목록과 맞춰 보고 있습니다."}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* 헤더 */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-card p-3">
        <input
          value={deck.name}
          onChange={(e) => setDeck((d) => renameDeck(d, e.target.value))}
          aria-label={en ? "Deck name" : "덱 이름"}
          className="min-w-40 flex-1 rounded-xl border border-line bg-subcanvas/50 px-3 py-2 text-title-md font-bold text-ink focus:border-primary focus:outline-none"
        />
        <span className="flex items-center gap-1.5 text-body-sm text-ink-soft">
          {en ? `${total} cards` : `총 ${total}장`}
          {sideN > 0 && (en ? ` · side ${sideN}` : ` · 사이드 ${sideN}장`)}
          {isComplete ? (
            <span className="rounded-full bg-emerald/15 px-2 py-0.5 text-label-sm font-bold text-emerald">
              {en ? "Complete" : "완성"}
            </span>
          ) : errorCount > 0 ? (
            <span className="rounded-full bg-error/10 px-2 py-0.5 text-label-sm font-bold text-error">
              {en ? "Rule issues" : "규칙 위반"} {errorCount}
            </span>
          ) : null}
        </span>
      </div>

      {/* 쿠팡 파트너스 — 덱 이름 줄 아래 한 줄. 본문 톤 그대로 두고 영문판에는 안 뜬다. */}
      <CoupangInline className="-mt-0.5 px-1" label="덱 챙길 때 슬리브·덱박스·플레이매트 보기" />

      {/* 룬·전장·사이드를 짜는 자리라 관련 리포트를 한 줄로만 붙인다. */}
      <RelatedReportLinks lang={lang} links={SIM_REPORTS} className="-mt-0.5 px-1" />

      {/* 이 덱 전설 카드의 거래 매물 — /market 검색으로 넘기는 한 줄 링크. */}
      {rd.legend && (
        <Link
          href={`/market?q=${encodeURIComponent(rd.legend.name.split(" - ")[0].trim())}`}
          className="-mt-0.5 inline-flex items-center gap-1.5 self-start px-1 text-label-md font-semibold text-ink-soft transition hover:text-ink"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          {en ? "See market listings for this deck's legend" : "이 덱 전설 카드 거래 매물 보기"}
        </Link>
      )}

      {/* 덱 작성 가이드 */}
      <DeckSteps counts={counts} activeTab={poolTab} valid={isComplete} onGoto={handleTabChange} />

      <div className="grid gap-4 lg:grid-cols-[1fr_minmax(340px,420px)]">
        {/* 좌: 카드 풀 */}
        <CardPool
          tab={poolTab}
          onTabChange={handleTabChange}
          rd={rd}
          deck={deck}
          onPick={handlePick}
          onRemove={handlePoolRemove}
          onResults={registerCards}
        />

        {/* 우: 덱 / 샘플 핸드 */}
        <div className="flex flex-col rounded-2xl border border-line bg-card">
          <div className="flex border-b border-line">
            <TabButton active={rightTab === "deck"} onClick={() => setRightTab("deck")}>
              <Layers className="h-4 w-4" /> {en ? "Deck" : "덱"}
            </TabButton>
            <TabButton active={rightTab === "hand"} onClick={() => setRightTab("hand")}>
              <Sparkles className="h-4 w-4" /> {en ? "Sample hand" : "샘플 핸드"}
            </TabButton>
            <TabButton active={rightTab === "check"} onClick={() => setRightTab("check")}>
              <ClipboardList className="h-4 w-4" /> {en ? "Checklist" : "체크리스트"}
            </TabButton>
          </div>

          {rightTab === "deck" ? (
            <div className="flex flex-col gap-3 p-3">
              <DeckList
                rd={rd}
                issues={issues}
                onChangeEntry={changeEntry}
                onChangeSide={changeSide}
                onClearLegend={() => setDeck((d) => fillRunes(setLegend(d, null), undefined, runesByDomain.current))}
                onClearChampion={() => setDeck((d) => setChampion(d, null))}
                onFocusPool={handleTabChange}
              />

              {/* 저장·공유 영역 — 덱 목록이 길어도 화면 아래에 붙어 있게(sticky bottom). */}
              <div className="sticky bottom-0 z-10 -mx-3 -mb-3 mt-1 flex flex-col gap-2 rounded-b-2xl border-t border-line bg-card/95 p-3 backdrop-blur">
                <SaveDeckControls
                  deckName={deck.name}
                  code={isDeckCode(shareCode) ? shareCode : null}
                  legendName={rd.legend?.name ?? null}
                  empty={total === 0 && sideN === 0}
                  onLoad={(loadCode) => router.push(`${en ? "/en" : ""}/sim/deck?d=${loadCode}`)}
                />

                <button
                  type="button"
                  onClick={saveImage}
                  disabled={imgBusy || total === 0}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-primary/40 bg-primary/5 px-4 py-2 text-label-md font-bold text-primary-strong transition hover:bg-primary/10 disabled:opacity-40"
                >
                  <ImageDown className="h-4 w-4" />
                  {imgBusy
                    ? en
                      ? "Rendering image…"
                      : "이미지 만드는 중…"
                    : en
                      ? "Save deck image (PNG)"
                      : "덱 이미지 저장 (PNG)"}
                </button>

                {communityHref ? (
                  <Link
                    href={communityHref}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#f59e0b]/50 bg-[#f59e0b]/10 px-4 py-2 text-label-md font-bold text-ink transition hover:bg-[#f59e0b]/20"
                  >
                    <Users className="h-4 w-4" />
                    {en ? "Post this deck to community" : "유저 덱에 공개 올리기"}
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    title={en ? "Complete the deck to post it." : "덱을 완성하면 공개로 올릴 수 있습니다."}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-line px-4 py-2 text-label-md font-bold text-ink-soft opacity-50"
                  >
                    <Users className="h-4 w-4" />
                    {en ? "Post this deck to community" : "유저 덱에 공개 올리기"}
                  </button>
                )}

                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  <ActionButton onClick={() => setImportOpen(true)} icon={<Upload className="h-4 w-4" />}>
                    {en ? "Import" : "가져오기"}
                  </ActionButton>
                  <ActionButton onClick={exportCode} icon={<Download className="h-4 w-4" />}>
                    {en ? "Deck code" : "덱 코드"}
                  </ActionButton>
                  <ActionButton onClick={copyShareLink} icon={copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}>
                    {copied
                      ? en
                        ? "Copied"
                        : "복사됨"
                      : sharing
                        ? en
                          ? "Creating link…"
                          : "링크 만드는 중…"
                        : en
                          ? "Share"
                          : "공유"}
                  </ActionButton>
                  <ActionButton
                    onClick={() => setDeck((d) => clearDeck(d))}
                    icon={<Eraser className="h-4 w-4" />}
                    danger
                  >
                    {en ? "Clear" : "비우기"}
                  </ActionButton>
                </div>

                {/* 덱리스트 복사 — 덱 코드 대신 사람이 읽고 다른 툴에 붙여넣을 텍스트. */}
                <DecklistCopyButtons ko={decklists.ko} en={decklists.en} />
              </div>
            </div>
          ) : rightTab === "check" ? (
            <div className="p-3">
              <DeckChecklist
                storageKey={`sim:${deck.legendId ?? "none"}:${deck.championId ?? "none"}`}
                deckName={deck.name}
                sections={checkSections}
              />
            </div>
          ) : (
            <div className="p-3">
              <SampleHand mainEntries={rd.sections.main} deckName={deck.name} />
            </div>
          )}
        </div>
      </div>

      {flash && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
          <p className="rounded-full bg-scrim/95 px-4 py-2 text-label-md font-bold text-white shadow-lg">
            {flash}
          </p>
        </div>
      )}

      {importOpen && (
        <ImportDialog
          current={deck}
          onCache={registerCards}
          onApply={applyImport}
          onClose={() => setImportOpen(false)}
        />
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-1 items-center justify-center gap-1.5 py-2.5 text-label-lg font-bold transition",
        active
          ? "border-b-2 border-primary text-primary-strong"
          : "text-ink-soft hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function ActionButton({
  onClick,
  icon,
  children,
  danger,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg border border-line py-2 text-label-md font-semibold transition",
        danger ? "text-ink-soft hover:border-error/40 hover:text-error" : "text-ink-soft hover:border-primary/40 hover:text-ink",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

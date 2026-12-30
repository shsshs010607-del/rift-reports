"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { Tag, X, Printer, ChevronLeft, ChevronRight, Layers, Plus, Minus, ArrowLeftRight } from "lucide-react";

import type { Card } from "@/lib/types/card";
import { resolveCardText, cardNumber } from "@/lib/types/card";
import { CARD_DOMAINS, CARD_SETS, CARD_TREATMENTS, CARD_TYPES } from "@/lib/constants";
import { domainGradient, domainWash, rarityStyle } from "@/lib/card-style";
import { BAN_TAG } from "@/lib/cards/banned";
import { cardReportLinks } from "@/lib/reports/related";
import { RelatedReportLinks } from "@/components/reports/related-report-links";
import { renderProxyImage, proxyFileName } from "@/lib/cards/proxy-image";
import { setCollectionQty } from "@/app/me/collection-actions";
import { LocalizedCard } from "@/components/cards/localized-card";
import { CardText } from "@/components/cards/card-text";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n/use-lang";

const DOMAIN_BY_SLUG = new Map(CARD_DOMAINS.map((d) => [d.slug, d]));
const TYPE_LABEL = new Map(CARD_TYPES.map((t) => [t.slug, t.label]));
const SET_LABEL = new Map<string, string>(CARD_SETS.map((s) => [s.code, s.label]));

/**
 * 카드 비교 모달 — 페이지 이동 없이 그 자리에서 카드를 크게 보고,
 * 변형 인쇄판(얼터아트·시그니처·오버넘버드·프로모)을 눌러 비교한다.
 */
export function CardModal({
  card,
  onClose,
  onPrev,
  onNext,
  position,
  ownedQty = 0,
  onOwnedChange,
  initialLocale = "ko",
}: {
  card: Card;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  position?: string;
  /** 내 컬렉션 보유 수량 (로그인 안 했으면 항상 0). */
  ownedQty?: number;
  onOwnedChange?: (cardId: string, qty: number) => void;
  /** 처음 열 때 보여줄 언어 — 영어판(/en)에서는 영문 카드로 연다. */
  initialLocale?: "ko" | "en";
}) {
  const [printingId, setPrintingId] = useState(
    () => (card.printings.find((p) => p.isBase) ?? card.printings[0])?.id,
  );
  const lang = useLang();
  const en = lang === "en";
  const T = (ko: string, english: string) => (en ? english : ko);
  const [locale, setLocale] = useState<"ko" | "en">(initialLocale);
  const [proxyBusy, setProxyBusy] = useState(false);
  const [qty, setQty] = useState(ownedQty);
  const [, startTransition] = useTransition();

  useEffect(() => setQty(ownedQty), [ownedQty, card.id]);

  function bumpQty(delta: number) {
    const next = Math.max(0, Math.min(999, qty + delta));
    setQty(next);
    onOwnedChange?.(card.id, next);
    startTransition(() => {
      setCollectionQty(card.id, next);
    });
  }

  const hasKo = Boolean(card.localization.ko);
  const activePrinting = card.printings.find((p) => p.id === printingId) ?? card.printings[0];
  const isBase = activePrinting?.isBase ?? true;
  const t = locale === "ko" && hasKo && isBase ? resolveCardText(card, "ko") : card.localization.en;
  const wash = domainWash(card.domains);
  const rarity = rarityStyle(card.rarity);
  const relatedReports = cardReportLinks({
    setCode: card.setCode,
    type: card.type,
    rarity: card.rarity,
    banned: card.subtypes.includes(BAN_TAG),
  });

  async function downloadProxy() {
    setProxyBusy(true);
    try {
      const blob = await renderProxyImage(card, locale);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = proxyFileName(card);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      /* noop */
    } finally {
      setProxyBusy(false);
    }
  }

  // prev/next 로 card 가 바뀌면 인쇄판 선택 초기화
  useEffect(() => {
    setPrintingId((card.printings.find((p) => p.isBase) ?? card.printings[0])?.id);
  }, [card]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev?.();
      else if (e.key === "ArrowRight") onNext?.();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, onPrev, onNext]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-scrim/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-xl sm:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 z-10 h-1"
          style={{ background: domainGradient(card.domains) }}
        />

        {/* 이전/다음 (← → 키도 가능) */}
        {onPrev && (
          <button
            type="button"
            onClick={onPrev}
            aria-label={T("이전 카드", "Previous card")}
            className="absolute left-1.5 top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-scrim/55 text-white backdrop-blur-sm transition hover:bg-scrim/75"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        {onNext && (
          <button
            type="button"
            onClick={onNext}
            aria-label={T("다음 카드", "Next card")}
            className="absolute right-1.5 top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-scrim/55 text-white backdrop-blur-sm transition hover:bg-scrim/75"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
        {position && (
          <span className="absolute bottom-2 left-4 z-20 rounded-full bg-scrim/60 px-2 py-0.5 text-[11px] font-bold text-white">
            {position}
          </span>
        )}

        {/* 카드 이미지 */}
        <div className="shrink-0 p-4 sm:w-[300px]" style={{ backgroundImage: wash }}>
          <LocalizedCard
            card={card}
            locale={locale}
            printingId={printingId}
            sizes="300px"
            wideFrame
            priority
          />
          {card.printings.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {card.printings.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPrintingId(p.id)}
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-label-sm transition",
                    p.id === printingId
                      ? "border-primary bg-primary/10 font-bold text-primary-strong"
                      : "border-line text-ink-soft hover:border-primary/40",
                  )}
                >
                  {CARD_TREATMENTS[p.treatment]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 정보 */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                {card.subtypes.includes(BAN_TAG) && (
                  <span className="rounded-full bg-error px-2 py-0.5 text-[10px] font-black text-white">
                    밴
                  </span>
                )}
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wide",
                    rarity.className,
                  )}
                >
                  {rarity.label}
                </span>
                <span className="flex items-center gap-1">
                  {card.domains.map((slug) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={slug} src={`/domains/${slug}.svg`} alt="" width={14} height={14} className="h-3.5 w-3.5" />
                  ))}
                </span>
              </div>
              <h2 className="font-display text-title-lg font-bold text-ink">{t.name}</h2>
              <p className="truncate text-body-sm text-ink-soft">
                {card.localization.en.name}
                {cardNumber(card) ? ` · ${cardNumber(card)}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-subcanvas text-ink-soft hover:text-ink"
              aria-label={T("닫기", "Close")}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {hasKo && (
            <div className="flex gap-1">
              {(["ko", "en"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-label-sm font-bold transition",
                    locale === l ? "bg-primary text-white" : "text-ink-soft hover:bg-subcanvas",
                  )}
                >
                  {l === "ko" ? "KO" : "EN"}
                </button>
              ))}
            </div>
          )}

          <dl className="grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-2 text-body-sm">
            <Row label={T("확장팩", "Set")}>
              {SET_LABEL.get(card.setCode) ?? card.setCode}
            </Row>
            {cardNumber(card) && (
              <Row label={T("카드 번호", "Card number")}>
                <span className="font-mono">{cardNumber(card)}</span>
              </Row>
            )}
            <Row label={T("타입", "Type")}>
              {en ? (CARD_TYPES.find((t) => t.slug === card.type)?.en ?? card.type) : (TYPE_LABEL.get(card.type) ?? card.type)}
            </Row>
            <Row label={T("희귀도", "Rarity")}>
              <span className={cn("rounded-full px-2 py-0.5 text-label-sm font-bold", rarity.className)}>
                {rarity.label}
              </span>
            </Row>
            <Row label={T("코스트", "Cost")}>{card.cost ?? "—"}</Row>
            {card.power != null && <Row label={T("위력", "Might")}>{card.power}</Row>}
            <Row label={T("영역", "Domain")}>
              <span className="flex flex-wrap gap-1.5">
                {card.domains.length === 0 && T("무색", "Colorless")}
                {card.domains.map((slug) => {
                  const d = DOMAIN_BY_SLUG.get(slug);
                  return (
                    <span key={slug} className="inline-flex items-center gap-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/domains/${slug}.svg`} alt="" width={16} height={16} className="h-4 w-4" />
                      {d?.label ?? slug}
                    </span>
                  );
                })}
              </span>
            </Row>
            {card.subtypes.length > 0 && (
              <Row label={T("태그", "Tags")}>
                <span className="flex flex-wrap gap-1.5">
                  {card.subtypes.map((tag) => (
                    <Link
                      key={tag}
                      href={`/cards?q=${encodeURIComponent(tag)}`}
                      onClick={onClose}
                      className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-label-sm font-bold text-primary-strong transition hover:bg-primary/20"
                    >
                      <Tag className="h-3 w-3" />
                      {tag}
                    </Link>
                  ))}
                </span>
              </Row>
            )}
          </dl>

          {/* 이 카드가 다뤄진 글 — 스펙 표 아래 한 줄. */}
          <RelatedReportLinks lang={lang} links={relatedReports} className="rounded-lg bg-subcanvas/60 px-2.5 py-2" />

          {/* 거래 게시판 — 이 카드의 매물을 /market 에서 찾는 링크 한 줄. */}
          <Link
            href={`/market?q=${encodeURIComponent(cardNumber(card) ?? t.name)}`}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-line bg-card px-2.5 py-1.5 text-label-md font-bold text-ink-soft transition hover:border-amber/50 hover:text-ink"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            {T("거래 매물 보기", "Market listings")}
          </Link>

          {t.text && (
            <CardText
              text={t.text}
              linkTo="cards"
              onNavigate={onClose}
              className="whitespace-pre-line rounded-xl bg-subcanvas/60 p-3 text-body-sm leading-relaxed text-ink"
            />
          )}
          {t.text && (
            <p className="-mt-1 text-label-sm text-ink-soft/70">
              {T("태그·", "Tap a tag or ")}
              <span className="font-bold text-primary-strong">[bracket]</span>
              {T(" 용어를 누르면 그 효과가 있는 카드로 이동합니다.", " term to find cards with that effect.")}
            </p>
          )}
          {!hasKo && (
            <p className="text-label-sm text-ink-soft/70">
              {T("한국어 번역 준비 중입니다.", "Korean translation coming soon.")}
            </p>
          )}

          <div className="mt-auto border-t border-line/60 pt-3">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-label-lg font-bold text-ink">
                <Layers className="h-4 w-4 text-primary" />
                {T("내 컬렉션", "My collection")}
              </span>
              {qty === 0 ? (
                <button
                  type="button"
                  onClick={() => bumpQty(1)}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-label-md font-bold text-white transition hover:bg-primary-container"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {T("담기", "Add")}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-line px-1 py-1">
                  <button
                    type="button"
                    onClick={() => bumpQty(-1)}
                    aria-label={T("한 장 빼기", "Remove one")}
                    className="grid h-7 w-7 place-items-center rounded text-ink-soft hover:bg-subcanvas hover:text-ink"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-6 text-center text-label-lg font-bold tabular-nums text-ink">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => bumpQty(1)}
                    aria-label={T("한 장 더", "Add one")}
                    className="grid h-7 w-7 place-items-center rounded text-ink-soft hover:bg-subcanvas hover:text-ink"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={downloadProxy}
              disabled={proxyBusy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3.5 py-2 text-label-md font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink disabled:opacity-50"
            >
              <Printer className="h-4 w-4" />
              {proxyBusy ? T("만드는 중…", "Creating…") : T("프록시 다운로드", "Download proxy")}
            </button>
            <p className="mt-1.5 text-label-sm text-ink-soft/70">
              리프트바운드 규격(63×88mm · 300DPI) PNG. 실제 크기로 인쇄해 컷 가이드대로 자르세요.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="font-semibold text-ink-soft">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </>
  );
}

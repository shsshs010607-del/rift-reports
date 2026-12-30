"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Info, Search, X } from "lucide-react";

import {
  MARKET_CONDITIONS,
  MARKET_DISCLAIMER,
  MARKET_GRADES,
  MARKET_LANGUAGES,
  MARKET_TRADE_METHODS,
  marketCardCode,
  normalizeContactLink,
  type MarketListingItem,
} from "@/lib/market";
import type {
  MarketCardLanguage,
  MarketCondition,
  MarketGrade,
  MarketListingType,
  MarketTradeMethod,
} from "@/lib/types/database";
import { cn } from "@/lib/utils";

type CardOption = {
  id: string;
  name: string;
  nameEn: string;
  code: string;
  imageUrl: string | null;
};

type RawListCard = {
  id: string;
  setCode: string;
  collectorNumber: string | null;
  name: string;
  imageUrl: string | null;
  localization: {
    en: { name: string };
    ko?: { name: string; imageUrl?: string | null };
  };
};

let cardsPromise: Promise<CardOption[]> | null = null;

/** /api/cards/data(정적·CDN 캐시) 를 한 번만 받아 자동완성 목록으로 바꾼다. */
function loadCardOptions(): Promise<CardOption[]> {
  if (!cardsPromise) {
    cardsPromise = fetch("/api/cards/data")
      .then((res) => {
        if (!res.ok) throw new Error("카드 목록을 불러오지 못했습니다.");
        return res.json() as Promise<{ cards?: RawListCard[] }>;
      })
      .then((data) =>
        (data.cards ?? []).map((c) => ({
          id: c.id,
          name: c.name,
          nameEn: c.localization?.en?.name ?? c.name,
          code: marketCardCode(c.setCode, c.collectorNumber),
          imageUrl: c.localization?.ko?.imageUrl ?? c.imageUrl ?? null,
        })),
      )
      .catch((err) => {
        cardsPromise = null;
        throw err;
      });
  }
  return cardsPromise;
}

function coerceHttps(raw: string): string {
  const s = raw.trim();
  if (!s) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return s;
  return `https://${s}`;
}

const inputCls =
  "w-full rounded-md border border-line bg-card px-3 py-2 text-body-md text-ink placeholder:text-ink-soft/60 focus:border-primary focus:outline-none";
const labelCls = "mb-1 block text-label-md font-bold text-ink-soft";

/**
 * 매물 등록 모달.
 * 카드 자동완성은 /api/cards/data 의 1,155장 카드 DB를 그대로 쓴다. 선택한 카드 id 만 서버로 보내고,
 * 이름·이미지·코드는 서버가 카드 DB에서 다시 찾아 저장한다.
 */
export function ListingFormModal({
  open,
  defaultType,
  onClose,
  onCreated,
}: {
  open: boolean;
  defaultType: MarketListingType;
  onClose: () => void;
  onCreated: (item: MarketListingItem) => void;
}) {
  const [cards, setCards] = useState<CardOption[] | null>(null);
  const [cardsError, setCardsError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<CardOption | null>(null);

  const [type, setType] = useState<MarketListingType>(defaultType);
  const [language, setLanguage] = useState<MarketCardLanguage>("ko");
  const [isFoil, setIsFoil] = useState(false);
  const [condition, setCondition] = useState<MarketCondition>("NM");
  const [grade, setGrade] = useState<"" | MarketGrade>("");
  const [priceStr, setPriceStr] = useState("");
  const [quantityStr, setQuantityStr] = useState("1");
  const [tradeMethod, setTradeMethod] = useState<MarketTradeMethod>("both");
  const [region, setRegion] = useState("");
  const [contactLink, setContactLink] = useState("");
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 열 때마다 입력 초기화 (거래 종류는 현재 보고 있는 탭을 따른다)
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelected(null);
    setType(defaultType);
    setLanguage("ko");
    setIsFoil(false);
    setCondition("NM");
    setGrade("");
    setPriceStr("");
    setQuantityStr("1");
    setTradeMethod("both");
    setRegion("");
    setContactLink("");
    setNote("");
    setError(null);
    setSubmitting(false);
  }, [open, defaultType]);

  // 카드 목록은 모달을 처음 열 때 한 번 받는다.
  useEffect(() => {
    if (!open || cards) return;
    let alive = true;
    setCardsError(null);
    loadCardOptions()
      .then((list) => {
        if (alive) setCards(list);
      })
      .catch((e: unknown) => {
        if (alive) setCardsError(e instanceof Error ? e.message : "카드 목록을 불러오지 못했습니다.");
      });
    return () => {
      alive = false;
    };
  }, [open, cards]);

  // ESC 닫기 + 배경 스크롤 잠금
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term || !cards) return [];
    return cards
      .filter(
        (c) =>
          c.name.toLowerCase().includes(term) ||
          c.nameEn.toLowerCase().includes(term) ||
          (c.code && c.code.toLowerCase().includes(term)),
      )
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(term) ? 0 : 1;
        const bStarts = b.name.toLowerCase().startsWith(term) ? 0 : 1;
        return aStarts - bStarts;
      })
      .slice(0, 8);
  }, [query, cards]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!selected) {
      setError("카드를 먼저 검색해서 선택해 주세요.");
      return;
    }
    const price = priceStr.trim() === "" ? Number.NaN : Number(priceStr);
    if (!Number.isInteger(price) || price < 0) {
      setError("가격은 0원 이상의 정수(원)로 입력해 주세요. 나눔은 0을 적으면 됩니다.");
      return;
    }
    const quantity = Number(quantityStr);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
      setError("수량은 1장 이상 999장 이하로 입력해 주세요.");
      return;
    }
    const link = normalizeContactLink(coerceHttps(contactLink));
    if (!link) {
      setError("연락 링크는 https:// 로 시작하는 주소만 올릴 수 있습니다. (예: https://open.kakao.com/o/...)");
      return;
    }
    if (note.trim().length > 120) {
      setError("한줄 메모는 120자까지 쓸 수 있습니다.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/market", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          cardId: selected.id,
          language,
          isFoil,
          condition,
          grade: grade || null,
          priceKrw: price,
          quantity,
          tradeMethod,
          region: region.trim() || null,
          contactLink: link,
          note: note.trim() || null,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { item?: MarketListingItem; error?: string };
      if (!res.ok || !data.item) {
        throw new Error(data.error ?? "매물을 등록하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
      onCreated(data.item);
    } catch (err) {
      setError(err instanceof Error ? err.message : "매물을 등록하지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  const showRegion = tradeMethod === "both" || tradeMethod === "direct";

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-scrim/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="market-form-title"
        className="my-4 w-full max-w-lg rounded-xl border border-line bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5">
          <h2 id="market-form-title" className="text-title-lg font-bold text-ink">
            매물 등록
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="grid h-8 w-8 place-items-center rounded-md text-ink-soft transition hover:bg-subcanvas hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 sm:p-5">
          {/* 카드 선택 */}
          <div>
            <label htmlFor="market-card-search" className={labelCls}>
              카드 <span className="text-coral">*</span>
            </label>
            {selected ? (
              <div className="flex items-center gap-3 rounded-lg border border-primary/40 bg-primary/[0.04] p-2.5">
                <div className="relative h-[70px] w-[50px] shrink-0 overflow-hidden rounded bg-subcanvas">
                  {selected.imageUrl ? (
                    <Image src={selected.imageUrl} alt="" fill sizes="50px" className="object-cover object-top" />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-md font-bold text-ink">{selected.name}</p>
                  <p className="truncate text-body-sm text-ink-soft">{selected.nameEn}</p>
                  {selected.code && <p className="font-mono text-label-sm text-ink-soft">{selected.code}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    setQuery("");
                  }}
                  className="shrink-0 rounded-md border border-line px-2.5 py-1.5 text-label-md font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink"
                >
                  변경
                </button>
              </div>
            ) : (
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  id="market-card-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="카드 이름 또는 코드 검색 (예: 야스오, OGN-001)"
                  autoComplete="off"
                  className={cn(inputCls, "pl-9")}
                />
                {query.trim() !== "" && (
                  <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-lg border border-line bg-card shadow-lg">
                    {cardsError ? (
                      <p className="px-3 py-2.5 text-body-sm text-coral">{cardsError}</p>
                    ) : !cards ? (
                      <p className="px-3 py-2.5 text-body-sm text-ink-soft">카드 목록을 불러오는 중…</p>
                    ) : results.length === 0 ? (
                      <p className="px-3 py-2.5 text-body-sm text-ink-soft">검색 결과가 없습니다.</p>
                    ) : (
                      <ul>
                        {results.map((c) => (
                          <li key={c.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelected(c);
                                setQuery("");
                              }}
                              className="flex w-full items-center gap-2.5 px-2.5 py-2 text-left transition hover:bg-subcanvas"
                            >
                              <span className="relative block h-10 w-7 shrink-0 overflow-hidden rounded bg-subcanvas">
                                {c.imageUrl ? (
                                  <Image src={c.imageUrl} alt="" fill sizes="28px" className="object-cover object-top" />
                                ) : null}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-body-sm font-bold text-ink">{c.name}</span>
                                <span className="block truncate text-label-sm text-ink-soft">
                                  {c.nameEn}
                                  {c.code ? ` · ${c.code}` : ""}
                                </span>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}
            {!selected && (
              <p className="mt-1 text-label-sm text-ink-soft">
                리프트바운드 카드 DB 1,155장에서 검색합니다. 고르면 이름·코드·이미지가 자동으로 들어갑니다.
              </p>
            )}
          </div>

          {/* 거래 종류 */}
          <div>
            <span className={labelCls}>거래 종류</span>
            <div className="grid grid-cols-2 gap-1.5">
              {(["sell", "buy"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  aria-pressed={type === t}
                  className={cn(
                    "rounded-md border px-3 py-2 text-label-lg transition",
                    type === t
                      ? "border-primary bg-primary text-white"
                      : "border-line bg-card text-ink-soft hover:border-primary/40 hover:text-ink",
                  )}
                >
                  {t === "sell" ? "팝니다" : "삽니다"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="market-language" className={labelCls}>
                언어
              </label>
              <select
                id="market-language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as MarketCardLanguage)}
                className={inputCls}
              >
                {MARKET_LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="market-condition" className={labelCls}>
                카드 상태
              </label>
              <select
                id="market-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value as MarketCondition)}
                className={inputCls}
              >
                {MARKET_CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label} · {c.desc}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label htmlFor="market-grade" className={labelCls}>
                감정 등급 (선택)
              </label>
              <select
                id="market-grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value as "" | MarketGrade)}
                className={inputCls}
              >
                <option value="">없음 (일반 카드)</option>
                {MARKET_GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="market-price" className={labelCls}>
                가격 (원)
              </label>
              <input
                id="market-price"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                value={priceStr}
                onChange={(e) => setPriceStr(e.target.value)}
                placeholder="예: 12000 (0은 나눔)"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="market-quantity" className={labelCls}>
                수량
              </label>
              <input
                id="market-quantity"
                type="number"
                inputMode="numeric"
                min={1}
                max={999}
                step={1}
                value={quantityStr}
                onChange={(e) => setQuantityStr(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-body-md text-ink">
            <input
              type="checkbox"
              checked={isFoil}
              onChange={(e) => setIsFoil(e.target.checked)}
              className="h-4 w-4 accent-[#f59e0b]"
            />
            포일 카드입니다
          </label>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="market-trade-method" className={labelCls}>
                거래 방식
              </label>
              <select
                id="market-trade-method"
                value={tradeMethod}
                onChange={(e) => setTradeMethod(e.target.value as MarketTradeMethod)}
                className={inputCls}
              >
                {MARKET_TRADE_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="market-region" className={labelCls}>
                직거래 지역 {showRegion ? "" : "(택배만)"}
              </label>
              <input
                id="market-region"
                type="text"
                maxLength={40}
                value={region}
                disabled={!showRegion}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="예: 서울 홍대 / 송파"
                className={cn(inputCls, !showRegion && "opacity-50")}
              />
            </div>
          </div>

          <div>
            <label htmlFor="market-contact" className={labelCls}>
              연락 링크 <span className="text-coral">*</span>
            </label>
            <input
              id="market-contact"
              type="text"
              inputMode="url"
              autoComplete="url"
              value={contactLink}
              onChange={(e) => setContactLink(e.target.value)}
              placeholder="https://open.kakao.com/o/..."
              className={inputCls}
            />
            <p className="mt-1 text-label-sm text-ink-soft">
              오픈카톡 오픈채팅 링크를 만들어 붙여넣어 주세요. https:// 주소만 등록할 수 있고, 다른 사람에게 그대로
              공개됩니다.
            </p>
          </div>

          <div>
            <label htmlFor="market-note" className={labelCls}>
              한줄 메모
            </label>
            <input
              id="market-note"
              type="text"
              maxLength={120}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="예: 얼터아트 1장, 직거래 선호"
              className={inputCls}
            />
          </div>

          <p className="flex items-start gap-1.5 rounded-md border border-amber/30 bg-amber/[0.06] px-3 py-2 text-label-md font-medium leading-relaxed text-ink-soft">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" />
            {MARKET_DISCLAIMER}
          </p>

          {error && (
            <p role="alert" className="rounded-md bg-error-container px-3 py-2 text-body-sm font-semibold text-on-error-container">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-line px-4 py-2 text-label-lg font-bold text-ink-soft transition hover:text-ink"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-primary px-5 py-2 text-label-lg font-bold text-white transition hover:bg-primary-container disabled:opacity-60"
            >
              {submitting ? "등록 중…" : "등록하기"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

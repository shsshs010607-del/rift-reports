"use client";

import { useEffect, useState } from "react";

import type { Card } from "@/lib/types/card";
import { resolveCardText, cardNumber } from "@/lib/types/card";
import { CARD_DOMAINS, CARD_TYPES } from "@/lib/constants";
import { domainGradient, rarityStyle } from "@/lib/card-style";
import { BAN_TAG } from "@/lib/cards/banned";
import { fmtKrw, fmtUsd, fmtWon } from "@/lib/money";
import { printingKey } from "@/lib/cards/print-key";
import {
  krPricesFor,
  primaryKrPrice,
  usdPriceFor,
  type OverseasPrices,
  type PriceMode,
} from "@/lib/cards/prices";
import { CardModal } from "@/components/cards/card-modal";
import { LocalizedCard } from "@/components/cards/localized-card";
import { useLang } from "@/lib/i18n/use-lang";

const DOMAIN_LABEL = new Map(CARD_DOMAINS.map((d) => [d.slug, d.label]));
const DOMAIN_LABEL_EN = new Map(CARD_DOMAINS.map((d) => [d.slug, d.en]));
const TYPE_LABEL = new Map(CARD_TYPES.map((t) => [t.slug, t.label]));
const TYPE_LABEL_EN = new Map(CARD_TYPES.map((t) => [t.slug, t.en]));

/**
 * 카드 그리드 (클라이언트). 카드를 누르면 페이지 이동 없이 비교 모달을 연다.
 * 변형 인쇄판(얼터아트·프로모 등)은 별도 타일이 아니라 기본 카드 모달 안에서 비교한다.
 *
 * 타일 가격은 `priceMode` 에 따라 한글판(국내 샵 판매가 · 원) 또는 영문판(해외 TCGplayer 시세 · USD)이다.
 * 그 모드에 시세가 없는 카드는 금액을 지어내지 않고 "미등록"으로 적는다.
 */
export function CardGrid({
  cards,
  overseas,
  priceMode = "kr",
  lang = "ko",
}: {
  cards: Card[];
  /** 영문판(해외 TCGplayer) 시세 — 인쇄판 키 → USD. 한글판(국내 샵) 시세는 카드 모듈이 직접 읽는다. */
  overseas?: OverseasPrices;
  /** 지금 보여줄 가격 — "kr" 한글판(국내) | "en" 영문판(해외) */
  priceMode?: PriceMode;
  lang?: "ko" | "en";
}) {
  const [index, setIndex] = useState<number | null>(null);
  const selected = index != null ? cards[index] : null;
  const [collection, setCollection] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch("/api/collection")
      .then((r) => (r.ok ? r.json() : {}))
      .then((m: Record<string, number>) => setCollection(m ?? {}))
      .catch(() => {});
  }, []);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {cards.map((card, i) => (
          // 전장(가로) 카드는 두 칸을 써서 카드 원본 비율 그대로 보여준다.
          <li key={card.id} className={card.orientation === "landscape" ? "col-span-2" : undefined}>
            <CardTile
              card={card}
              onOpen={() => setIndex(i)}
              overseas={overseas}
              priceMode={priceMode}
              priority={i < 4}
              lang={lang}
            />
          </li>
        ))}
      </ul>
      {selected && index != null && (
        <CardModal
          card={selected}
          onClose={() => setIndex(null)}
          onPrev={index > 0 ? () => setIndex(index - 1) : undefined}
          onNext={index < cards.length - 1 ? () => setIndex(index + 1) : undefined}
          position={`${index + 1} / ${cards.length}`}
          ownedQty={collection[selected.id] ?? 0}
          initialLocale={lang}
          overseas={overseas}
          onOwnedChange={(cardId, qty) =>
            setCollection((prev) => ({ ...prev, [cardId]: qty }))
          }
        />
      )}
    </>
  );
}

function CardTile({
  card,
  onOpen,
  overseas,
  priceMode,
  priority,
  lang,
}: {
  card: Card;
  onOpen: () => void;
  overseas?: OverseasPrices;
  priceMode: PriceMode;
  /** 화면 맨 위 첫 줄 카드 — lazy 대신 즉시 로드해 빈 칸이 안 보이게 */
  priority?: boolean;
  lang: "ko" | "en";
}) {
  const en = lang === "en";
  const text = resolveCardText(card, lang);
  const variants = card.printings.length - 1;
  const accent = domainGradient(card.domains);
  const rarity = rarityStyle(card.rarity);
  const num = cardNumber(card);

  // 타일 가격 = 대표(기본) 인쇄판 기준
  const base = card.printings.find((p) => p.isBase) ?? card.printings[0];
  const key = base ? printingKey(card.setCode, base.id) : null;
  const kr = priceMode === "kr" ? primaryKrPrice(krPricesFor(key)) : null;
  const usd = priceMode === "en" ? usdPriceFor(overseas, key) : null;
  const rate = overseas?.usdKrw ?? 0;

  return (
    <button
      type="button"
      onClick={onOpen}
      style={{ ["--accent" as string]: accent, ["--ring" as string]: rarity.ring }}
      className="group relative flex h-full w-full flex-col overflow-hidden rounded-md border border-outline-variant bg-surface-container-lowest text-left transition duration-150 hover:border-primary/50 hover:shadow-e1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      {/* 영역 색 상단 스트립 */}
      <span
        aria-hidden
        className="h-1 w-full shrink-0"
        style={{ background: accent }}
      />

      <div className="relative overflow-hidden bg-surface-container">
        <LocalizedCard
          card={card}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          priority={priority}
          wideFrame
          className="!rounded-none transition duration-300 group-hover:scale-[1.04]"
        />
        {/* 호버 시 카드 위로 흐르는 광택 */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden"
        />
        {typeof card.cost === "number" && (
          <span className="absolute left-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-label-sm font-bold text-white ring-1 ring-white/30">
            {card.cost}
          </span>
        )}
        {variants > 0 && (
          <span className="absolute right-1.5 top-1.5 rounded-full bg-black/65 px-1.5 py-0.5 text-label-sm font-bold text-white">
            +{variants} {en ? "art" : "종"}
          </span>
        )}
        {(card.rarity === "epic" || card.rarity === "rare") && (
          <span
            className={`absolute bottom-1.5 right-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wide ${rarity.className}`}
          >
            {en ? rarity.labelEn : rarity.label}
          </span>
        )}
        {card.subtypes.includes(BAN_TAG) && (
          <span className="absolute bottom-1.5 left-1.5 rounded bg-error px-1.5 py-0.5 text-[10px] font-black text-white">
            {en ? "Ban" : "밴"}
          </span>
        )}
      </div>

      <div className="flex items-start gap-2 p-2">
        <span className="mt-0.5 flex shrink-0 gap-0.5">
          {card.domains.length === 0 && (
            <span className="grid h-5 w-5 place-items-center rounded-full bg-line text-[9px] font-bold text-white">
              {en ? "N" : "무"}
            </span>
          )}
          {card.domains.map((slug) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={slug}
              src={`/domains/${slug}.svg`}
              alt={(en ? DOMAIN_LABEL_EN : DOMAIN_LABEL).get(slug) ?? slug}
              title={(en ? DOMAIN_LABEL_EN : DOMAIN_LABEL).get(slug) ?? slug}
              width={20}
              height={20}
              className="h-5 w-5 transition group-hover:scale-110"
            />
          ))}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-1.5">
            <span className="truncate text-label-md font-bold text-ink transition group-hover:text-primary-strong">
              {text.name}
            </span>
            {kr != null && (
              <span className="ml-auto flex shrink-0 items-baseline gap-1">
                <span className="text-label-sm font-bold tabular-nums text-primary-strong">{fmtWon(kr[0])}</span>
                {kr[1] <= 0 && (
                  <span className="text-[10px] font-semibold text-ink-soft/70">{en ? "Out" : "품절"}</span>
                )}
              </span>
            )}
            {usd != null && (
              <span className="ml-auto shrink-0 text-label-sm font-bold tabular-nums text-amber">
                {fmtUsd(usd)}
              </span>
            )}
          </span>
          {/* 카드 번호 칩 + 타입 — 모바일 2열 폭에서도 잘리지 않게 줄바꿈 허용 */}
          <span className="mt-0.5 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-label-sm text-ink-soft">
            <span className="rounded bg-subcanvas px-1 py-px font-mono text-[10px] text-ink-soft ring-1 ring-line">
              {num ?? card.setCode}
            </span>
            <span className="min-w-0 truncate">
              {(en ? TYPE_LABEL_EN : TYPE_LABEL).get(card.type) ?? card.type}
              {typeof card.power === "number" && ` · ⚔ ${card.power}`}
            </span>
            {/* 영문판 선택 시: 달러 옆에 참고 환산 원화를 작게 병기 / 시세가 없는 카드는 미등록을 솔직히 적는다 */}
            {priceMode === "en" && usd != null && rate > 0 && (
              <span className="ml-auto shrink-0 tabular-nums text-[11px] text-ink-soft/80">
                ≈ {fmtKrw(usd, rate)}
              </span>
            )}
            {priceMode === "kr" && kr == null && (
              <span className="ml-auto shrink-0 text-[11px] font-medium text-ink-soft/60">
                {en ? "No KR price" : "국내 미등록"}
              </span>
            )}
            {priceMode === "en" && usd == null && (
              <span className="ml-auto shrink-0 text-[11px] font-medium text-ink-soft/60">
                {en ? "No US price" : "해외 미등록"}
              </span>
            )}
          </span>
        </span>
      </div>
    </button>
  );
}

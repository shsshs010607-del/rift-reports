"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import type { Card } from "@/lib/types/card";
import { CARD_DOMAINS } from "@/lib/constants";
import { LocalizedCard } from "@/components/cards/localized-card";

const DOMAIN_COLOR = Object.fromEntries(CARD_DOMAINS.map((d) => [d.slug, d.color]));

const RARITY_LABEL: Record<string, string> = {
  common: "커먼",
  uncommon: "언커먼",
  rare: "레어",
  epic: "에픽",
  legendary: "전설",
  showcase: "쇼케이스",
};

const cache = new Map<string, Promise<Card | null>>();

export function lookup(name: string): Promise<Card | null> {
  const key = name.trim().toLowerCase();
  if (!key) return Promise.resolve(null);
  if (!cache.has(key)) {
    cache.set(
      key,
      fetch(`/api/cards?q=${encodeURIComponent(name.trim())}&limit=12`)
        .then((r) => (r.ok ? r.json() : { cards: [] }))
        .then((d: { cards: Card[] }) => {
          const cards = d.cards ?? [];
          const lc = name.trim().toLowerCase();
          return (
            cards.find(
              (c) =>
                c.name.toLowerCase() === lc ||
                c.localization.en.name.toLowerCase() === lc,
            ) ??
            cards.find((c) => c.name.toLowerCase().includes(lc)) ??
            cards[0] ??
            null
          );
        })
        .catch(() => null),
    );
  }
  return cache.get(key)!;
}

function CardMeta({ card }: { card: Card }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      {typeof card.cost === "number" && (
        <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-primary/10 text-[11px] font-bold tabular-nums text-primary-strong">
          {card.cost}
        </span>
      )}
      <span className="flex shrink-0 gap-0.5">
        {card.domains.map((d) => (
          <span
            key={d}
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: DOMAIN_COLOR[d] ?? "#999" }}
          />
        ))}
      </span>
      <span className="truncate text-[12px] font-semibold text-ink">{card.name}</span>
    </span>
  );
}

/**
 * 커뮤니티 글 본문의 `[[카드명]]` → 카드 이미지 (클릭 시 카드 검색).
 * - `block`: 카드 한 장을 본문 폭 안에 세워 보여 준다(문단 밖 단독 카드).
 * - `inline`: 문장 안에 들어가는 작은 카드 — 문단 안에서도 깨지지 않게 inline-block.
 */
export function CardInline({
  name,
  display = "block",
}: {
  name: string;
  display?: "block" | "inline";
}) {
  const [card, setCard] = useState<Card | null | undefined>(undefined);

  useEffect(() => {
    let live = true;
    lookup(name).then((c) => live && setCard(c));
    return () => {
      live = false;
    };
  }, [name]);

  if (card === undefined) {
    return (
      <span
        className={`block aspect-[744/1039] animate-pulse rounded-md border border-line bg-subcanvas ${
          display === "inline" ? "inline-flex w-[120px] align-top" : "w-full"
        }`}
      />
    );
  }
  if (!card) {
    return (
      <span className="mx-0.5 rounded bg-subcanvas px-1 text-body-sm text-ink-soft">[[{name}]]</span>
    );
  }

  const wide = card.orientation === "landscape";

  return (
    <Link
      href={`/cards?q=${encodeURIComponent(card.name)}`}
      title={card.name}
      className={`group overflow-hidden rounded-md border border-line bg-card align-top transition hover:border-primary/50 ${
        display === "inline" ? "mr-1 inline-block w-[120px]" : "block"
      }`}
    >
      <LocalizedCard
        card={card}
        sizes={display === "inline" ? "120px" : "(max-width: 640px) 45vw, 220px"}
        className="!rounded-none"
        wideFrame={wide}
      />
      <span className="flex items-center justify-between gap-1 border-t border-line/70 px-2 py-1.5">
        <CardMeta card={card} />
        {card.rarity && display === "block" && (
          <span className="shrink-0 text-[10px] font-semibold tracking-wide text-ink-soft/80">
            {RARITY_LABEL[card.rarity] ?? card.rarity}
          </span>
        )}
      </span>
    </Link>
  );
}

/**
 * 한 줄에 `[[카드명]] [[카드명]] ...` 이 오면 카드 2~5장을 가로 그리드로 깐다.
 * (본문에서 카드 쇼케이스를 세로로 길게 늘어놓지 않기 위한 블록)
 */
export function CardStrip({ names }: { names: string[] }) {
  const [cards, setCards] = useState<(Card | null | undefined)[]>(() => names.map(() => undefined));

  useEffect(() => {
    let live = true;
    Promise.all(names.map((n) => lookup(n))).then((found) => {
      if (live) setCards(found);
    });
    return () => {
      live = false;
    };
  }, [names.join("|")]);

  const cols =
    names.length === 1
      ? "grid-cols-1 max-w-[220px]"
      : names.length === 2
        ? "grid-cols-2 max-w-md"
        : names.length === 3
          ? "grid-cols-3"
          : "grid-cols-2 sm:grid-cols-4";

  return (
    <div className={`mt-6 grid gap-2.5 ${cols}`}>
      {names.map((name, idx) => {
        const card = cards[idx];
        if (card === undefined) {
          return (
            <span
              key={idx}
              className="block aspect-[744/1039] w-full animate-pulse rounded-md border border-line bg-subcanvas"
            />
          );
        }
        if (!card) {
          return (
            <span
              key={idx}
              className="grid place-items-center rounded-md border border-line bg-subcanvas p-3 text-[12px] text-ink-soft"
            >
              [[{name}]]
            </span>
          );
        }
        const wide = card.orientation === "landscape";
        return (
          <Link
            key={card.id + idx}
            href={`/cards?q=${encodeURIComponent(card.name)}`}
            title={card.name}
            className="group overflow-hidden rounded-md border border-line bg-card transition hover:border-primary/50"
          >
            <LocalizedCard
              card={card}
              sizes="(max-width: 640px) 45vw, 180px"
              className="!rounded-none"
              wideFrame={wide}
            />
            <span className="flex items-center justify-between gap-1 border-t border-line/70 px-2 py-1.5">
              <CardMeta card={card} />
              {card.rarity && (
                <span className="shrink-0 text-[10px] font-semibold tracking-wide text-ink-soft/80">
                  {RARITY_LABEL[card.rarity] ?? card.rarity}
                </span>
              )}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

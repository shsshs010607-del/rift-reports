import { ArrowDown, Brain, Droplet, Dumbbell, Flame, Shield, Shuffle } from "lucide-react";

import { RESOURCE_EXAMPLE, RESOURCE_UI } from "@/content/beginner-guide";
import { RESOURCE_UI_EN } from "@/content/beginner-guide-en";
import { CARD_DOMAINS } from "@/lib/constants";
import { resolveCardText, type Card } from "@/lib/types/card";
import type { Lang } from "@/lib/i18n";

const DOMAIN_ICONS: Record<string, typeof Flame> = {
  fury: Flame,
  calm: Droplet,
  mind: Brain,
  body: Dumbbell,
  chaos: Shuffle,
  order: Shield,
};

/** 이 카드가 자원 섹션 예시(카이사 - 진화)인지. */
export function isResourceExampleCard(card: Card | null): card is Card {
  if (!card) return false;
  const ids: readonly string[] = RESOURCE_EXAMPLE.cardIds;
  return ids.some((id) => card.id === id || card.printings.some((p) => p.id === id));
}

/**
 * 룬 카드 한 장. 탈진은 옆으로 눕힌 모양, 재활용은 룬 덱(아래)으로 내려가는 화살표로 구분한다.
 */
function RuneCard({
  color,
  exhausted = false,
  recycled = false,
}: {
  color: string;
  exhausted?: boolean;
  recycled?: boolean;
}) {
  return (
    <span className="flex w-[34px] flex-col items-center gap-0.5">
      <span className="grid h-[30px] place-items-center">
        <span
          className="block rounded-[3px] border-2"
          style={{
            width: exhausted ? 30 : 19,
            height: exhausted ? 19 : 30,
            borderColor: color,
            backgroundColor: recycled ? `${color}66` : `${color}26`,
          }}
        />
      </span>
      {recycled ? (
        <ArrowDown className="h-3 w-3 text-[#9fc0f5]" aria-hidden />
      ) : (
        <span className="h-3" aria-hidden />
      )}
    </span>
  );
}

/**
 * 05 자원 — 룬 지불 도해.
 * 위: 탈진(에너지)과 재활용(힘)을 나란히. 아래: 예시 카드(카이사 - 진화)를 실제 룬 몇 장으로 내는지.
 */
export function RunePayment({ card, lang }: { card: Card | null; lang: Lang }) {
  const en = lang === "en";
  const U = en ? RESOURCE_UI_EN : RESOURCE_UI;
  const { energy, power, domain } = RESOURCE_EXAMPLE;
  const domainInfo = CARD_DOMAINS.find((d) => d.slug === domain);
  const domainLabel = domainInfo ? (en ? domainInfo.en : domainInfo.label) : domain;
  const color = domainInfo?.color ?? "#3b82f6";
  const DomainIcon = DOMAIN_ICONS[domain] ?? Brain;
  const rest = energy - power;

  const fill = (s: string) =>
    s
      .replace(/\{energy\}/g, String(energy))
      .replace(/\{power\}/g, String(power))
      .replace(/\{rest\}/g, String(rest))
      .replace(/\{domain\}/g, domainLabel);

  const example = isResourceExampleCard(card);

  return (
    <div className="overflow-hidden rounded-lg border border-white/10 bg-[#0b1220] text-white">
      <div className="px-4 pt-4 sm:px-5 sm:pt-5">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7fa6e8]">
          <DomainIcon className="h-3.5 w-3.5" style={{ color }} aria-hidden />
          {U.runeTitle}
        </p>
        <p className="mt-1 text-body-sm leading-relaxed text-slate-300">{U.runeLead}</p>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-md border border-white/10 bg-white/[0.03] px-3 py-2.5">
            <RuneCard color={color} exhausted />
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-white">
                {U.exhaustLabel}
                {U.exhaustGloss && (
                  <span className="ml-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    {U.exhaustGloss}
                  </span>
                )}
                <span className="ml-1.5 text-[11px] font-normal text-slate-400">{U.exhaustHow}</span>
              </p>
              <p className="mt-0.5 text-[13px] font-extrabold tabular-nums text-[#9fc0f5]">{U.exhaustResult}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{U.exhaustNote}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-md border border-white/10 bg-white/[0.03] px-3 py-2.5">
            <RuneCard color={color} recycled />
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-white">
                {U.recycleLabel}
                {U.recycleGloss && (
                  <span className="ml-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    {U.recycleGloss}
                  </span>
                )}
                <span className="ml-1.5 text-[11px] font-normal text-slate-400">{U.recycleHow}</span>
              </p>
              <p className="mt-0.5 text-[13px] font-extrabold tabular-nums text-[#9fc0f5]">
                {fill(U.recycleResult)}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{U.recycleNote}</p>
            </div>
          </div>
        </div>
      </div>

      {example && (
        <div className="mt-4 border-t border-white/10 px-4 py-4 sm:px-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7fa6e8]">{U.exampleLabel}</p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-[13px] font-bold text-white">{resolveCardText(card, lang).name}</span>
            <span className="text-[12px] font-extrabold tabular-nums text-slate-300">{fill(U.exampleCost)}</span>
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex items-center gap-1" aria-hidden>
              {Array.from({ length: energy }).map((_, i) => (
                <RuneCard key={i} color={color} exhausted recycled={i === energy - 1} />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-[3px] border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-bold tabular-nums text-slate-200">
                {fill(U.exampleChips[0])}
              </span>
              <span className="rounded-[3px] px-2 py-1 text-[11px] font-bold tabular-nums text-[#0b1220]" style={{ backgroundColor: "#9fc0f5" }}>
                {fill(U.exampleChips[1])}
              </span>
            </div>
          </div>

          <p className="mt-2.5 text-[12px] leading-relaxed text-slate-300">{fill(U.exampleLine)}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{fill(U.exampleNote)}</p>
        </div>
      )}
    </div>
  );
}

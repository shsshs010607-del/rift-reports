import Link from "next/link";
import { ArrowUpRight, ExternalLink, FileText, Gamepad2, MapPin, Printer } from "lucide-react";

import { BeginnerGuide, GUIDE_TOC } from "@/components/rules/beginner-guide";
import { RESOURCE_EXAMPLE } from "@/content/beginner-guide";
import { getCardService, CardServiceError } from "@/lib/services/cardService";
import type { Card } from "@/lib/types/card";
import { pick, type Lang } from "@/lib/i18n";

const RIFT_ATLAS_URL = "https://play.riftatlas.com/";

/** 공식 규칙 원문 — playriftbound.com rules hub 에 걸린 최신 PDF. */
const CORE_RULES_PDF_KO =
  "https://cmsassets.rgpub.io/sanity/files/dsfx7636/news_live/162b6f1a4bf6711b778684336566483f4dce256c.pdf";
const CORE_RULES_PDF_EN =
  "https://cmsassets.rgpub.io/sanity/files/dsfx7636/news_live/5c7946f7c3b8c6e0faff85ab6dadc6d2e721ea94.pdf";
const RULES_HUB_KO = "https://playriftbound.com/ko-kr/rules-hub/";
const RULES_HUB_EN = "https://playriftbound.com/en-us/rules-hub/";

async function pickExampleCard(): Promise<Card | null> {
  try {
    const all = await getCardService().getAllCards();
    // 05 자원 섹션 예시 — 카이사 - 진화(에너지 6 + 정신 힘 1). 인쇄판 id로도 찾는다.
    for (const id of RESOURCE_EXAMPLE.cardIds) {
      const kaisa = all.find((c) => c.id === id || c.printings.some((p) => p.id === id));
      if (kaisa) return kaisa;
    }
    return (
      all.find(
        (c) => c.type === "unit" && typeof c.cost === "number" && c.cost >= 2 && c.cost <= 4 && c.domains.length === 1,
      ) ??
      all.find((c) => c.type === "unit" && typeof c.cost === "number") ??
      null
    );
  } catch (err) {
    if (!(err instanceof CardServiceError)) throw err;
    return null;
  }
}

export async function RulesView({ lang }: { lang: Lang }) {
  const exampleCard = await pickExampleCard();
  const en = lang === "en";
  const toc = GUIDE_TOC;

  return (
    <div className="pb-2">
      {/* 머리 — 규칙집 표지처럼 한 덩어리로. */}
      <header className="overflow-hidden rounded-xl border border-[#1e293b] bg-[#0b1220] px-5 py-6 text-white sm:px-7 sm:py-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7fa6e8]">
          <span className="rounded-[3px] bg-[#4f83f1]/20 px-1.5 py-0.5">{en ? "Rulebook" : "룰북"}</span>
          <span className="text-slate-400">{pick(lang, "2탄 스피릿포지드 기준", "Set 2 Spiritforged")}</span>
        </p>
        <h1 className="mt-2.5 font-display text-headline-lg text-white sm:text-[30px] sm:leading-[38px]">
          {pick(lang, "초보자 가이드", "Beginner guide")}
        </h1>
        <p className="mt-2 max-w-2xl text-body-md leading-relaxed text-slate-300">
          {pick(
            lang,
            "상자를 처음 열었을 때 필요한 것만 순서대로 담았습니다. 덱 56장 구성부터 마지막 1점 규칙까지, 10분이면 다 읽습니다.",
            "Only what you need when you open your first box, in order. From the 56-card deck to the final point rule, about ten minutes end to end.",
          )}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a
            href={en ? CORE_RULES_PDF_EN : CORE_RULES_PDF_KO}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.06] px-3 py-2 text-[12px] font-bold text-white transition hover:bg-white/[0.12]"
          >
            <FileText className="h-3.5 w-3.5" />
            {pick(lang, "공식 핵심 규칙 2026-10-09 (PDF)", "Official Core Rules 2026-10-09 (PDF)")}
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
          <a
            href={en ? RULES_HUB_EN : RULES_HUB_KO}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-2 text-[12px] font-bold text-slate-200 transition hover:bg-white/[0.06]"
          >
            {pick(lang, "공식 규칙 허브 · 금지 카드", "Rules hub · banned cards")}
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
          <Link
            href={en ? "/en/glossary" : "/glossary"}
            className="inline-flex items-center gap-1 rounded-md px-1 py-2 text-[12px] font-bold text-[#9fc0f5] hover:underline"
          >
            {pick(lang, "용어사전에서 한글 용어 찾기", "Open the glossary")}
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
        </div>
        {/* 핵심 숫자 — 가이드에서 답을 찾을 세 가지. */}
        <div className="grid shrink-0 grid-cols-3 gap-2 lg:w-[300px]">
          {[
            { value: pick(lang, "8점", "8"), label: pick(lang, "먼저 채우면 승리", "points to win") },
            { value: pick(lang, "56장", "56"), label: pick(lang, "덱 한 벌", "cards in a deck") },
            { value: pick(lang, "6단계", "6"), label: pick(lang, "한 턴의 순서", "phases per turn") },
          ].map((s) => (
            <div key={s.label} className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-2 text-center">
              <p className="font-display text-title-lg leading-tight text-white">{s.value}</p>
              <p className="mt-0.5 text-[10px] leading-tight text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
        </div>
      </header>

      {/* 카드가 아직 없어도 시작할 수 있는 세 갈래. */}
      <section className="mt-3 grid gap-2 sm:grid-cols-3">
        <a
          href={RIFT_ATLAS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start gap-2.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 py-3 transition hover:border-primary/40 hover:bg-surface-container-low"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-primary-fixed text-primary">
            <Gamepad2 className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1 text-body-md font-bold text-ink">
              {pick(lang, "브라우저로 먼저 해보기", "Try it in the browser")}
              <ArrowUpRight className="h-3.5 w-3.5 text-ink-soft" />
            </span>
            <span className="mt-0.5 block text-body-sm text-ink-soft">
              {pick(lang, "Rift Atlas 시뮬레이터에서 룰부터 익히기", "Learn the rules in the Rift Atlas simulator")}
            </span>
          </span>
        </a>
        <Link
          href={en ? "/en/cards/proxy" : "/cards/proxy"}
          className="group flex items-start gap-2.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 py-3 transition hover:border-primary/40 hover:bg-surface-container-low"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-primary-fixed text-primary">
            <Printer className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1 text-body-md font-bold text-ink">
              {pick(lang, "프록시로 연습", "Practise with proxies")}
              <ArrowUpRight className="h-3.5 w-3.5 text-ink-soft" />
            </span>
            <span className="mt-0.5 block text-body-sm text-ink-soft">
              {pick(lang, "카드가 없어도 집에서 뽑아서", "Print a deck at home")}
            </span>
          </span>
        </Link>
        <Link
          href={en ? "/en/shops" : "/shops"}
          className="group flex items-start gap-2.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 py-3 transition hover:border-primary/40 hover:bg-surface-container-low"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-primary-fixed text-primary">
            <MapPin className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1 text-body-md font-bold text-ink">
              {pick(lang, "가까운 매장 찾기", "Find a store")}
              <ArrowUpRight className="h-3.5 w-3.5 text-ink-soft" />
            </span>
            <span className="mt-0.5 block text-body-sm text-ink-soft">
              {pick(lang, "직접 플레이할 곳부터", "Start with a place to play")}
            </span>
          </span>
        </Link>
      </section>

      {/* 목차 — 스크롤해도 위에 붙어 있는다. */}
      <nav
        aria-label={pick(lang, "가이드 목차", "Guide sections")}
        className="sticky top-[60px] z-30 -mx-4 mt-4 border-y border-outline-variant bg-background/95 px-4 backdrop-blur sm:-mx-6 sm:px-6"
      >
        <ul className="flex gap-1.5 overflow-x-auto py-2">
          {toc.map((t) => (
            <li key={t.id} className="shrink-0">
              <a
                href={`#${t.id}`}
                className="inline-flex rounded-[3px] border border-outline-variant bg-surface-container-lowest px-2 py-1 text-[11px] font-bold text-ink-soft transition hover:border-primary/40 hover:text-primary-strong"
              >
                {en ? t.labelEn : t.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-7">
        <BeginnerGuide exampleCard={exampleCard} lang={lang} />
      </div>
    </div>
  );
}

import Link from "next/link";
import { ArrowUpRight, ExternalLink, Gamepad2, MapPin, Printer } from "lucide-react";

import { BeginnerGuide } from "@/components/rules/beginner-guide";
import { getCardService, CardServiceError } from "@/lib/services/cardService";
import type { Card } from "@/lib/types/card";
import { pick, type Lang } from "@/lib/i18n";

const RIFT_ATLAS_URL = "https://play.riftatlas.com/";
const CORE_RULES_PDF =
  "https://cmsassets.rgpub.io/sanity/files/dsfx7636/news_live/572377fcaa704a05f72eb42c104079d3b3bcf740.pdf";

async function pickExampleCard(): Promise<Card | null> {
  try {
    const all = await getCardService().getAllCards();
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

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-display text-headline-md text-ink">{pick(lang, "초보자 가이드", "Beginner guide")}</h1>
        <p className="mt-0.5 text-body-md text-ink-soft">
          {pick(
            lang,
            "Riftbound Core Rules(2025-12-01) 요약. 정확한 판정은 최신 공식 룰을 따르세요.",
            "A summary of the Riftbound Core Rules (2025-12-01). For exact rulings, always follow the latest official rules.",
          )}
        </p>
        <a
          href={CORE_RULES_PDF}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-label-md font-bold text-primary-strong hover:underline"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          {pick(lang, "공식 Core Rules 원문 보기 (PDF · 영문)", "Read the official Core Rules (PDF · English)")}
        </a>
      </header>

      <div className="mb-8 grid gap-3">
        <div className="surface flex flex-col justify-between gap-3 p-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-label-sm font-bold uppercase tracking-wide text-primary-strong">
              <Gamepad2 className="h-4 w-4" />
              {pick(lang, "TCG가 처음이신가요?", "New to TCGs?")}
            </p>
            <p className="mt-1.5 text-body-sm leading-relaxed text-ink-soft">
              {pick(
                lang,
                "카드가 없어도 괜찮아요 — Rift Atlas 시뮬레이터에서 브라우저로 바로 룰을 연습하고 게임을 시뮬레이션해볼 수 있어요.",
                "No cards needed — practise the rules and simulate games right in your browser with the Rift Atlas simulator.",
              )}
            </p>
          </div>
          <a
            href={RIFT_ATLAS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-label-md font-bold text-white transition hover:bg-primary-container"
          >
            {pick(lang, "Rift Atlas 시뮬레이터에서 연습하기", "Practise in the Rift Atlas simulator")}
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href={en ? "/en/cards/proxy" : "/cards/proxy"}
            className="flex items-center gap-3 rounded-2xl border border-line/70 bg-card px-4 py-3 transition hover:bg-surface-container"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary-strong">
              <Printer className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-body-md font-bold text-ink">{pick(lang, "프록시 인쇄하기", "Print proxies")}</p>
              <p className="text-body-sm text-ink-soft">
                {pick(lang, "카드 없이 집에서 바로 뽑아 연습하세요", "Practise at home with printed proxies")}
              </p>
            </div>
          </Link>

          <Link
            href={en ? "/en/shops" : "/shops"}
            className="flex items-center gap-3 rounded-2xl border border-line/70 bg-card px-4 py-3 transition hover:bg-surface-container"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary-strong">
              <MapPin className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-body-md font-bold text-ink">{pick(lang, "내 주변 매장 찾기", "Find a store")}</p>
              <p className="text-body-sm text-ink-soft">
                {pick(lang, "근처에서 플레이할 매장을 찾아보세요", "Find a place to play near you")}
              </p>
            </div>
          </Link>
        </div>
      </div>

      <BeginnerGuide exampleCard={exampleCard} lang={lang} />
    </div>
  );
}

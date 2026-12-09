import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { GlossaryBrowser } from "@/components/rules/glossary-browser";
import { pick, type Lang } from "@/lib/i18n";

export const GLOSSARY_META = {
  ko: {
    title: "용어",
    description: "리프트바운드 키워드·룰 용어 사전. 한글·영문 검색, 카드 효과 연동.",
  },
  en: {
    title: "Glossary",
    description:
      "Riftbound keywords and rules terms in English and Korean, searchable and linked to card text.",
  },
} as const;

export function GlossaryView({ lang }: { lang: Lang }) {
  return (
    <div>
      <Link
        href={lang === "en" ? "/en/rules" : "/rules"}
        className="mb-3 inline-flex items-center gap-1 text-body-sm text-ink-soft hover:text-primary-strong"
      >
        <ArrowLeft className="h-4 w-4" />
        {pick(lang, "룰 · 초보자 가이드", "Rules · beginner guide")}
      </Link>
      <header className="mb-6">
        <h1 className="font-display text-headline-md text-ink">{pick(lang, "용어 사전", "Glossary")}</h1>
        <p className="mt-0.5 text-body-md text-ink-soft">
          {pick(
            lang,
            "키워드 · 룰 용어. 한글·영문 모두 검색되고, 카드 효과 텍스트와 연결됩니다.",
            "Keywords and rules terms, searchable in English or Korean and linked to card text.",
          )}
        </p>
      </header>

      <GlossaryBrowser />
    </div>
  );
}

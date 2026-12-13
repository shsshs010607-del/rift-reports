import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { OfficialSetView } from "@/views/official-set-view";
import { getRiotContent, getRiotSet } from "@/lib/riot/content";
import { officialSetInfo } from "@/lib/riot/sets";
import { pageAlternates } from "@/lib/i18n";

/** 세트 원문 — ISR 6시간. 세트 목록은 공식 API(없으면 스냅샷)에서 가져온다. */
export const revalidate = 21600;

export async function generateStaticParams() {
  const { content } = await getRiotContent();
  return content.sets.map((s) => ({ set: s.code.toLowerCase() }));
}

export async function generateMetadata(props: {
  params: Promise<{ set: string }>;
}): Promise<Metadata> {
  const { set: code } = await props.params;
  const { set } = await getRiotSet(code);
  if (!set) return { title: "공식 카드 원문" };
  const info = officialSetInfo(set.code, set.name, set.longName);
  return {
    title: `${info.label} 공식 카드 원문 (${set.code})`,
    description: `${set.longName} ${set.size}장의 카드 원문 — 라이엇 공식 콘텐츠 API(영문).${
      info.krRelease ? "" : " 국내 미발매 세트 프리뷰."
    }`,
    alternates: pageAlternates(`/cards/official/${set.code.toLowerCase()}`),
  };
}

export default async function OfficialSetPage(props: { params: Promise<{ set: string }> }) {
  const { set: code } = await props.params;
  const result = await getRiotSet(code);
  if (!result.set) notFound();
  return <OfficialSetView lang="ko" result={{ ...result, set: result.set }} />;
}

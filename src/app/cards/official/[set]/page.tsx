import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { OfficialSetView } from "@/views/official-set-view";
import { getRiotContent, getRiotSet } from "@/lib/riot/content";
import { officialSetInfo } from "@/lib/riot/sets";
import { pageMeta } from "@/lib/seo/meta";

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
  if (!set) return { title: "리프트바운드 공식 카드 원문" };
  const info = officialSetInfo(set.code, set.name, set.longName);
  return pageMeta({
    path: `/cards/official/${set.code.toLowerCase()}`,
    title: `리프트바운드 ${info.label} 공식 카드 원문 (${set.code})`,
    description: `${set.longName} 카드 ${set.size}장의 영문 원문을 라이엇 공식 콘텐츠 API에서 제공합니다.${
      info.krRelease ? " 국내 발매 세트입니다." : " 국내 미발매 세트 프리뷰입니다."
    }`,
  });
}

export default async function OfficialSetPage(props: { params: Promise<{ set: string }> }) {
  const { set: code } = await props.params;
  const result = await getRiotSet(code);
  if (!result.set) notFound();
  return <OfficialSetView lang="ko" result={{ ...result, set: result.set }} />;
}

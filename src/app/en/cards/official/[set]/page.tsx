import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { OfficialSetView } from "@/views/official-set-view";
import { getRiotContent, getRiotSet } from "@/lib/riot/content";
import { officialSetInfo } from "@/lib/riot/sets";
import { pageMeta } from "@/lib/seo/meta";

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
  if (!set) return { title: "Riftbound official card index" };
  return pageMeta({
    path: `/cards/official/${set.code.toLowerCase()}`,
    lang: "en",
    title: `Riftbound ${set.longName} (${set.code}) official card list`,
    description: `All ${set.size} ${set.longName} cards with rules text straight from Riot's official content API.`,
  });
}

export default async function EnOfficialSetPage(props: { params: Promise<{ set: string }> }) {
  const { set: code } = await props.params;
  const result = await getRiotSet(code);
  if (!result.set) notFound();
  return <OfficialSetView lang="en" result={{ ...result, set: result.set }} />;
}

import type { Metadata } from "next";

import { GlossaryView, GLOSSARY_META } from "@/views/glossary-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/glossary",
  title: "리프트바운드 용어 사전 · 룰 키워드 한영 검색",
  description: GLOSSARY_META.ko.description,
});

export default function GlossaryPage() {
  return <GlossaryView lang="ko" />;
}

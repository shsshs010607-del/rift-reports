import type { Metadata } from "next";

import { GlossaryView, GLOSSARY_META } from "@/views/glossary-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/glossary",
  lang: "en",
  title: "Riftbound glossary · keyword and rules terms",
  description: GLOSSARY_META.en.description,
});

export default function EnGlossaryPage() {
  return <GlossaryView lang="en" />;
}

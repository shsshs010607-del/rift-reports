import type { Metadata } from "next";

import { GlossaryView, GLOSSARY_META } from "@/views/glossary-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: GLOSSARY_META.en.title,
  description: GLOSSARY_META.en.description,
  alternates: pageAlternates("/glossary", "en"),
};

export default function EnGlossaryPage() {
  return <GlossaryView lang="en" />;
}

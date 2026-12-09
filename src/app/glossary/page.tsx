import type { Metadata } from "next";

import { GlossaryView, GLOSSARY_META } from "@/views/glossary-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: GLOSSARY_META.ko.title,
  description: GLOSSARY_META.ko.description,
  alternates: pageAlternates("/glossary"),
};

export default function GlossaryPage() {
  return <GlossaryView lang="ko" />;
}

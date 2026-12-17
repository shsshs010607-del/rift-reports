import type { Metadata } from "next";

import { RulesView } from "@/views/rules-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Beginner guide",
  description:
    "Learn Riftbound: the 56-card deck, scoring 8 points and the final point rule, turn phases, resources, combat, and the mistakes beginners make.",
  alternates: pageAlternates("/rules", "en"),
};

export const revalidate = 3600;

export default function EnRulesPage() {
  return <RulesView lang="en" />;
}

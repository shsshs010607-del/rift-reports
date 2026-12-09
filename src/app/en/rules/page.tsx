import type { Metadata } from "next";

import { RulesView } from "@/views/rules-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Beginner guide",
  description:
    "Learn Riftbound — how to win, setup, board zones, turn phases, energy and power, combat, showdowns and scoring.",
  alternates: pageAlternates("/rules"),
};

export const revalidate = 3600;

export default function EnRulesPage() {
  return <RulesView lang="en" />;
}

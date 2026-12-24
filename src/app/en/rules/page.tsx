import type { Metadata } from "next";

import { RulesView } from "@/views/rules-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/rules",
  lang: "en",
  title: "Riftbound beginner guide · rules and first deck",
  description:
    "Learn Riftbound: the 56-card deck, scoring 8 points and the final point rule, turn phases, resources, combat, and the mistakes beginners make.",
});

export const revalidate = 3600;

export default function EnRulesPage() {
  return <RulesView lang="en" />;
}

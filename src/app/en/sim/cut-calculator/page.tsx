import type { Metadata } from "next";

import { CutCalculator } from "@/components/sim/cut-calculator";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/sim/cut-calculator",
  lang: "en",
  title: "Riftbound Swiss cut calculator · top-cut odds",
  description:
    "Swiss tournament cut calculator, enter field size, rounds, cut size, your record and IDs to simulate your cut points, advance chance and OMW% tiebreaker impact.",
});

export default function EnCutCalculatorPage() {
  return <CutCalculator />;
}

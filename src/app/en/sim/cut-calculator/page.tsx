import type { Metadata } from "next";

import { CutCalculator } from "@/components/sim/cut-calculator";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Swiss Cut Calculator",
  description:
    "Swiss tournament cut calculator, enter field size, rounds, cut size, your record and IDs to simulate your cut points, advance chance and OMW% tiebreaker impact.",
  alternates: pageAlternates("/sim/cut-calculator", "en"),
  openGraph: {
    title: "Swiss Cut Calculator · RIBA.GG",
    description: "Riftbound Swiss cut odds, cut points and OMW tiebreaker calculator.",
  },
};

export default function EnCutCalculatorPage() {
  return <CutCalculator />;
}

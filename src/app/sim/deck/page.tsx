import type { Metadata } from "next";

import { DeckSimView } from "@/views/deck-sim-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = { title: "덱 시뮬레이터", alternates: pageAlternates("/sim/deck") };

// 2026-12-08 개편: 페이지에서 searchParams 를 읽지 않는다(정적 셸).
export const revalidate = 3600;

export default function DeckSimulatorPage() {
  return <DeckSimView lang="ko" />;
}

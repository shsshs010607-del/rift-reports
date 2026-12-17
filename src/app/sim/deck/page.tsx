import type { Metadata } from "next";

import { DeckSimView } from "@/views/deck-sim-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "덱 시뮬레이터",
  description:
    "리프트바운드 덱 시뮬레이터. 전설·챔피언과 39장 덱, 룬 12장, 전장 3장을 짜고 첫 손과 멀리건을 시험해 보세요. 만든 덱은 링크로 공유됩니다.",
  alternates: pageAlternates("/sim/deck"),
};

// 2026-12-08 개편: 페이지에서 searchParams 를 읽지 않는다(정적 셸).
export const revalidate = 3600;

export default function DeckSimulatorPage() {
  return <DeckSimView lang="ko" />;
}

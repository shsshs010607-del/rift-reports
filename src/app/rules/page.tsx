import type { Metadata } from "next";

import { RulesView } from "@/views/rules-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "초보자 가이드",
  description: "리프트바운드 초보자 가이드 — 게임 목표, 준비, 게임판 구역, 턴 진행, 자원, 전투, 점수.",
  alternates: pageAlternates("/rules"),
};

export const revalidate = 3600;

export default function RulesPage() {
  return <RulesView lang="ko" />;
}

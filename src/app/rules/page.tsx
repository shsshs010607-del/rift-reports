import type { Metadata } from "next";

import { RulesView } from "@/views/rules-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "초보자 가이드",
  description:
    "리프트바운드 초보자 가이드. 덱 56장 구성, 8점 승리와 마지막 점수 규칙, 턴 순서와 자원, 이동·전투, 자주 하는 실수까지 2탄 기준으로 정리했습니다.",
  alternates: pageAlternates("/rules"),
};

export const revalidate = 3600;

export default function RulesPage() {
  return <RulesView lang="ko" />;
}

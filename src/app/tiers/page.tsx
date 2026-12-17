import type { Metadata } from "next";

import { TiersView } from "@/views/tiers-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "덱 티어리스트",
  description:
    "리프트바운드 2탄 스피릿포지드 덱 티어리스트(S·A·B·C·Z). 전설별 메타 덱리스트와 덱 시뮬레이터로 바로 이어집니다.",
  alternates: pageAlternates("/tiers"),
};
export const revalidate = 1800;

export default function TiersPage() {
  return <TiersView lang="ko" />;
}

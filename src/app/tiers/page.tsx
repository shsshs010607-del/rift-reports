import type { Metadata } from "next";

import { TiersView } from "@/views/tiers-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/tiers",
  title: "리프트바운드 덱 티어리스트 · 2탄 스피릿포지드 메타",
  description:
    "리프트바운드 2탄 스피릿포지드 덱 티어리스트(S·A·B·C·Z). 전설별 메타 덱리스트와 덱 시뮬레이터로 바로 이어집니다.",
});
export const revalidate = 1800;

export default function TiersPage() {
  return <TiersView lang="ko" />;
}


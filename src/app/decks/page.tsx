import type { Metadata } from "next";

import { DecksView } from "@/views/decks-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/decks",
  title: "리프트바운드 덱 · 대회 덱리스트와 유저 덱 레시피",
  description:
    "리프트바운드 한국 스탠다드(OGN·OGS·SFD) 카드풀 대회 덱리스트와 유저가 올린 덱 레시피. 덱 시뮬레이터로 바로 열어볼 수 있습니다.",
});

// 2026-12-08 개편: force-dynamic 제거.
// 서버는 공개 데이터만 ISR 로 만들고, 운영진 판단은 클라이언트가 한다.
export const revalidate = 1800;

export default function DecksPage() {
  return <DecksView lang="ko" />;
}

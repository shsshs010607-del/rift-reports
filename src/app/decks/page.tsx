import type { Metadata } from "next";

import { DecksView } from "@/views/decks-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "메타 덱",
  description: "한국 스탠다드(OGN·OGS·SFD) 카드풀 대회 덱리스트 모음. 덱 시뮬레이터로 바로 열어볼 수 있습니다.",
  alternates: pageAlternates("/decks"),
};

// 2026-12-08 개편: force-dynamic 제거.
// 서버는 공개 데이터만 ISR 로 만들고, 운영진 판단은 클라이언트가 한다.
export const revalidate = 1800;

export default function DecksPage() {
  return <DecksView lang="ko" />;
}

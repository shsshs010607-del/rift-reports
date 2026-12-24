import type { Metadata } from "next";

import { TournamentListView } from "@/views/tournament-list-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/tournaments",
  title: "리프트바운드 다가오는 대회 · 일정과 결과",
  description:
    "리프트바운드 국내 대회 일정과 결과를 모아 둔 목록입니다. 매장 대회, 커뮤니티 대회, 공식 대회를 한국 스탠다드 기준으로 정리합니다.",
});
export const revalidate = 1800; // 대회 등록·수정은 액션이 revalidatePath 로 즉시 반영

export default function TournamentsPage() {
  return <TournamentListView lang="ko" />;
}

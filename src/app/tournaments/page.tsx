import type { Metadata } from "next";

import { TournamentListView } from "@/views/tournament-list-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "다가오는 대회",
  alternates: pageAlternates("/tournaments"),
};
export const revalidate = 1800; // 대회 등록·수정은 액션이 revalidatePath 로 즉시 반영

export default function TournamentsPage() {
  return <TournamentListView lang="ko" />;
}

import { redirect } from "next/navigation";

/** 게시판 운영을 종료했습니다 — 홈으로 보냅니다. (검색엔진·옛 북마크용 리다이렉트) */
export default function CommunityPage() {
  redirect("/");
}

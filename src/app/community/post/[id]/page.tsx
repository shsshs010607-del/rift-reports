import { redirect } from "next/navigation";

/** 게시판 글 보기는 종료했습니다 — 리포트는 /reports 에서 볼 수 있습니다. */
export default function CommunityPostPage() {
  redirect("/reports");
}

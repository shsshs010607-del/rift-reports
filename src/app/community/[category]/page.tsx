import { redirect } from "next/navigation";

/** 게시판 운영을 종료했습니다 — 해당 카테고리는 매장·대회 정보로 보냅니다. */
export default function CommunityCategoryPage() {
  redirect("/");
}

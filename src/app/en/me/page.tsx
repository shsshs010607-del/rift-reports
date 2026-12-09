import { redirect } from "next/navigation";

/** 프로필·컬렉션은 로그인 계정 화면이라 한국어 화면을 그대로 쓴다. */
export default function EnMePage() {
  redirect("/me");
}

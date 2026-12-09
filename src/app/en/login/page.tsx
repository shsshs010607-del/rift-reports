import { redirect } from "next/navigation";

/** 계정 화면은 한국어/영어가 같은 폼을 쓴다 — 영어판은 기존 로그인 화면으로 보낸다. */
export default function EnLoginPage() {
  redirect("/login");
}

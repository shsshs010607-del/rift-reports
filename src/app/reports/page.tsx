import type { Metadata } from "next";

import { ReportsView } from "@/views/reports-view";
import { pageMeta } from "@/lib/seo/meta";

// 목록 제목·설명은 사이트 공통 문구를 쓰지 않고, 이 페이지가 실제로 모으는 것
// (2탄 메타·티어·시세·덱 분석)을 그대로 적는다. 검색에서 "리프트바운드 2탄 메타"
// 같은 질의로 들어올 때 클릭을 받는 쪽이 이 문장이다.
export const metadata: Metadata = pageMeta({
  path: "/reports",
  title: "리프트바운드 리포트 · 2탄 메타·티어·덱 분석",
  description:
    "2탄 스피릿포지드 메타와 티어리스트, 덱·사이드보드, 국내 낱장 시세, 대회 결산을 직접 정리한 리프트바운드 분석 글 모음입니다. 룬 배분과 전장 선택처럼 바로 쓸 수 있는 글을 매일 한 편씩 올립니다.",
});
export const revalidate = 1800; // 발행·수정은 관리자 액션이 revalidatePath 로 즉시 반영

export default function ReportsListPage() {
  return <ReportsView lang="ko" />;
}

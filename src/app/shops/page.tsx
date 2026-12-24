import type { Metadata } from "next";

import { ShopsView } from "@/views/shops-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/shops",
  title: "리프트바운드 매장 찾기 · 전국 카드샵·공인샵",
  description:
    "리프트바운드 카드샵과 공인샵을 지역별로 찾아봅니다. 매장 위치와 대회 일정 확인 방법을 한 페이지에 정리했습니다.",
});
export const revalidate = 3600; // 매장·이벤트는 카페 동기화(3시간)·관리자 액션이 반영

export default function ShopsPage() {
  return <ShopsView lang="ko" />;
}

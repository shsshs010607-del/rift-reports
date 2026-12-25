import type { Metadata } from "next";

import { HomeView, HOME_REVALIDATE } from "@/views/home-view";
import { pageMeta, HOME_META } from "@/lib/seo/meta";

// 홈: 추천 메타·리포트·시세 미리보기·다가오는 대회를 모아 보여준다.
// 대회 일정은 Supabase event_sync_cache(크론 15분 갱신)에서 읽으므로 1분마다 다시 그린다.
export const revalidate = 60;

// canonical 은 원래 layout.tsx 루트에 "/" 로 박혀 있었는데, 하위 페이지가 각자
// canonical 을 안 정하면 그대로 상속돼서 사이트 전체 페이지가 죄다 홈을 표준
// URL로 선언하는 꼴이었다 — Search Console 이 "사용자가 선택한 표준 없는 중복
// 페이지"로 잡아낸 원인. 홈 것만 여기로 옮기고, 나머지 페이지는 각자 지정한다.
export const metadata: Metadata = pageMeta({
  path: "/",
  title: HOME_META.ko.title,
  description: HOME_META.ko.description,
  absoluteTitle: HOME_META.ko.title,
});

/** 홈 = 게임 정보 허브. */
export default function HomePage() {
  return <HomeView lang="ko" />;
}


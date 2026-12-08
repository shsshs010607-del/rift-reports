import { Suspense } from "react";
import type { Metadata } from "next";

import { PageHeading } from "@/components/ui/page-heading";
import { DeckSimulator } from "@/components/deck/deck-simulator";

export const metadata: Metadata = { title: "덱 시뮬레이터", alternates: { canonical: "/deck-simulator" } };

// 2026-12-08 개편: 페이지에서 searchParams 를 읽지 않는다(정적 셸).
// 예전에는 ?d= 덱 코드를 서버에서 풀려고 await searchParams 를 썼고, 그 한 줄 때문에
// 방문마다 동적 렌더(x-vercel-cache: MISS)였다. 이제 덱 복원은 브라우저가 맡는다 —
// 코드를 해석하는 데 필요한 카드 목록은 /api/cards/data(정적·CDN 캐시)에서 한 번 받는다.
export const revalidate = 3600;

/**
 * 덱 시뮬레이터 = 덱 빌더 + 오프닝 핸드 4장 뽑기/멀리건.
 * 덱 공유: ?d=<짧은 코드> (신규) 또는 ?deck=<base64> (구버전) — 클라이언트에서 복원.
 */
export default function DeckSimulatorPage() {
  return (
    <div>
      <PageHeading
        title="덱 시뮬레이터"
        description="카드를 검색해 섹션별로 덱을 짜고, 오프닝 핸드 4장을 뽑아 멀리건까지 시험해 보세요. 덱은 URL로 공유됩니다."
      />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-subcanvas/40" aria-hidden />}>
        <DeckSimulator />
      </Suspense>
    </div>
  );
}

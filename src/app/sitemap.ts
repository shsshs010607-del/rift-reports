import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";
import { createPublicClient } from "@/lib/supabase/public";
import { hasSupabaseEnv } from "@/lib/supabase/env";

// 공개 데이터라 1시간 캐시 — 로봇이 올 때마다 DB 를 훑지 않게
export const revalidate = 3600;

const STATIC_PATHS = [
  "",
  "/tiers",
  "/cards",
  "/deck-simulator",
  "/rules",
  "/glossary",
  "/trading",
  "/shops",
  "/tournaments",
  "/reports",
  "/origins-sim.html",
  "/spiritforged-sim.html",
  "/privacy",
  "/terms",
];

/** 개별 대회/리포트 URL — 이게 빠져 있으면 검색로봇이 목록 페이지 너머로는 못 들어간다. */
async function dynamicEntries(base: string): Promise<MetadataRoute.Sitemap> {
  if (!hasSupabaseEnv) return [];
  try {
    const supabase = createPublicClient();
    const [{ data: tournaments }, { data: reports }] = await Promise.all([
      supabase.from("tournaments").select("slug, starts_at"),
      supabase.from("reports").select("slug, updated_at").eq("status", "published"),
    ]);

    // 다가오는·진행 중 대회만 싣는다. 끝난 대회 상세는 본문이 짧은 자동 수집 페이지라
    // (AdSense "가치가 별로 없는 콘텐츠" 심사 리스크) 사이트맵에서 뺀다. 페이지 자체는 그대로 열린다.
    const now = Date.now();
    return [
      ...(tournaments ?? [])
        .filter((t) => new Date(t.starts_at).getTime() >= now - 12 * 3600 * 1000)
        .map((t) => ({
          url: `${base}/tournaments/${t.slug}`,
          lastModified: new Date(t.starts_at),
          changeFrequency: "daily" as const,
        })),
      ...(reports ?? []).map((r) => ({
        url: `${base}/reports/${r.slug}`,
        lastModified: new Date(r.updated_at),
        changeFrequency: "monthly" as const,
      })),
    ];
  } catch (e) {
    console.error("[sitemap]", e);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE.url.replace(/\/$/, "");

  // 고정 경로에는 lastModified 를 넣지 않는다. 매 생성 시각(= 매시간)을 "변경됨"으로 알리면
  // 검색로봇이 모든 URL 을 계속 다시 받아가서, 방문마다 ISR 재생성(=Write)을 유발한다.
  // 개별 대회·리포트는 실제 updated_at 을 그대로 쓴다.
  return [
    ...STATIC_PATHS.map((p) => ({
      url: `${base}${p}`,
      changeFrequency: (p === "" || p === "/trading" ? "daily" : "weekly") as "daily" | "weekly",
    })),
    ...(await dynamicEntries(base)),
  ];
}

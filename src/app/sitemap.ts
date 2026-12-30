import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";
import { OFFICIAL_SET_INFO } from "@/lib/riot/sets";
import { createPublicClient } from "@/lib/supabase/public";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { isTournamentIndexable } from "@/lib/seo/tournaments";

// 공개 데이터라 1시간 캐시 — 로봇이 올 때마다 DB 를 훑지 않게
export const revalidate = 3600;

const STATIC_PATHS = [
  "",
  "/about",
  "/contact",
  "/tiers",
  "/cards",
  "/cards/official",
  "/cards/proxy",
  "/decks",
  "/sim/deck",
  "/sim/cut-calculator",
  "/rules",
  "/glossary",
  "/trading",
  "/shops",
  "/events",
  "/tournaments",
  "/reports",
  "/sim/origins",
  "/sim/spiritforged",
  "/sim/promo",
  "/privacy",
  "/terms",
];

/** 한국어 URL + 영어(/en) URL 을 hreflang 으로 묶어 한 쌍씩 낸다. */
function pair(base: string, path: string, extra: Partial<MetadataRoute.Sitemap[number]> = {}) {
  const ko = `${base}${path}`;
  const en = `${base}/en${path}`;
  const languages = { ko, en };
  return [
    { url: ko, alternates: { languages }, ...extra },
    { url: en, alternates: { languages }, ...extra },
  ] as MetadataRoute.Sitemap;
}

/** 개별 대회/리포트 URL — 이게 빠져 있으면 검색로봇이 목록 페이지 너머로는 못 들어간다. */
async function dynamicEntries(base: string): Promise<MetadataRoute.Sitemap> {
  if (!hasSupabaseEnv) return [];
  try {
    const supabase = createPublicClient();
    const [{ data: tournaments }, { data: reports }] = await Promise.all([
      supabase.from("tournaments").select("slug, starts_at, description"),
      supabase.from("reports").select("slug, updated_at").eq("status", "published"),
    ]);

    // 본문이 긴 대회만 싣는다. 자동 수집된 매장 일정은 본문이 한두 줄이라 색인 품질을 떨어뜨리고
    // (AdSense "가치가 별로 없는 콘텐츠" 심사 리스크), 해당 페이지는 metadata 에서 noindex 로 처리한다.
    //   · 기준을 넘는 결산 글(코리아 메이저 최종 순위·토너먼트 대진 등)은 끝난 대회여도 포함된다.
    return [
      ...(tournaments ?? [])
        .filter((t) => isTournamentIndexable(t))
        .flatMap((t) =>
          pair(base, `/tournaments/${t.slug}`, {
            lastModified: new Date(t.starts_at),
            changeFrequency: "daily" as const,
          }),
        ),
      ...(reports ?? []).flatMap((r) =>
        pair(base, `/reports/${r.slug}`, {
          lastModified: new Date(r.updated_at),
          changeFrequency: "monthly" as const,
        }),
      ),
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
    ...STATIC_PATHS.flatMap((p) =>
      pair(base, p, {
        changeFrequency: (p === "" || p === "/trading" ? "daily" : "weekly") as "daily" | "weekly",
      }),
    ),
    // 거래(/market)는 한국어 전용(영문판 없음)이라 /en 쌍 없이 하나만 싣는다.
    { url: `${base}/market`, changeFrequency: "daily" as const },
    ...(await dynamicEntries(base)),
    // 공식 카드 원문 세트 페이지 — 공식 API 세트 목록(static 정보)으로 주소를 만든다.
    ...OFFICIAL_SET_INFO.flatMap((s) =>
      pair(base, `/cards/official/${s.code.toLowerCase()}`, { changeFrequency: "weekly" as const }),
    ),
  ];
}

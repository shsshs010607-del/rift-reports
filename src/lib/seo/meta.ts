import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import { OG_LOCALE, pageAlternates, type Lang } from "@/lib/i18n";

/** 검색 결과·공유 미리보기 끝에 붙는 브랜드명 */
const BRAND: Record<Lang, string> = { ko: SITE.name, en: SITE.nameEn };

/** 모든 페이지 제목에 들어가야 하는 핵심 검색어 */
const KEYWORD: Record<Lang, string> = { ko: "리프트바운드", en: "Riftbound" };

/** 공유 미리보기 기본 이미지. src/app/opengraph-image.png 가 그대로 서빙된다. */
const DEFAULT_OG_IMAGE = `${SITE.url.replace(/\/$/, "")}/opengraph-image.png`;

/** 홈(그리고 메타데이터를 따로 정하지 않은 페이지)의 기본 제목·설명. 루트·영문 레이아웃과 홈 페이지가 함께 쓴다. */
export const HOME_META: Record<Lang, { title: string; description: string }> = {
  ko: {
    title: `${SITE.name} (${SITE.nameEn}) | 리프트바운드 카드·덱·티어리스트·대회 일정`,
    description: SITE.description,
  },
  en: {
    title: "RIBA.GG | Riftbound card DB, meta decks & tournament tools",
    description:
      "English home of RIBA.GG, Riftbound (League of Legends TCG) card database, meta decks, tier list, deck builder, prices, store events and a Swiss cut calculator.",
  },
};

/**
 * 제목에 핵심 검색어(리프트바운드/Riftbound)가 없으면 뒤에 붙인다.
 * 리포트·대회처럼 원문 제목을 그대로 쓰는 상세 페이지에서 제목을 해치지 않고 검색어만 보탤 때 쓴다.
 */
export function withKeyword(title: string, lang: Lang = "ko"): string {
  const kw = KEYWORD[lang];
  return title.toLowerCase().includes(kw.toLowerCase()) ? title : `${title} · ${kw}`;
}

type PageMetaInput = {
  /** 접두사 없는 경로("/events", "/reports/foo"). canonical·hreflang·og:url 을 이 경로 하나로 맞춘다. */
  path: string;
  lang?: Lang;
  /** 페이지 제목. 브랜드 접미사(`| 리바지지`)는 레이아웃 템플릿이 붙인다. */
  title: string;
  description: string;
  /** 템플릿 없이 제목을 통째로 지정할 때(홈). */
  absoluteTitle?: string;
  /** 제목에 검색어를 자동으로 붙이지 않는다(개인정보처리방침·이용약관 등 브랜드만 쓰는 페이지). */
  brandOnly?: boolean;
  type?: "website" | "article";
  images?: string[];
  robots?: Metadata["robots"];
};

/**
 * 공개 페이지 공통 메타데이터.
 *
 * 루트 레이아웃의 openGraph.title/url 은 하위 페이지가 openGraph 를 직접 정의하지 않으면 그대로
 * 상속돼서, 모든 하위 페이지가 `og:title = "리바지지 · RIBA.GG"`, `og:url = https://riba.gg` 인
 * 미리보기를 내보내고 있었다. 여기서 페이지별 title·description·url·locale·twitter 를 한 번에 채운다.
 */
export function pageMeta({
  path,
  lang = "ko",
  title,
  description,
  absoluteTitle,
  brandOnly = false,
  type = "website",
  images,
  robots,
}: PageMetaInput): Metadata {
  const brand = BRAND[lang];
  const alternates = pageAlternates(path, lang);
  const canonical = typeof alternates?.canonical === "string" ? alternates.canonical : path;
  const core = brandOnly ? title : withKeyword(title, lang);
  const fullTitle = absoluteTitle ?? `${core} | ${brand}`;
  // openGraph 를 페이지가 직접 정의하면 레이아웃의 openGraph 가 통째로 교체돼 파일 기반 og:image
  // 까지 사라진다. 그래서 기본 이미지를 여기서 항상 넣는다(리포트 표지가 있으면 그것을 쓴다).
  const ogImages = images?.length ? images : [DEFAULT_OG_IMAGE];

  return {
    ...(absoluteTitle ? { title: { absolute: absoluteTitle } } : { title: core }),
    description,
    alternates,
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      siteName: brand,
      locale: OG_LOCALE[lang],
      type,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ogImages,
    },
    ...(robots ? { robots } : {}),
  };
}

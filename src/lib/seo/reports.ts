import { SITE } from "@/lib/constants";
import type { Lang } from "@/lib/i18n";
import { pick } from "@/lib/i18n";
import { reportExcerpt, reportTitle } from "@/lib/i18n/reports";
import type { ReportWithAuthor } from "@/lib/queries";

/**
 * 리포트 상세 구조화 데이터 (BlogPosting + BreadcrumbList).
 *
 * 검색 결과에 제목·날짜·작성자가 카드처럼 붙게 하려는 목적이다. 사이트 전체
 * WebSite 엔터티는 루트 layout 에 이미 있으니, 글 단위 엔터티만 여기서 만든다.
 * - headline 은 화면 제목과 같게 둔다(구글 가이드: 페이지 제목과 일치).
 * - dateModified 는 글이 수정되면 갱신된다(본문 수정이 잦은 사이트라 datePublished 보다 중요).
 * - image 는 표지가 없으면 사이트 OG 이미지로 대체한다(필수 필드).
 */
export function reportStructuredData(
  report: Pick<
    ReportWithAuthor,
    "slug" | "title" | "excerpt" | "tag" | "cover_image_url" | "published_at" | "updated_at" | "author"
  >,
  lang: Lang,
) {
  const base = SITE.url.replace(/\/$/, "");
  const prefix = lang === "en" ? "/en" : "";
  const url = `${base}${prefix}/reports/${report.slug}`;
  const title = reportTitle(report, lang);
  const published = report.published_at ?? report.updated_at;
  const modified = report.updated_at ?? published;
  const image = report.cover_image_url ?? `${base}/opengraph-image.png`;

  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: title,
    description: reportExcerpt(report, lang) ?? undefined,
    // 본문은 한국어 한 벌뿐이다(/en 은 제목·요약만 영문).
    inLanguage: "ko-KR",
    datePublished: published ?? undefined,
    dateModified: modified ?? undefined,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: [image],
    articleSection: report.tag ?? undefined,
    author: { "@type": "Person", name: report.author?.username ?? SITE.nameEn },
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      alternateName: SITE.nameEn,
      url: base,
      logo: { "@type": "ImageObject", url: `${base}/icon.png` },
    },
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: pick(lang, "홈", "Home"), item: `${base}${prefix || "/"}` },
      { "@type": "ListItem", position: 2, name: pick(lang, "리포트", "Reports"), item: `${base}${prefix}/reports` },
      { "@type": "ListItem", position: 3, name: title, item: url },
    ],
  };

  return [article, breadcrumb];
}

/** <script type="application/ld+json"> 에 넣을 문자열 — 본문의 "<" 로 태그가 깨지지 않게 막는다. */
export function jsonLdText(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

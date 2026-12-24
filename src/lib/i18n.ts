import type { Metadata } from "next";

/**
 * 사이트 로케일 — 한국어(기본, 경로 접두사 없음) / 영어(`/en` 접두사).
 *
 * - 화면 문구: 서버 컴포넌트는 `lang` prop, 클라이언트 컴포넌트는 `useLang()`
 *   (경로로 판별하므로 Provider 없이도 동작한다).
 * - 링크: 내부 경로는 `localePath(lang, href)` 로 감싸 `/en` 접두사를 붙인다.
 * - 정적 시뮬레이터(public/sim/*.html)는 `/en/sim/*` 리라이트로 열리고,
 *   페이지 안 스크립트가 `location.pathname` 이 `/en/` 으로 시작하는지 보고 영어 UI 로 바꾼다.
 */
export type Lang = "ko" | "en";

/** 언어별 문구 선택. */
export function pick(lang: Lang, ko: string, en: string): string {
  return lang === "en" ? en : ko;
}

/** 경로가 영어판(`/en`, `/en/...`)인지. */
export function isEnPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return pathname === "/en" || pathname.startsWith("/en/");
}

/** 현재 경로를 언어와 접두사 없는 경로로 나눈다. */
export function splitLocale(pathname: string): { lang: Lang; path: string } {
  if (!isEnPath(pathname)) return { lang: "ko", path: pathname };
  const rest = pathname.slice(3);
  return { lang: "en", path: rest === "" ? "/" : rest };
}

const PASSTHROUGH = /^(https?:|mailto:|tel:|#|\/\/)/i;

/**
 * 내부 경로에 로케일 접두사를 붙인다. 외부 주소·앵커·정적 파일(.html 등)은 그대로 둔다.
 * 이미 접두사가 붙은 경로를 다시 감싸도 중복되지 않는다.
 */
export function localePath(lang: Lang, href: string): string {
  if (!href || PASSTHROUGH.test(href)) return href;
  // 파일 경로(예: /riot.txt, /sitemap.xml)는 언어판이 없다.
  if (/\.(?:html|txt|xml|json|png|jpg|jpeg|svg|webp|ico|pdf)$/i.test(href.split("?")[0])) return href;

  const [pathPart, ...rest] = href.split(/(?=[?#])/);
  const suffix = rest.join("");
  const bare = isEnPath(pathPart) ? pathPart.slice(3) || "/" : pathPart;
  if (lang === "en") return `/en${bare === "/" ? "" : bare}${suffix}` || "/en";
  return `${bare}${suffix}`;
}

/**
 * 페이지 메타데이터의 canonical + 언어 대체 링크(hreflang).
 * `path` 는 접두사 없는 경로("/cards", "/reports/foo").
 *
 * `lang` 은 그 페이지 자신의 언어다. `/en` 페이지는 자기 영문 주소를 canonical 로
 * 가리켜야 한다. 예전에는 언어를 받지 않아 `/en/cards` 의 canonical 이 `/cards`(한국어)로
 * 나갔고, Search Console 이 영문판 전체를 "적절한 표준 태그가 포함된 대체 페이지"로 묶었다.
 * 언어 대체 링크(hreflang)는 두 언어 모두 그대로 둔다.
 */
export function pageAlternates(path: string, lang: Lang = "ko"): Metadata["alternates"] {
  const clean = path === "/" ? "" : path;
  const ko = clean || "/";
  const en = `/en${clean}`;
  return {
    canonical: lang === "en" ? en : ko,
    languages: {
      ko,
      en,
      "x-default": ko,
    },
  };
}

/** hreflang 과 og:locale 에 쓰는 값. */
export const OG_LOCALE: Record<Lang, string> = { ko: "ko_KR", en: "en_US" };

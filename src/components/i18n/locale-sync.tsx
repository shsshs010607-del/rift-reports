"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { isEnPath } from "@/lib/i18n";

/**
 * `<html lang>` 을 현재 경로에 맞춘다.
 * 라우트마다 루트 레이아웃(<html>)을 나누지 않고도 /en 이 영어 문서로 보이게 하려는 장치.
 * 영어판 첫 진입은 `app/en/layout.tsx` 의 인라인 스크립트가 페인트 전에 먼저 바꾼다.
 */
export function LocaleSync() {
  const pathname = usePathname();
  useEffect(() => {
    document.documentElement.lang = isEnPath(pathname) ? "en" : "ko";
  }, [pathname]);
  return null;
}

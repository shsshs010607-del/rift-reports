"use client";

import { usePathname } from "next/navigation";

import { isEnPath, type Lang } from "@/lib/i18n";

/**
 * 클라이언트 컴포넌트에서 현재 언어를 읽는다.
 * 언어 전환은 `/en/*` 경로 자체가 담당하므로, 경로만 보면 되고 Provider 는 필요 없다.
 */
export function useLang(): Lang {
  const pathname = usePathname();
  return isEnPath(pathname) ? "en" : "ko";
}

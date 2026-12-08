"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";

/**
 * 현재 로그인한 사용자가 운영진(editor·admin)인지 — 브라우저에서 판단한다.
 *
 * 서버에서 이걸 확인하려면 cookies() 를 읽어야 해서, 그 페이지 전체가 매 요청
 * 동적 렌더로 떨어진다(/decks 가 TTFB 1.36s · 캐시 MISS 였던 원인).
 * 공개 페이지는 ISR 로 두고, 권한에 따라 달라지는 버튼만 여기서 켠다.
 * profiles 는 "프로필 공개 읽기" 정책이라 role 조회에 세션 외 권한이 필요 없다.
 */
export function useIsStaff(): boolean {
  const [staff, setStaff] = useState(false);

  useEffect(() => {
    if (!hasSupabaseEnv) return;
    let alive = true;
    (async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user || !alive) return;
        const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
        if (alive) setStaff(data?.role === "editor" || data?.role === "admin");
      } catch {
        /* 비로그인·네트워크 오류 → 일반 방문자로 취급 */
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return staff;
}

import "server-only";

/**
 * USD → KRW 기준 환율.
 * open.er-api.com (무키·무료) 에서 12시간마다 갱신, 실패 시 아래 상수로 폴백.
 * 시세 자체가 근사값이라 정수 원 단위로 반올림해 쓴다.
 */
const FALLBACK_USD_KRW = 1385;
const FALLBACK_AS_OF = "2026-09-07";

export interface FxRate {
  /** 1 USD 당 원 */
  usdKrw: number;
  /** 환율 기준일 (YYYY-MM-DD) */
  asOf: string;
  /** 라이브 조회 성공 여부 (false = 폴백 상수) */
  live: boolean;
}

export async function getUsdKrw(revalidateSeconds = 900): Promise<FxRate> {
  try {
    // 호출 자체 캐시는 두지 않는다 — 이 함수를 쓰는 페이지의 revalidate(예: /trading = 15분)가
    // 이미 호출 빈도를 정하므로, 여기서 또 12h 캐시를 겹치면 어느 한쪽이 stale 로 굳어버릴 수 있다.
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      // 페이지보다 짧은 주기로 캐시하면 그 페이지의 revalidate 가 이 값으로 끌려 내려간다.
      // 기본 15분(대부분의 시세 페이지), 더 길게 둘 페이지는 인자로 넘긴다(예: /cards 1시간).
      next: { revalidate: revalidateSeconds },
    });
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as {
      rates?: Record<string, number>;
      time_last_update_utc?: string;
    };
    const rate = j.rates?.KRW;
    if (typeof rate === "number" && rate > 500 && rate < 3000) {
      const asOf = j.time_last_update_utc
        ? new Date(j.time_last_update_utc).toISOString().slice(0, 10)
        : FALLBACK_AS_OF;
      return { usdKrw: Math.round(rate), asOf, live: true };
    }
    throw new Error("환율 값 이상");
  } catch {
    return { usdKrw: FALLBACK_USD_KRW, asOf: FALLBACK_AS_OF, live: false };
  }
}

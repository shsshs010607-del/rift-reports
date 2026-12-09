import { permanentRedirect } from "next/navigation";

/**
 * 예전 덱 시뮬레이터 주소 → /sim/deck (308).
 *
 * 공유 링크가 `/sim/deck?d=<짧은 코드>` 형태로 이미 퍼져 있어서
 * 쿼리를 그대로 붙여 넘긴다 (permanentRedirect 는 쿼리를 자동으로 넘기지 않는다).
 */
export default async function LegacyDeckSimulatorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (Array.isArray(value)) value.forEach((v) => query.append(key, v));
    else if (value != null) query.append(key, value);
  }
  const qs = query.toString();
  permanentRedirect(`/sim/deck${qs ? `?${qs}` : ""}`);
}

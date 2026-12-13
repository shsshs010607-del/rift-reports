import { permanentRedirect } from "next/navigation";

/**
 * 영문판 예전 덱 시뮬레이터 주소 → /en/sim/deck (308).
 *
 * 한국어 `/deck-simulator` 는 page.tsx 가 /sim/deck 으로 넘기는데, 영문판에는 대응
 * 페이지가 없어서 `/en` 로 언어를 바꾸면 404 가 났다. 같은 규칙을 영문 경로에도 둔다.
 * 공유 링크의 `?d=<짧은 코드>` 쿼리도 그대로 넘긴다.
 */
export default async function EnLegacyDeckSimulatorPage({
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
  permanentRedirect(`/en/sim/deck${qs ? `?${qs}` : ""}`);
}

import type { Metadata } from "next";
import { printPriceMetadata } from "@/lib/seo/print-meta";

/**
 * 영문 시세 카드 상세 — 한국어 페이지를 그대로 재사용한다.
 *
 * 홈·시세표의 카드 행은 언어와 무관하게 `/trading/cards/<printId>` 로 가는데,
 * 영문판(/en)에서는 대응 라우트가 없어 404 가 났다. 카드 가격·판본 데이터는
 * 언어와 상관없는 숫자라 같은 화면을 /en 경로에서도 연다.
 * 메타데이터는 canonical·hreflang 이 /en 경로를 가리키도록 따로 만든다.
 */
export const revalidate = 21600; // 한국어 페이지와 같은 주기 (시세 원본 2일 동기화)

export async function generateMetadata(props: {
  params: Promise<{ printId: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  return printPriceMetadata(params.printId, "en");
}

export { default } from "@/app/trading/cards/[printId]/page";

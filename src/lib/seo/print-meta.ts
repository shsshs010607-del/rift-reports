import type { Metadata } from "next";
import type { Lang } from "@/lib/i18n";
import { getPrintWithPrice } from "@/lib/prices";
import { pageMeta } from "@/lib/seo/meta";

/**
 * 판본별 시세 카드(`/trading/cards/[printId]`) 메타데이터.
 *
 * 한국어판과 `/en` 경로가 같은 화면을 쓰므로, 언어별 title·canonical·hreflang·og:url 을 여기서 맞춘다.
 * 시세 숫자 몇 줄뿐인 자동생성 화면이라 색인에서는 빼고 링크만 따라가게 둔다
 * (AdSense "가치가 별로 없는 콘텐츠" 대응).
 */
export async function printPriceMetadata(printId: string, lang: Lang): Promise<Metadata> {
  const res = await getPrintWithPrice(printId);
  if (!res) return {};
  const name =
    (lang === "en" ? res.print.name || res.print.ko_name : res.print.ko_name || res.print.name) || printId;
  const description =
    lang === "en"
      ? `Recent Korean market price and 7-day moves for ${res.print.name} in Riftbound.`
      : `${name}, 리프트바운드 카드의 최근 국내 시세와 변동을 확인합니다.`;
  return pageMeta({
    path: `/trading/cards/${printId}`,
    lang,
    title: name,
    description,
    robots: { index: false, follow: true },
  });
}

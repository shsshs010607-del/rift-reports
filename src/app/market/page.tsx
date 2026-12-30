import type { Metadata } from "next";

import { MarketView, type MarketInitialQuery } from "@/components/market/market-view";
import { InfoGuide } from "@/components/seo/info-guide";
import { MARKET_GUIDE } from "@/content/market-guide";
import { pageMeta } from "@/lib/seo/meta";

const baseMeta = pageMeta({
  path: "/market",
  title: "리프트바운드 카드 거래 · 개인 간 직거래 게시판",
  description:
    "리프트바운드 카드를 사고파는 개인 간 거래 게시판. 팝니다·삽니다 매물을 카드 이름·코드·언어·포일·상태로 찾고 오픈카톡으로 바로 연락하세요. riba.gg는 결제와 배송을 중개하지 않습니다.",
});

// 영문판이 없는 한국어 전용 페이지 — hreflang 에 없는 /en/market 을 넣지 않는다.
export const metadata: Metadata = { ...baseMeta, alternates: { canonical: "/market" } };

// 매물 목록이 자주 바뀌므로 요청마다 새로 그린다.
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function paramOf(sp: Record<string, string | string[] | undefined>, key: string): string {
  const v = sp[key];
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
}

export default async function MarketPage(props: { searchParams: SearchParams }) {
  const sp = await props.searchParams;

  const type: MarketInitialQuery["type"] = paramOf(sp, "type") === "buy" ? "buy" : "sell";

  const statusRaw = paramOf(sp, "status");
  const status: MarketInitialQuery["status"] =
    statusRaw === "reserved" || statusRaw === "sold" || statusRaw === "all" ? statusRaw : "active";

  const langRaw = paramOf(sp, "language");
  const language: MarketInitialQuery["language"] =
    langRaw === "ko" || langRaw === "en" || langRaw === "other" ? langRaw : "";

  const foilRaw = paramOf(sp, "foil");
  const foil: MarketInitialQuery["foil"] = foilRaw === "true" ? "true" : foilRaw === "false" ? "false" : "";

  const sortRaw = paramOf(sp, "sort");
  const sort: MarketInitialQuery["sort"] =
    sortRaw === "price_asc" || sortRaw === "price_desc" ? sortRaw : "latest";

  const initial: MarketInitialQuery = {
    type,
    status,
    q: paramOf(sp, "q").slice(0, 40),
    language,
    foil,
    sort,
    openNew: paramOf(sp, "new") === "1",
  };

  return (
    <div>
      <MarketView initial={initial} />
      <InfoGuide doc={MARKET_GUIDE} id="market-guide" />
    </div>
  );
}

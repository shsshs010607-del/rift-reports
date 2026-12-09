import { PriceMovers } from "@/components/trading/price-movers";
import { PriceBoard } from "@/components/trading/price-board";
import { FxNote } from "@/components/trading/fx-note";
import { getTopGainers, getTopLosers, getPriceBoard, toPriceBoardRows } from "@/lib/prices";
import { getUsdKrw } from "@/lib/fx";
import { pick, type Lang } from "@/lib/i18n";

export async function TradingView({ lang }: { lang: Lang }) {
  const [fx, gainers, losers, board] = await Promise.all([
    getUsdKrw(21600),
    getTopGainers(5),
    getTopLosers(5),
    getPriceBoard(),
  ]);

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-headline-md text-ink">{pick(lang, "트레이딩", "Trading")}</h1>
            <p className="mt-0.5 text-body-md text-ink-soft">
              {pick(lang, "카드 시세 · 가격 추이 · 급등급락", "Card prices · price trends · movers")}
            </p>
          </div>
        </div>
      </header>

      {/* 시세: 좌 카드 시세 / 우 급등·급락 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="min-w-0">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
            <h2 className="text-title-md font-bold text-ink">{pick(lang, "카드 시세", "Card prices")}</h2>
            <FxNote fx={fx} />
          </div>
          <PriceBoard rows={toPriceBoardRows(board)} fx={fx} />
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <PriceMovers gainers={gainers} losers={losers} fx={fx} layout="stacked" lang={lang} />
        </aside>
      </div>
    </div>
  );
}

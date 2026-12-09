import Link from "next/link";
import Image from "next/image";

import { getTopGainers, getTopLosers } from "@/lib/prices";
import { getUsdKrw } from "@/lib/fx";
import type { PriceRow } from "@/lib/prices";
import { deltaUsd, fmtKrw, fmtKrwSigned, fmtPct } from "@/lib/money";
import { cn } from "@/lib/utils";
import { pick, type Lang } from "@/lib/i18n";
import { Panel, PanelHeader } from "@/components/ui/panel";

/** 홈 우측 — 시세 변동 요약. */
export async function HomePriceMini({ lang }: { lang: Lang }) {
  const [gainers, losers, fx] = await Promise.all([getTopGainers(3), getTopLosers(3), getUsdKrw(3600)]);
  const en = lang === "en";

  return (
    <Panel labelledBy="home-price-title">
      <PanelHeader
        title={pick(lang, "시세 변동 (7일)", "Price moves (7d)")}
        href={en ? "/en/trading" : "/trading"}
        linkLabel={pick(lang, "시세표", "Prices")}
      />

      {gainers.length === 0 && losers.length === 0 ? (
        <p className="px-3.5 py-6 text-center text-[12px] text-on-surface-variant">
          {pick(lang, "시세 데이터 준비 중입니다.", "Price data is being prepared.")}
        </p>
      ) : (
        <div className="px-3 py-2.5">
          <Group rows={gainers} up label={pick(lang, "급등", "Gainers")} fxKrw={fx.usdKrw} lang={lang} />
          <Group rows={losers} up={false} label={pick(lang, "급락", "Losers")} fxKrw={fx.usdKrw} lang={lang} />
          <p className="mt-1 border-t border-outline-variant/70 pt-1.5 text-[11px] text-outline">
            1 USD ≈ ₩{fx.usdKrw.toLocaleString("ko-KR")}
          </p>
        </div>
      )}
    </Panel>
  );
}

function Group({
  rows,
  up,
  label,
  fxKrw,
  lang,
}: {
  rows: PriceRow[];
  up: boolean;
  label: string;
  fxKrw: number;
  lang: Lang;
}) {
  if (rows.length === 0) return null;
  return (
    <div className="mb-1.5 last:mb-0">
      <p className={cn("mb-0.5 text-[11px] font-bold", up ? "text-emerald" : "text-coral")}>{label}</p>
      <ul>
        {rows.map((r) => {
          const d =
            r.market_price != null && r.change_7d != null ? deltaUsd(r.market_price, r.change_7d) : null;
          const name =
            lang === "en" ? r.print?.name_en || r.print?.name : r.print?.ko_name || r.print?.name;
          return (
            <li key={r.id}>
              <Link
                href={`${lang === "en" ? "/en" : ""}/trading/cards/${r.print_id}`}
                className="flex items-center gap-2 rounded-[3px] py-1 hover:bg-surface-container-low"
              >
                <span className="relative h-6 w-[18px] shrink-0 overflow-hidden rounded-[2px] bg-surface-container">
                  {r.print?.image_url && (
                    <Image src={r.print.image_url} alt="" fill sizes="18px" className="object-cover" />
                  )}
                </span>
                <span className="min-w-0 flex-1 truncate text-[12px] text-on-surface">{name || "-"}</span>
                <span className="shrink-0 text-right">
                  <span className="block text-[12px] font-semibold tabular-nums text-on-surface">
                    {fmtKrw(r.market_price, fxKrw)}
                  </span>
                  <span
                    className={cn(
                      "block text-[10px] font-semibold tabular-nums",
                      (d ?? 0) >= 0 ? "text-emerald" : "text-coral",
                    )}
                  >
                    {fmtKrwSigned(d, fxKrw)}
                    {r.change_7d != null && <span className="opacity-80"> ({fmtPct(r.change_7d)})</span>}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Database, ExternalLink } from "lucide-react";

import { PageHeading } from "@/components/ui/page-heading";
import { getRiotContent } from "@/lib/riot/content";
import { officialSetInfo, officialSetOrder } from "@/lib/riot/sets";
import { fmtKstShort } from "@/lib/datetime";
import { localePath, pick, type Lang } from "@/lib/i18n";
import type { RiotContentResult } from "@/lib/riot/normalize";

/**
 * 공식 카드 원문 — 세트 목록.
 *
 * 데이터는 라이엇 공식 콘텐츠 API(`riftbound-content-v1`, locale=en)에서 온다.
 * 사이트의 한국어 카드 DB(/cards)는 playriftbound ko-kr 갤러리를 그대로 쓰고, 이 화면은
 * **공식 원문(영문)·미발매 세트 확인용**으로 따로 둔다. 두 데이터를 섞지 않는다.
 */
export function OfficialCardsView({
  lang,
  result,
}: {
  lang: Lang;
  result: RiotContentResult;
}) {
  const { content, source } = result;
  const sets = [...content.sets].sort(
    (a, b) => officialSetOrder(a.code) - officialSetOrder(b.code) || a.code.localeCompare(b.code),
  );
  const totalCards = sets.reduce((n, s) => n + s.cardCount, 0);
  const baseCards = sets.reduce((n, s) => n + s.baseCount, 0);
  const en = lang === "en";
  const L = (href: string) => localePath(lang, href);

  return (
    <div className="mx-auto max-w-[1080px]">
      <PageHeading
        title={pick(lang, "공식 카드 원문", "Official card index")}
        description={pick(
          lang,
          "라이엇 공식 콘텐츠 API에서 받은 카드 원문. 국내 미발매 세트까지 영문 원문으로 확인합니다.",
          "Card text straight from Riot's official content API, including sets that have not launched in Korea yet.",
        )}
        actions={
          <Link
            href={L("/cards")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-sm font-medium text-on-surface transition hover:border-primary hover:text-primary-strong"
          >
            <Database className="h-4 w-4" />
            {pick(lang, "한국어 카드 DB", "Korean card DB")}
          </Link>
        }
      />

      <StatusBar lang={lang} result={result} totalCards={totalCards} baseCards={baseCards} />

      <Notice lang={lang} />

      <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {sets.map((set) => {
          const info = officialSetInfo(set.code, set.name, set.longName);
          const krOut = info.krRelease == null;
          return (
            <li key={set.code}>
              <Link
                href={L(`/cards/official/${set.code.toLowerCase()}`)}
                className="group flex h-full flex-col rounded-xl border border-outline-variant bg-surface-container-lowest p-4 transition hover:border-primary hover:bg-primary-wash/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-body-sm font-semibold text-on-surface-variant">
                      {set.code}
                      <span className="ml-2 font-normal text-on-surface-variant/70">{set.longName}</span>
                    </p>
                    <h2 className="mt-0.5 truncate font-display text-title-lg font-bold text-on-surface">
                      {en ? info.labelEn : info.label}
                    </h2>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2 py-1 text-caption font-semibold ${
                      krOut
                        ? "bg-amber-50 text-amber-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {krOut ? pick(lang, "국내 미발매", "Not yet in KR") : pick(lang, "국내 발매", "In KR")}
                  </span>
                </div>

                <dl className="mt-3 grid grid-cols-3 gap-2 text-body-sm">
                  <div>
                    <dt className="text-caption text-on-surface-variant">{pick(lang, "카드", "Cards")}</dt>
                    <dd className="font-semibold text-on-surface">{set.cardCount}</dd>
                  </div>
                  <div>
                    <dt className="text-caption text-on-surface-variant">{pick(lang, "기본판", "Base")}</dt>
                    <dd className="font-semibold text-on-surface">{set.baseCount}</dd>
                  </div>
                  <div>
                    <dt className="text-caption text-on-surface-variant">{pick(lang, "변형판", "Variants")}</dt>
                    <dd className="font-semibold text-on-surface">{set.cardCount - set.baseCount}</dd>
                  </div>
                </dl>

                <p className="mt-auto pt-3 text-caption text-on-surface-variant">
                  {pick(lang, "영문판", "EN")} {info.enRelease || "—"}
                  {info.krRelease ? ` · ${pick(lang, "국내판", "KR")} ${info.krRelease}` : ""}
                  <ArrowUpRight className="ml-1 inline h-3.5 w-3.5 transition group-hover:text-primary-strong" />
                </p>
              </Link>
            </li>
          );
        })}
      </ul>

      <Footer lang={lang} result={result} />
    </div>
  );
}

/** 버전·갱신시각·데이터 출처 배지. */
export function StatusBar({
  lang,
  result,
  totalCards,
  baseCards,
}: {
  lang: Lang;
  result: RiotContentResult;
  totalCards: number;
  baseCards?: number;
}) {
  const { content, source } = result;
  const live = source === "live";
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3 text-body-sm">
      <span
        className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-caption font-semibold ${
          live ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
        }`}
        title={result.warning ?? undefined}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-emerald-500" : "bg-amber-500"}`} />
        {live ? pick(lang, "실시간 연동", "Live") : pick(lang, "스냅샷 사용", "Snapshot")}
      </span>
      <span className="text-on-surface-variant">
        {pick(lang, "콘텐츠 버전", "Content version")}{" "}
        <strong className="font-semibold text-on-surface">{content.version || "—"}</strong>
      </span>
      <span className="text-on-surface-variant">
        {pick(lang, "라이엇 갱신", "Riot updated")}{" "}
        <strong className="font-semibold text-on-surface">
          {content.lastUpdated ? fmtKstShort(content.lastUpdated) : "—"}
        </strong>
      </span>
      <span className="text-on-surface-variant">
        {pick(lang, "수록", "Cards")}{" "}
        <strong className="font-semibold text-on-surface">
          {totalCards.toLocaleString("ko-KR")}
          {baseCards != null ? ` (${pick(lang, "기본", "base")} ${baseCards.toLocaleString("ko-KR")})` : ""}
        </strong>
      </span>
      <span className="ml-auto text-caption text-on-surface-variant">
        riftbound-content-v1 · locale {content.locale}
      </span>
    </div>
  );
}

/** 왜 영문인지 · 미발매 세트 표기 정책 안내. */
export function Notice({ lang }: { lang: Lang }) {
  return (
    <div className="mt-3 rounded-lg border border-dashed border-outline-variant bg-surface-container-lowest px-4 py-3 text-body-sm text-on-surface-variant">
      <p>
        <strong className="font-semibold text-on-surface">
          {pick(lang, "공식 API는 지금 영문(en)만 제공합니다.", "The official API is English-only right now.")}
        </strong>{" "}
        {pick(
          lang,
          "카드명·효과 텍스트는 라이엇 공식 영문 원문이고, 한국어 이름과 번역은 카드 DB에서 봅니다.",
          "Names and rules text are Riot's English originals; Korean names and translations live in the card DB.",
        )}
      </p>
      <p className="mt-1">
        {pick(
          lang,
          "언리쉬드(UNL)·벤데타(VEN)·레디언스(RAD)는 아직 국내에 발매되지 않은 세트입니다. 영문 원문 프리뷰로만 열람하며, 국내 발매 세트의 한국어 DB와 섞지 않습니다.",
          "Unleashed (UNL), Vendetta (VEN) and Radiance (RAD) have not launched in Korea; they are previews in English only and are kept separate from the Korean card DB.",
        )}
      </p>
    </div>
  );
}

/** 데이터 출처·동기화 안내. */
export function Footer({ lang, result }: { lang: Lang; result: RiotContentResult }) {
  const { content, source } = result;
  return (
    <footer className="mt-8 border-t border-outline-variant pt-4 text-body-sm text-on-surface-variant">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <ExternalLink className="h-3.5 w-3.5" />
        {pick(lang, "출처", "Source")}: Riot 공식 콘텐츠 API
        <code className="rounded bg-surface-container px-1.5 py-0.5 text-caption">riftbound-content-v1</code>
        {content.version ? ` v${content.version}` : ""}
        {content.lastUpdated ? ` · ${fmtKstShort(content.lastUpdated)}` : ""}
        {source === "snapshot" ? pick(lang, " · 저장된 스냅샷 기준", " · from saved snapshot") : ""}
      </p>
      <p className="mt-1">
        {pick(
          lang,
          "갱신은 서버에서 6시간마다 자동으로 시도하고, 실패하면 저장된 스냅샷을 씁니다. 카드 이미지는 라이엇 공식 갤러리(cmsassets.rgpub.io) 기준입니다.",
          "The server refreshes every six hours and falls back to a saved snapshot. Card images come from Riot's official gallery (cmsassets.rgpub.io).",
        )}
      </p>
    </footer>
  );
}

/** 세트 페이지 상단의 돌아가기 링크 (두 화면에서 같이 쓴다). */
export function BackToOfficialIndex({ lang }: { lang: Lang }) {
  return (
    <Link
      href={localePath(lang, "/cards/official")}
      className="mb-3 inline-flex items-center gap-1 text-body-sm text-on-surface-variant hover:text-primary-strong"
    >
      <ArrowLeft className="h-4 w-4" />
      {pick(lang, "공식 카드 원문", "Official card index")}
    </Link>
  );
}

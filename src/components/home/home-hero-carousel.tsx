import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Layers, LayoutGrid, Package, TrendingUp, Wallet, Wand2, Newspaper } from "lucide-react";

import { CarouselClient } from "@/components/home/carousel-client";
import { pick, type Lang } from "@/lib/i18n";
import { getLatestReports } from "@/lib/queries";
import { fmtKstDate } from "@/lib/datetime";
import type { Report } from "@/lib/types/database";

/**
 * 홈 상단 프로모 캐러셀 — 한 번에 1장, 번호 = 배너 순서.
 * 슬라이드는 전부 서버 컴포넌트, 스크롤/번호만 CarouselClient(클라).
 * 1번 슬라이드는 고정 프로모가 아니라 **최신 리포트**다 — 방문자 전원의 첫 카드가
 * 그날 쓴 글이 되게 한다(자동 넘김이 없어 1번은 사실상 고정 노출).
 */
export async function HomeHeroCarousel({ lang }: { lang: Lang }) {
  const [latest] = await getLatestReports(1);
  return (
    <CarouselClient>
      {latest ? <LatestReportSlide report={latest} lang={lang} /> : null}
      <IntroSlide lang={lang} />
      <MbtiSlide lang={lang} />
      <CollectionValueSlide lang={lang} />
      <ToolsSlide lang={lang} />
    </CarouselClient>
  );
}

function LatestReportSlide({ report, lang }: { report: Report; lang: Lang }) {
  return (
    <SlideShell className="border-primary/25 bg-gradient-to-br from-primary-wash via-card to-card" priority>
      <div className="max-w-[74%] sm:max-w-[64%]">
        <p className="flex flex-wrap items-center gap-2 text-label-sm font-bold uppercase tracking-wide text-primary-strong">
          <Newspaper className="h-3.5 w-3.5" />
          {pick(lang, "최신 리포트", "Latest report")}
          {report.tag && (
            <span className="rounded-full bg-card/80 px-2 py-0.5 text-[11px] font-bold normal-case text-ink-soft ring-1 ring-line">
              {report.tag}
            </span>
          )}
        </p>
        <h2 className="mt-1.5 line-clamp-2 font-display text-headline-md leading-tight text-ink">
          {report.title}
        </h2>
        {report.excerpt && (
          <p className="mt-1.5 line-clamp-2 text-body-sm leading-snug text-ink-soft">{report.excerpt}</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Link
            href={`${lang === "en" ? "/en" : ""}/reports/${report.slug}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-label-sm font-bold text-white transition hover:bg-primary-container"
          >
            {pick(lang, "글 읽기", "Read")}
            <ArrowRight className="h-4 w-4" />
          </Link>
          {report.published_at && (
            <span className="text-label-sm text-ink-soft">{fmtKstDate(report.published_at)}</span>
          )}
        </div>
      </div>
    </SlideShell>
  );
}

function SlideShell({
  className,
  art,
  priority,
  children,
}: {
  className?: string;
  art?: string;
  /** 첫 화면에 바로 보이는 슬라이드 — 지연 로딩하면 가로 스크롤 영역 안에서 이미지가 안 뜨는 브라우저가 있다. */
  priority?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`relative flex h-full flex-col justify-center overflow-hidden rounded-2xl border p-5 ${className ?? ""}`}
    >
      {art && (
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[54%] sm:w-[42%]" aria-hidden>
          <Image
            src={art}
            alt=""
            fill
            className="object-cover object-top opacity-90"
            sizes="(max-width:640px) 54vw, 320px"
            priority={priority}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-card via-card/55 to-transparent" />
        </div>
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/** 배경 장식 아트 (Riot 공식 CDN, 오리진 이색아트 레전드). */
const INTRO_ART =
  "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/8a7dbbed04133926e58843f1d586f51178ef2ebd-1488x2078.png?accountingTag=RB";
const TOOLS_ART =
  "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/2c804ec513085702763a9145fac93a8adb6c4783-1488x2078.png?accountingTag=RB";

function IntroSlide({ lang }: { lang: Lang }) {
  return (
    <SlideShell
      className="border-primary/20 bg-gradient-to-br from-primary-wash via-card to-card"
      art={INTRO_ART}
      priority
    >
      <div className="max-w-[68%] sm:max-w-[58%]">
        <p className="text-label-sm font-bold uppercase tracking-wide text-primary-strong">
          {pick(lang, "Riftbound 한국 게임 정보", "Riftbound game info")}
        </p>
        <h2 className="mt-1 font-display text-headline-md leading-none text-ink">
          {pick(lang, "리바지지", "RIBA.GG")}
        </h2>
        <p className="mt-0.5 font-display text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft/70">
          RIBA.GG
        </p>
        <p className="mt-2.5 text-body-sm leading-snug text-ink-soft">
          {pick(
            lang,
            "리프트바운드 TCG 국내 유저를 위한 정보 허브 — 메타 덱, 카드 DB, 덱 시뮬레이터, 실시간 시세, 매장 대회.",
            "An info hub for Riftbound TCG players — meta decks, card DB, deck builder, live prices and store events.",
          )}{" "}
          <span className="hidden text-ink-soft/70 sm:inline">
            {pick(lang, "모든 콘텐츠 한국 스탠다드 메타 기준.", "All content follows the Korean Standard meta.")}
          </span>
        </p>
        <div className="mt-3.5 flex flex-wrap gap-2">
          <Link
            href={lang === "en" ? "/en/cards" : "/cards"}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-label-sm font-bold text-white transition hover:bg-primary-container"
          >
            <LayoutGrid className="h-4 w-4" />
            {pick(lang, "카드 검색", "Card search")}
          </Link>
          <Link
            href={lang === "en" ? "/en/tiers" : "/tiers"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-4 py-2 text-label-sm font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink"
          >
            {pick(lang, "덱 티어리스트", "Tier list")}
          </Link>
        </div>
      </div>
    </SlideShell>
  );
}

/** 장식용 카드 아트 (Riot 공식 CDN) — MBTI 슬라이드. */
const MBTI_ART = [
  "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/68e4d3230b785738ae9d86f780f7f5607ef11807-744x1040.png?accountingTag=RB",
  "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/fbce641f5e4d8cdf2956e8ead5884b6cd3ccd90d-744x1040.png?accountingTag=RB",
];

function MbtiSlide({ lang }: { lang: Lang }) {
  return (
    <SlideShell className="border-tertiary/25 bg-gradient-to-br from-tertiary/[0.08] via-card to-card">
      <div className="flex items-center gap-4">
        <div className="relative hidden h-[104px] w-[92px] shrink-0 sm:block">
          {MBTI_ART.map((src, i) => (
            <span
              key={i}
              className="absolute left-0 top-1/2 block w-[60px] overflow-hidden rounded-[4px] shadow-lg ring-1 ring-black/10"
              style={{ transform: `translateX(${i * 48}%) translateY(-50%) rotate(${i ? 10 : -10}deg)`, zIndex: i ? 10 : 20 }}
            >
              <Image src={src} alt="" width={60} height={84} sizes="60px" className="h-auto w-full" />
            </span>
          ))}
        </div>
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-label-sm font-bold uppercase tracking-wide text-tertiary">
            <Wand2 className="h-3.5 w-3.5" />
            {pick(lang, "8문항 · 16유형", "8 questions · 16 types")}
          </p>
          <h2 className="mt-1 font-display text-headline-md leading-tight text-ink">
            {pick(lang, "내 MBTI에 맞는 덱은?", "Which deck fits your MBTI?")}
          </h2>
          <p className="mt-1.5 text-body-sm leading-snug text-ink-soft">
            {pick(
              lang,
              "성향 질문 8개로 MBTI를 뽑고, 16유형별 어울리는 리프트바운드 덱과 상극 덱을 알려드려요.",
              "Answer 8 questions to get your MBTI, then see the Riftbound decks that suit you — and the ones that clash.",
            )}
          </p>
        </div>
      </div>
      <div className="mt-3.5 flex flex-wrap gap-2">
        <Link
          href={lang === "en" ? "/en/tiers?quiz=1" : "/tiers?quiz=1"}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-label-sm font-bold text-white transition hover:bg-primary-container"
        >
          <Wand2 className="h-4 w-4" />
          {pick(lang, "MBTI 덱 찾기", "Find my MBTI deck")}
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href={lang === "en" ? "/en/tiers" : "/tiers"}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-4 py-2 text-label-sm font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink"
        >
          {pick(lang, "덱 티어표", "Tier list")}
        </Link>
      </div>
    </SlideShell>
  );
}

function CollectionValueSlide({ lang }: { lang: Lang }) {
  return (
    <SlideShell className="border-[#f2b73a]/25 bg-gradient-to-br from-[#f2b73a]/[0.09] via-card to-card">
      <div className="max-w-[78%] sm:max-w-[64%]">
        <p className="inline-flex items-center gap-1.5 text-label-sm font-bold uppercase tracking-wide text-[#c8901e]">
          <Wallet className="h-3.5 w-3.5" />
          {pick(lang, "실시간 시세 자동 계산", "Live price valuation")}
        </p>
        <h2 className="mt-1 font-display text-headline-md leading-tight text-ink">
          {pick(lang, "내 카드, 얼마어치야?", "What is my collection worth?")}
        </h2>
        <p className="mt-1.5 text-body-sm leading-snug text-ink-soft">
          {pick(
            lang,
            "보유 카드를 검색해서 수량만 담으면 실시간 시세로 총 가치를 바로 계산해 드려요.",
            "Add the cards you own and get the total value at live prices.",
          )}
        </p>
        <div className="mt-3.5 flex flex-wrap gap-2">
          <Link
            href={lang === "en" ? "/en/collection" : "/collection"}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#c8901e] px-4 py-2 text-label-sm font-bold text-white transition hover:opacity-90"
          >
            <Wallet className="h-4 w-4" />
            {pick(lang, "내 컬렉션 가치 계산하기", "Value my collection")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </SlideShell>
  );
}

function ToolsSlide({ lang }: { lang: Lang }) {
  return (
    <SlideShell
      className="border-line bg-gradient-to-br from-tertiary/[0.07] via-card to-card"
      art={TOOLS_ART}
    >
      <div className="max-w-[68%] sm:max-w-[60%]">
        <p className="text-label-sm font-bold uppercase tracking-wide text-tertiary">
          {pick(lang, "지금 바로", "Right now")}
        </p>
        <h2 className="mt-1 font-display text-headline-md leading-tight text-ink">
          {pick(lang, "덱 짜고 · 시세 보고", "Build a deck · check prices")}
        </h2>
        <p className="mt-2 text-body-sm leading-snug text-ink-soft">
          {pick(
            lang,
            "전체 카드로 덱을 조립하고 오프닝 핸드를 돌려보세요. 카드 시세는 사흘마다 갱신됩니다.",
            "Assemble a deck from the full card pool and test opening hands. Prices refresh every few days.",
          )}
        </p>
        <div className="mt-3.5 flex flex-wrap gap-2">
          <Link
            href={lang === "en" ? "/en/sim/deck" : "/sim/deck"}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-label-sm font-bold text-white transition hover:bg-primary-container"
          >
            <Layers className="h-4 w-4" />
            {pick(lang, "덱 시뮬레이터", "Deck builder")}
          </Link>
          <Link
            href={lang === "en" ? "/en/trading" : "/trading"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-4 py-2 text-label-sm font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink"
          >
            <TrendingUp className="h-4 w-4" />
            {pick(lang, "카드 시세", "Card prices")}
          </Link>
          <a
            href={lang === "en" ? "/en/sim/origins" : "/sim/origins"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-4 py-2 text-label-sm font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink"
          >
            <Package className="h-4 w-4" />
            {pick(lang, "1탄 오리진 언박싱", "Origins unboxing")}
          </a>
          <a
            href={lang === "en" ? "/en/sim/spiritforged" : "/sim/spiritforged"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-label-sm font-bold text-white transition hover:bg-primary-container"
          >
            <Package className="h-4 w-4" />
            {pick(lang, "2탄 스피릿포지드 언박싱", "Spiritforged unboxing")}
          </a>
        </div>
      </div>
    </SlideShell>
  );
}

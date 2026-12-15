import Link from "next/link";

import { PageHeading } from "@/components/ui/page-heading";
import { CARD_DOMAINS } from "@/lib/constants";
import { fmtKstShort } from "@/lib/datetime";
import { localePath, pick, type Lang } from "@/lib/i18n";
import { artIsSideways } from "@/lib/cards/art";
import { orderedRiotCards, type RiotCard, type RiotContentResult, type RiotSet } from "@/lib/riot/content";
import {
  OFFICIAL_TYPE_INFO,
  officialRarityLabel,
  officialSetInfo,
  officialSetOrder,
  officialTypeLabel,
} from "@/lib/riot/sets";

import { BackToOfficialIndex } from "./official-cards-view";

const DOMAIN_KO = new Map<string, string>(CARD_DOMAINS.map((d) => [d.slug as string, d.label]));
const DOMAIN_EN = new Map<string, string>(CARD_DOMAINS.map((d) => [d.slug as string, d.en]));

/** 카드 종류 묶음 — 원본이 종류를 비워 둔 카드는 토큰/기타로 나눈다. */
const OTHER = "__other__";
const TOKEN = "__token__";

/**
 * 공식 카드 원문 — 세트 한 벌.
 * 영문 원문을 그대로 싣는다(번역하지 않는다). 이미지는 publicCode 로 맞춘 공식 갤러리 이미지.
 */
export function OfficialSetView({
  lang,
  result,
}: {
  lang: Lang;
  result: RiotContentResult & { set: RiotSet };
}) {
  const { set, content, source } = result;
  const en = lang === "en";
  const info = officialSetInfo(set.code, set.name, set.longName);
  const cards = orderedRiotCards(set);

  // 종류별 묶음 (레전드 → 유닛 → 주문 → 도구 → 룬 → 전장 → 기타)
  const groups = new Map<string, RiotCard[]>();
  for (const type of OFFICIAL_TYPE_INFO) groups.set(type.id, []);
  groups.set(TOKEN, []);
  groups.set(OTHER, []);
  for (const card of cards) {
    const type = card.types[0];
    const key = type && groups.has(type) ? type : card.superTypes.includes("token") ? TOKEN : OTHER;
    groups.get(key)!.push(card);
  }

  const orderedSets = [...content.sets].sort(
    (a, b) => officialSetOrder(a.code) - officialSetOrder(b.code) || a.code.localeCompare(b.code),
  );
  const idx = orderedSets.findIndex((s) => s.code === set.code);
  const prev = idx > 0 ? orderedSets[idx - 1] : null;
  const next = idx >= 0 && idx < orderedSets.length - 1 ? orderedSets[idx + 1] : null;

  return (
    <div className="mx-auto max-w-[1080px]">
      <BackToOfficialIndex lang={lang} />

      <PageHeading
        title={`${en ? info.labelEn : info.label} (${set.code})`}
        description={`${set.longName} · ${pick(lang, "라이엇 공식 API 원문", "Riot official API text")}`}
      />

      <div className="flex flex-wrap items-center gap-2 text-caption">
        <Chip tone="muted">
          {pick(lang, "카드", "Cards")} {set.cardCount}
        </Chip>
        <Chip tone="muted">
          {pick(lang, "기본", "Base")} {set.baseCount}
        </Chip>
        <Chip tone="muted">
          {pick(lang, "변형", "Variants")} {set.cardCount - set.baseCount}
        </Chip>
        {info.enRelease && (
          <Chip tone="muted">
            {pick(lang, "영문판", "EN")} {info.enRelease}
          </Chip>
        )}
        {info.krRelease ? (
          <Chip tone="ok">
            {pick(lang, "국내 발매", "In KR")} {info.krRelease}
          </Chip>
        ) : (
          <Chip tone="warn">{pick(lang, "국내 미발매 · 영문 프리뷰", "Not in KR yet · EN preview")}</Chip>
        )}
        <span className="ml-auto text-on-surface-variant">
          {pick(lang, "콘텐츠", "Content")} v{content.version || "—"}
          {content.lastUpdated ? ` · ${fmtKstShort(content.lastUpdated)}` : ""}
          {source === "snapshot" ? pick(lang, " · 스냅샷", " · snapshot") : ""}
        </span>
      </div>

      {!info.krRelease && (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-body-sm text-amber-900">
          {pick(
            lang,
            "이 세트는 아직 국내에 발매되지 않았습니다. 아래 카드는 라이엇 공식 API의 영문 원문이며, 국내 발매 전 정보이므로 실제 발매판과 다를 수 있습니다.",
            "This set has not launched in Korea yet. The cards below are Riot's English originals from the official API and may change before the Korean release.",
          )}
        </p>
      )}

      {/* 종류 바로가기 */}
      <nav className="mt-4 flex flex-wrap gap-1.5">
        {[...OFFICIAL_TYPE_INFO, { id: TOKEN, label: "토큰", labelEn: "Tokens" }, { id: OTHER, label: "기타", labelEn: "Other" }].map((t) => {
          const n = groups.get(t.id)?.length ?? 0;
          if (n === 0) return null;
          return (
            <a
              key={t.id}
              href={`#t-${t.id}`}
              className="rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 py-1 text-caption font-medium text-on-surface-variant hover:border-primary hover:text-primary-strong"
            >
              {en ? t.labelEn : t.label} {n}
            </a>
          );
        })}
      </nav>

      {[...groups.entries()].map(([typeId, list]) => {
        if (list.length === 0) return null;
        return (
          <section key={typeId} id={`t-${typeId}`} className="mt-8 scroll-mt-20">
            <h2 className="mb-2 flex items-baseline gap-2 font-display text-title-md font-bold text-on-surface">
              {typeId === OTHER
                ? pick(lang, "기타", "Other")
                : typeId === TOKEN
                  ? pick(lang, "토큰", "Tokens")
                  : officialTypeLabel(typeId, lang)}
              <span className="text-body-sm font-normal text-on-surface-variant">{list.length}</span>
            </h2>
            {typeId === OTHER && (
              <p className="mb-2 text-caption text-on-surface-variant">
                {pick(
                  lang,
                  "라이엇 API가 카드 종류 값을 비워 둔 카드입니다(베타 데이터 누락).",
                  "Riot's API leaves the card type empty for these cards (beta data gap).",
                )}
              </p>
            )}
            {typeId === TOKEN && (
              <p className="mb-2 text-caption text-on-surface-variant">
                {pick(
                  lang,
                  "카드 효과로만 만들어지는 토큰 — 덱에 넣을 수 없습니다.",
                  "Tokens are created by card effects and cannot be put in a deck.",
                )}
              </p>
            )}
            <ul className="space-y-1.5">
              {list.map((card) => (
                <CardRow key={card.id} card={card} lang={lang} />
              ))}
            </ul>
          </section>
        );
      })}

      <nav className="mt-10 flex items-center justify-between gap-3 border-t border-outline-variant pt-4 text-body-sm">
        {prev ? (
          <Link
            href={localePath(lang, `/cards/official/${prev.code.toLowerCase()}`)}
            className="text-on-surface-variant hover:text-primary-strong"
          >
            ← {prev.longName} ({prev.code})
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={localePath(lang, `/cards/official/${next.code.toLowerCase()}`)}
            className="text-right text-on-surface-variant hover:text-primary-strong"
          >
            {next.longName} ({next.code}) →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}

function Chip({ children, tone }: { children: React.ReactNode; tone: "muted" | "ok" | "warn" }) {
  const cls =
    tone === "ok"
      ? "bg-emerald-50 text-emerald-700"
      : tone === "warn"
        ? "bg-amber-50 text-amber-700"
        : "bg-surface-container text-on-surface-variant";
  return <span className={`inline-flex items-center rounded-md px-2 py-1 font-medium ${cls}`}>{children}</span>;
}

function CardRow({ card, lang }: { card: RiotCard; lang: Lang }) {
  const en = lang === "en";
  const landscape = card.orientation === "landscape";
  const sideways = artIsSideways(card.orientation, card.imageUrl);
  const domainLabels = card.domains.map((d) => (en ? DOMAIN_EN.get(d) : DOMAIN_KO.get(d)) ?? d);
  const superLabel =
    card.superTypes.includes("champion")
      ? pick(lang, "챔피언", "Champion")
      : card.superTypes.includes("signature")
        ? pick(lang, "시그니처", "Signature")
        : card.superTypes.includes("token")
          ? pick(lang, "토큰", "Token")
          : card.superTypes.includes("basic")
            ? pick(lang, "기본", "Basic")
            : null;

  return (
    <li className="flex gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 transition hover:border-outline">
      {card.imageUrl ? (
        // 공식 갤러리 이미지 — next/image 최적화 대신 원본 CDN 을 그대로 쓴다(수백 장 변환 비용 방지).
        // 전장(가로) 카드 원본이 세로로 돌아가 있으면(1탄 KO·2탄 EN) 90도 돌려 정방향으로 보여 준다.
        <span
          className={`relative shrink-0 self-start overflow-hidden rounded border border-outline-variant bg-surface-container ${
            landscape ? "h-[69px] w-[96px]" : "h-[90px] w-[64px]"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={card.imageUrl}
            alt={card.fullName}
            loading="lazy"
            decoding="async"
            width={landscape ? 96 : 64}
            height={landscape ? 69 : 90}
            className={
              sideways
                ? "absolute left-1/2 top-1/2 h-[96px] w-[69px] -translate-x-1/2 -translate-y-1/2 rotate-90 object-cover"
                : "h-full w-full object-cover"
            }
          />
        </span>
      ) : (
        <div
          className={`shrink-0 self-start rounded border border-dashed border-outline-variant bg-surface-container ${
            landscape ? "h-[69px] w-[96px]" : "h-[90px] w-[64px]"
          }`}
          aria-hidden
        />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-semibold text-on-surface">{card.fullName}</span>
          <span className="text-caption text-on-surface-variant">{card.publicCode}</span>
          {card.isAlt && (
            <span className="rounded bg-primary-wash px-1.5 py-0.5 text-caption font-medium text-primary-strong">
              {en ? "Variant" : "변형"}
            </span>
          )}
          <span className="ml-auto flex shrink-0 items-center gap-2 text-caption text-on-surface-variant">
            {card.cost != null && (
              <span>
                {pick(lang, "코스트", "Cost")} <strong className="font-semibold text-on-surface">{card.cost}</strong>
              </span>
            )}
            {card.might != null && (
              <span>
                {pick(lang, "위력", "Might")}{" "}
                <strong className="font-semibold text-on-surface">
                  {card.might}
                  {card.mightBonus ? `+${card.mightBonus}` : ""}
                </strong>
              </span>
            )}
            {card.power && (
              <span className="font-mono">
                {pick(lang, "힘", "Power")} {card.power}
              </span>
            )}
          </span>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-1 text-caption">
          {superLabel && <Tag>{superLabel}</Tag>}
          {card.types.map((t) => (
            <Tag key={t}>{officialTypeLabel(t, lang)}</Tag>
          ))}
          {card.rarity && <Tag>{officialRarityLabel(card.rarity, lang)}</Tag>}
          {domainLabels.map((d) => (
            <Tag key={d}>{d}</Tag>
          ))}
        </div>

        {card.text && (
          <p className="mt-1.5 whitespace-pre-line text-body-sm leading-relaxed text-on-surface">{card.text}</p>
        )}
        {card.flavor && (
          <p className="mt-1 whitespace-pre-line text-caption italic text-on-surface-variant">“{card.flavor}”</p>
        )}
      </div>
    </li>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded bg-surface-container px-1.5 py-0.5 font-medium text-on-surface-variant">{children}</span>
  );
}

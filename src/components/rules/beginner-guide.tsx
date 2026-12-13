import Link from "next/link";
import { ArrowUpRight, Package, ShoppingCart, Flame, Droplet, Brain, Dumbbell, Shuffle, Shield, Info } from "lucide-react";
import {
  COMBAT_SECTION,
  DOMAIN_TRAITS,
  NEXT_STEPS,
  RESOURCES_SECTION,
  RESOURCE_EXAMPLE,
  SCORING_SECTION,
  SETUP_SECTION,
  KEYWORD_NAMES,
  type GuideSection,
} from "@/content/beginner-guide";
import {
  COMBAT_SECTION_EN,
  GUIDE_UI_EN,
  NEXT_STEPS_EN,
  RESOURCES_SECTION_EN,
  SCORING_SECTION_EN,
  SETUP_SECTION_EN,
} from "@/content/beginner-guide-en";
import { CARD_DOMAINS } from "@/lib/constants";
import { GLOSSARY } from "@/content/glossary";
import { resolveCardText, type Card } from "@/lib/types/card";
import { LocalizedCard } from "@/components/cards/localized-card";
import { TurnPhases } from "./turn-phases";
import { RunePayment, isResourceExampleCard } from "./rune-payment";
import { DeckRecipe } from "./deck-recipe";
import { ScoreTrack } from "./score-track";
import { CommonMistakes } from "./common-mistakes";
import type { Lang } from "@/lib/i18n";

/** 영역 문양 — 공식 룬 아이콘 대신 성향을 나타내는 대체 아이콘. */
const DOMAIN_ICONS: Record<string, typeof Flame> = {
  fury: Flame,
  calm: Droplet,
  mind: Brain,
  body: Dumbbell,
  chaos: Shuffle,
  order: Shield,
};

function Block({
  id,
  no,
  title,
  lead,
  children,
}: {
  id: string;
  no: string;
  title: string;
  lead?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-[116px]">
      <div className="mb-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="font-display text-[11px] font-extrabold tracking-[0.14em] text-primary-strong">{no}</span>
        <h3 className="font-display text-title-lg text-ink">{title}</h3>
        {lead && <p className="w-full text-body-sm text-ink-soft md:ml-auto md:w-auto md:max-w-lg md:text-right">{lead}</p>}
      </div>
      {children}
    </section>
  );
}

/** 설명 목록 — 왼쪽 번호 + 제목 + 본문. 준비·자원·전투·점수가 같은 모양을 쓴다. */
function StepList({ section }: { section: GuideSection }) {
  return (
    <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
      {section.intro && (
        <p className="border-b border-outline-variant bg-surface-container-low px-4 py-2.5 text-body-sm text-ink-soft">
          {section.intro}
        </p>
      )}
      <ol className="divide-y divide-outline-variant">
        {section.steps.map((s, i) => (
          <li key={s.title} className="flex gap-3 px-4 py-3">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-[3px] bg-primary-fixed text-[10px] font-extrabold text-on-primary-fixed-variant">
              {i + 1}
            </span>
            <div className="min-w-0">
              <h4 className="text-body-md font-bold text-ink">{s.title}</h4>
              <p className="mt-0.5 text-body-md leading-relaxed text-ink-soft">{s.body}</p>
              {s.tip && (
                <p className="mt-1.5 border-l-2 border-primary/30 pl-2 text-body-sm leading-relaxed text-primary-strong">
                  {s.tip}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** 게임판 배치 도해 — 두 플레이어가 마주 앉고, 전장 구역을 가운데 공유한다. */
function BoardDiagram({ lang }: { lang: Lang }) {
  const en = lang === "en";
  const U = GUIDE_UI_EN;
  const sub = "mt-0.5 block text-[10px] font-normal leading-tight text-ink-soft";
  const slot = "rounded-md border border-outline-variant bg-surface-container-low px-2 py-2 text-center text-label-sm font-bold text-ink";
  const boardZones = en ? U.boardZones : BOARD_ZONES;
  const offBoardZones = en ? U.offBoardZones : OFF_BOARD_ZONES;

  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-4 sm:p-5">
      <p className="text-body-sm leading-relaxed text-ink-soft">
        {en ? (
          U.diagramIntro
        ) : (
          <>
            두 사람이 마주 앉아 <b className="text-ink">전장 구역</b>을 가운데에 함께 놓습니다. 그 위아래로 각자 자기 구역을
            펼칩니다. 아래는 내 쪽에서 본 모습입니다.
          </>
        )}
      </p>

      <div className="mx-auto mt-3 max-w-md space-y-1.5">
        <div className="rounded-md border border-dashed border-outline-variant bg-surface-container-low px-3 py-2 text-center text-label-sm text-ink-soft">
          {en ? U.opponent : "상대 진영"}
          <span className={sub}>{en ? U.opponentSub : "상대 전설 · 챔피언 · 기지 · 덱 · 손 · 폐기장"}</span>
        </div>

        <div className="rounded-md border border-primary/40 bg-primary/[0.06] p-2.5">
          <p className="mb-2 text-center text-label-sm font-bold text-primary-strong">
            {en ? U.battlefieldZone : "전장 구역 · 양쪽 공유 (1대1은 2개)"}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(en ? U.battlefieldSlots : ["전장 A", "전장 B"]).map((b) => (
              <div key={b} className="rounded-md border border-primary/30 bg-surface-container-lowest px-2 py-3 text-center">
                <span className="text-label-sm font-bold text-ink">{b}</span>
                <span className={sub}>{en ? U.battlefieldSlotSub : "정복·전투 · 뒷면 카드 1장"}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-emerald/40 bg-emerald/[0.06] px-3 py-2.5 text-center">
          <span className="text-label-sm font-bold text-emerald">{en ? U.myBase : "내 기지"}</span>
          <span className={sub}>
            {en ? U.myBaseSub : "유닛·도구를 내려놓고 대기 · 전개한 룬의 에너지와 힘이 모이는 곳"}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className={slot}>
            {en ? U.legendSlot : "전설 구역"}
            <span className={sub}>{en ? U.legendSlotSub : "전설 고정"}</span>
          </div>
          <div className={slot}>
            {en ? U.championSlot : "챔피언 구역"}
            <span className={sub}>{en ? U.championSlotSub : "선발 챔피언 시작"}</span>
          </div>
          <div className={slot}>
            {en ? U.deckSlot : "덱 · 폐기장"}
            <span className={sub}>{en ? U.deckSlotSub : "주 덱·룬 덱 · 손"}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 border-t border-outline-variant pt-3 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-label-md font-bold text-ink">{en ? U.theBoard : "판 위"}</p>
          <ul className="flex flex-col gap-1">
            {boardZones.map((z) => (
              <li key={z.name} className="text-body-sm leading-relaxed">
                <span className="font-bold text-ink">{z.name}</span>
                <span className="text-ink-soft"> · {z.desc}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-1.5 text-label-md font-bold text-ink">{en ? U.nonBoard : "판 밖"}</p>
          <ul className="flex flex-col gap-1">
            {offBoardZones.map((z) => (
              <li key={z.name} className="text-body-sm leading-relaxed">
                <span className="font-bold text-ink">{z.name}</span>
                <span className="text-ink-soft"> · {z.desc}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** 자원 설명 — 실제 카드 한 장을 보며 부위별로 */
function ResourceGuide({ card, lang }: { card: Card | null; lang: Lang }) {
  const en = lang === "en";
  const section = en ? RESOURCES_SECTION_EN : RESOURCES_SECTION;
  const example = isResourceExampleCard(card);
  const exampleDomain = CARD_DOMAINS.find((d) => d.slug === RESOURCE_EXAMPLE.domain);
  const exampleDomainLabel = exampleDomain ? (en ? exampleDomain.en : exampleDomain.label) : "";
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 lg:grid-cols-[200px_1fr]">
        <div className="mx-auto w-full max-w-[200px] rounded-lg border border-outline-variant bg-surface-container-lowest p-4 lg:mx-0">
          {card ? (
            <>
              <LocalizedCard card={card} locale={lang} sizes="200px" />
              <p className="mt-2 text-center text-label-sm text-ink-soft">
                {en ? GUIDE_UI_EN.exampleCard : "예시 카드"} · {resolveCardText(card, lang).name}
              </p>
              <p className="mt-0.5 text-center text-[11px] font-bold tabular-nums text-primary-strong">
                {typeof card.cost === "number" && `${en ? "Energy" : "에너지"} ${card.cost}`}
                {example && ` · ${exampleDomainLabel} ${en ? "power" : "힘"} ${RESOURCE_EXAMPLE.power}`}
              </p>
            </>
          ) : (
            <div className="grid h-full min-h-[160px] place-items-center text-center text-body-sm text-ink-soft">
              {en ? "Card image" : "카드 이미지"}
            </div>
          )}
          <p className="mt-2 border-t border-outline-variant pt-2 text-[11px] leading-relaxed text-ink-soft">
            {en
              ? "Top left = energy cost, the coloured symbol below it = power cost, bottom right = domain."
              : "왼쪽 위 숫자가 에너지 비용, 그 아래 색 기호가 힘 비용, 오른쪽 아래가 영역입니다."}
          </p>
        </div>
        <StepList section={section} />
      </div>
      <RunePayment card={card} lang={lang} />
    </div>
  );
}

export function BeginnerGuide({ exampleCard = null, lang = "ko" }: { exampleCard?: Card | null; lang?: Lang }) {
  const en = lang === "en";
  const U = GUIDE_UI_EN;
  const S = U.sections;
  const setup = en ? SETUP_SECTION_EN : SETUP_SECTION;
  const combat = en ? COMBAT_SECTION_EN : COMBAT_SECTION;
  const scoring = en ? SCORING_SECTION_EN : SCORING_SECTION;
  const nextSteps = en ? NEXT_STEPS_EN : NEXT_STEPS;
  const keywords = KEYWORD_NAMES.map((name) => GLOSSARY.find((t) => t.en === name && t.category === "키워드")).filter(
    (t): t is (typeof GLOSSARY)[number] => Boolean(t),
  );

  return (
    <div className="flex flex-col gap-9">
      <Block
        id="goal"
        no="01"
        title={en ? S.goal : "이기는 방법"}
        lead={en ? undefined : "점수는 전장에서 나옵니다. 마지막 1점만 규칙이 다릅니다."}
      >
        <ScoreTrack lang={lang} />
      </Block>

      <Block
        id="deck"
        no="02"
        title={en ? S.deck : "덱 구성"}
        lead={en ? undefined : "전설 하나에서 시작해 56장을 채웁니다."}
      >
        <DeckRecipe lang={lang} />
      </Block>

      <Block id="setup" no="03" title={en ? S.setup : "게임 준비"}>
        <StepList section={setup} />
      </Block>

      <Block
        id="turn"
        no="04"
        title={en ? S.turn : "턴 순서"}
        lead={en ? undefined : "매 턴 각성부터 종료까지 같은 순서로 흐릅니다."}
      >
        <TurnPhases lang={lang} />
      </Block>

      <Block
        id="resources"
        no="05"
        title={en ? S.resources : RESOURCES_SECTION.title}
        lead={en ? "Exhaust a rune for energy; recycle it for power." : "룬을 탈진시키면 에너지, 재활용하면 힘입니다."}
      >
        <ResourceGuide card={exampleCard} lang={lang} />
      </Block>

      <Block id="combat" no="06" title={en ? S.combat : COMBAT_SECTION.title}>
        <StepList section={combat} />
      </Block>

      <Block
        id="scoring"
        no="07"
        title={en ? S.scoring : SCORING_SECTION.title}
        lead={en ? undefined : "한 전장에서 한 턴에 1점. 정복과 점거의 차이만 잡으면 됩니다."}
      >
        <StepList section={scoring} />
      </Block>

      <Block id="board" no="08" title={en ? S.board : "게임판 구역"}>
        <BoardDiagram lang={lang} />
      </Block>

      <Block
        id="domains"
        no="09"
        title={en ? S.domains : "여섯 영역"}
        lead={en ? undefined : "전설의 영역이 덱 색깔과 플레이 방식까지 정합니다."}
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {CARD_DOMAINS.map((d) => {
            const DomainIcon = DOMAIN_ICONS[d.slug] ?? Flame;
            return (
              <div
                key={d.slug}
                className="flex items-center gap-3 overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest py-3 pl-3 pr-4"
              >
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-white"
                  style={{ backgroundColor: d.color }}
                >
                  <DomainIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-body-md font-bold text-ink">
                    {en ? d.en : d.label}
                    <span className="ml-1.5 text-[11px] font-semibold text-ink-soft">{en ? d.short : d.en}</span>
                  </p>
                  <p className="text-body-sm leading-relaxed text-ink-soft">
                    {en ? U.domainTraits[d.slug] : DOMAIN_TRAITS[d.slug]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Block>

      <Block id="keywords" no="10" title={en ? S.keywords : "자주 보는 키워드"}>
        <ul className="grid gap-2 sm:grid-cols-2">
          {keywords.map((k) => (
            <li key={k.en} className="rounded-lg border border-outline-variant bg-surface-container-lowest p-3.5">
              <p className="flex items-baseline gap-1.5">
                <span className="text-body-md font-bold text-ink">{en ? k.en : k.term}</span>
                {!en && <span className="text-[11px] font-semibold text-ink-soft">{k.en}</span>}
              </p>
              <p className="mt-0.5 text-body-sm leading-relaxed text-ink-soft">{en ? k.definitionEn : k.definition}</p>
            </li>
          ))}
        </ul>
        <Link
          href={en ? "/en/glossary" : "/glossary"}
          className="mt-2.5 inline-flex items-center gap-1 text-label-md font-bold text-primary-strong hover:underline"
        >
          {en ? "Open the full glossary" : "전체 용어 사전 보기"}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </Block>

      <Block
        id="mistakes"
        no="11"
        title={en ? S.mistakes : "자주 하는 실수"}
        lead={en ? undefined : "첫 게임에서 다들 한 번씩 걸리는 것들입니다."}
      >
        <CommonMistakes lang={lang} />
      </Block>

      <Block
        id="next"
        no="12"
        title={en ? S.next : "다음에 할 것"}
        lead={en ? undefined : "여기까지 읽었으면, 이제 덱을 하나 잡고 돌려 보세요."}
      >
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {nextSteps.map((s) => (
            <Link
              key={s.href}
              href={en ? `/en${s.href}` : s.href}
              className="group flex flex-col justify-between gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-3 transition hover:border-primary/40 hover:bg-surface-container-low"
            >
              <span className="flex items-start justify-between gap-2">
                <span className="text-body-md font-bold text-ink">{s.label}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-soft transition group-hover:text-primary" />
              </span>
              <span className="text-body-sm leading-relaxed text-ink-soft">{s.desc}</span>
            </Link>
          ))}
        </div>
      </Block>

      <p className="flex gap-1.5 border-t border-outline-variant pt-4 text-[11px] leading-relaxed text-ink-soft">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        {en
          ? "Based on the Riftbound Core Rules (revised 2026-10-09) and Tournament Rules (2026-10-09). For an exact ruling, follow the latest official rules."
          : "Riftbound Core Rules 2026-10-09 개정과 Tournament Rules 2026-10-09을 기준으로 정리했습니다. 정확한 판정은 최신 공식 룰을 따르세요."}
      </p>
    </div>
  );
}

/** 판 위(The Board) 구역 — 한국어 원문 */
const BOARD_ZONES: { name: string; desc: string }[] = [
  {
    name: "기지",
    desc: "유닛과 도구를 내려놓고 대기하는 안전 구역. 전투가 없고 상대는 여기에 아무것도 둘 수 없습니다. 전개한 룬도 이쪽에 모입니다.",
  },
  {
    name: "전장 구역",
    desc: "양쪽이 함께 쓰는 가운데 자리. 여기 놓인 전장을 정복하거나 점거해서 점수를 냅니다. 1대1은 전장 2개입니다.",
  },
  {
    name: "전장",
    desc: "하나의 위치. 유닛을 기지와 전장 사이로 옮기며 통제를 다툽니다.",
  },
  {
    name: "뒷면 카드 자리",
    desc: "전장마다 딸린 숨김 칸. 그 전장을 통제하는 쪽만 카드 1장을 뒷면으로 둘 수 있고, 통제를 잃으면 사라집니다.",
  },
  {
    name: "전설 구역",
    desc: "챔피언 전설이 놓이는 자리. 게임 내내 움직이지 않습니다.",
  },
];

/** 판 밖(Non-Board) 구역 — 한국어 원문 */
const OFF_BOARD_ZONES: { name: string; desc: string }[] = [
  { name: "챔피언 구역", desc: "선발 챔피언이 시작하는 자리. 여기서 일반 카드처럼 사용합니다." },
  { name: "주 덱 / 룬 덱", desc: "따로 섞어 각자 자리에 뒷면으로 둡니다. 카드는 주 덱, 룬은 룬 덱에서 나옵니다." },
  { name: "손", desc: "뽑은 카드가 들어오는 곳. 나만 봅니다." },
  { name: "폐기장", desc: "처치되거나 버려지거나 쓴 카드가 가는 곳. 플레이어마다 따로 둡니다." },
  { name: "추방지", desc: "추방 효과로 게임에서 빠진 카드. 폐기장보다 되돌리기 어렵습니다." },
  { name: "체인", desc: "쓴 카드와 능력이 해결을 기다리며 쌓이는 곳. 나중에 쌓인 것부터 해결합니다." },
];

export const GUIDE_TOC = [
  { id: "goal", label: "이기는 방법", labelEn: "How you win" },
  { id: "deck", label: "덱 구성", labelEn: "Deck building" },
  { id: "setup", label: "게임 준비", labelEn: "Setting up" },
  { id: "turn", label: "턴 순서", labelEn: "Turn order" },
  { id: "resources", label: "자원", labelEn: "Resources" },
  { id: "combat", label: "이동·전투", labelEn: "Combat" },
  { id: "scoring", label: "점수", labelEn: "Scoring" },
  { id: "board", label: "게임판", labelEn: "Board" },
  { id: "domains", label: "영역", labelEn: "Domains" },
  { id: "keywords", label: "키워드", labelEn: "Keywords" },
  { id: "mistakes", label: "실수", labelEn: "Mistakes" },
  { id: "next", label: "다음 단계", labelEn: "Next" },
];

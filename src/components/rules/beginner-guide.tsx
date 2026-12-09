import Link from "next/link";
import { Trophy, Package, Lightbulb, ShoppingCart, Flame, Droplet, Brain, Dumbbell, Shuffle, Shield } from "lucide-react";
import {
  GAME_GOAL,
  COMPONENTS,
  SETUP_SECTION,
  RESOURCES_SECTION,
  COMBAT_SECTION,
  SCORING_SECTION,
  FIRST_GAME_TIPS,
  type GuideSection,
} from "@/content/beginner-guide";
import {
  COMBAT_SECTION_EN,
  COMPONENTS_EN,
  FIRST_GAME_TIPS_EN,
  GAME_GOAL_EN,
  GUIDE_UI_EN,
  RESOURCES_SECTION_EN,
  SCORING_SECTION_EN,
  SETUP_SECTION_EN,
} from "@/content/beginner-guide-en";
import { CARD_DOMAINS } from "@/lib/constants";
import { GLOSSARY } from "@/content/glossary";
import { resolveCardText, type Card } from "@/lib/types/card";
import { LocalizedCard } from "@/components/cards/localized-card";
import { TurnPhases } from "./turn-phases";
import type { Lang } from "@/lib/i18n";

const KEYWORDS = GLOSSARY.filter((t) => t.category === "키워드");

/** 영역 문양 — 공식 룬 아이콘 대신 성향을 나타내는 대체 아이콘. */
const DOMAIN_ICONS: Record<string, typeof Flame> = {
  fury: Flame,
  calm: Droplet,
  mind: Brain,
  body: Dumbbell,
  chaos: Shuffle,
  order: Shield,
};

function StepList({ section }: { section: GuideSection }) {
  return (
    <div className="surface p-5">
      {section.intro && <p className="mb-4 text-body-md text-ink-soft">{section.intro}</p>}
      <div className="flex flex-col gap-4">
        {section.steps.map((s) => (
          <div key={s.title} className="border-l-2 border-primary/30 pl-4">
            <h4 className="font-display text-title-md text-ink">{s.title}</h4>
            <p className="mt-0.5 text-body-md text-ink-soft">{s.body}</p>
            {s.tip && (
              <p className="mt-1.5 flex gap-1.5 text-body-sm text-primary-strong">
                <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {s.tip}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h3 className="mb-3 font-display text-headline-sm text-ink">{title}</h3>
      {children}
    </section>
  );
}

/** 게임판 배치 도해 — 두 플레이어가 마주 앉고, 전장 구역을 가운데 공유한다. */
function BoardDiagram({ lang }: { lang: Lang }) {
  const en = lang === "en";
  const U = GUIDE_UI_EN;
  const sub = "mt-0.5 block text-[10px] font-normal leading-tight text-ink-soft";
  const slot = "rounded-lg border border-line/70 bg-card px-2 py-2 text-center text-label-sm font-bold text-ink";
  const boardZones = en ? U.boardZones : BOARD_ZONES_KO;
  const offBoardZones = en ? U.offBoardZones : OFF_BOARD_ZONES_KO;

  return (
    <div className="surface p-5">
      <p className="mb-3 text-body-sm text-ink-soft">
        {en ? (
          U.diagramIntro
        ) : (
          <>
            두 사람이 마주 앉고, <b className="text-ink">전장 구역</b>을 가운데에 함께 놓습니다. 그 위아래로 각자
            자기 구역을 펼칩니다. (아래는 내 시점)
          </>
        )}
      </p>

      <div className="mx-auto max-w-md space-y-2">
        <div className="rounded-lg border border-dashed border-line/70 bg-subcanvas/40 px-3 py-2 text-center text-label-sm text-ink-soft">
          {en ? U.opponent : "상대 진영"}
          <span className={sub}>{en ? U.opponentSub : "상대 전설 구역 · 챔피언 구역 · 기지 · 주/룬 덱 · 손 · 폐기장"}</span>
        </div>

        <div className="rounded-xl border-2 border-primary/40 bg-primary/[0.06] p-2.5">
          <p className="mb-2 text-center text-label-sm font-bold text-primary-strong">
            {en ? U.battlefieldZone : "⚔ 전장 구역 · 양쪽 공유 (1v1 = 2개)"}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(en ? U.battlefieldSlots : ["전장 A", "전장 B"]).map((b) => (
              <div key={b} className="rounded-lg border border-primary/30 bg-card px-2 py-3 text-center">
                <span className="text-label-sm font-bold text-ink">{b}</span>
                <span className={sub}>{en ? U.battlefieldSlotSub : "정복·전투 · 뒷면 표시 칸 1"}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border-2 border-emerald/40 bg-emerald/[0.06] px-3 py-2.5 text-center">
          <span className="text-label-sm font-bold text-emerald">{en ? U.myBase : "🟢 내 기지 (Base)"}</span>
          <span className={sub}>
            {en ? U.myBaseSub : "유닛·도구 사용·대기 (안전, 전투 없음) · 룬 구성 — 전개한 룬 에너지·힘이 여기 모임"}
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
            <span className={sub}>{en ? U.deckSlotSub : "주/룬 덱 · 추방지 · 손"}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-line/60 pt-4">
        <p className="mb-2 text-label-md font-bold text-ink">{en ? U.theBoard : "판 위 (The Board)"}</p>
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {boardZones.map((z) => (
            <li key={z.name} className="text-body-sm">
              <span className="font-bold text-ink">{z.name}</span>
              <span className="text-ink-soft"> — {z.desc}</span>
            </li>
          ))}
        </ul>
        <p className="mb-2 mt-4 text-label-md font-bold text-ink">{en ? U.nonBoard : "판 밖 (Non-Board)"}</p>
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {offBoardZones.map((z) => (
            <li key={z.name} className="text-body-sm">
              <span className="font-bold text-ink">{z.name}</span>
              <span className="text-ink-soft"> — {z.desc}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** 자원 설명 — 실제 카드 한 장을 보며 부위별로 */
function ResourceGuide({ card, lang }: { card: Card | null; lang: Lang }) {
  const en = lang === "en";
  const section = en ? RESOURCES_SECTION_EN : RESOURCES_SECTION;
  return (
    <div className="surface p-5">
      <p className="mb-4 text-body-md text-ink-soft">{section.intro}</p>

      <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
        {card && (
          <div className="mx-auto w-full max-w-[180px]">
            <LocalizedCard card={card} locale={lang} sizes="180px" />
            <p className="mt-1.5 text-center text-label-sm text-ink-soft">
              {en ? GUIDE_UI_EN.exampleCard : "예시"}: {resolveCardText(card, lang).name}
              {typeof card.cost === "number" && ` · ${en ? "cost" : "비용"} ${card.cost}`}
            </p>
          </div>
        )}

        <div className="flex flex-col gap-4">
          {section.steps.map((s) => (
            <div key={s.title} className="border-l-2 border-primary/30 pl-4">
              <h4 className="font-display text-title-md text-ink">{s.title}</h4>
              <p className="mt-0.5 text-body-md text-ink-soft">{s.body}</p>
              {s.tip && (
                <p className="mt-1.5 flex gap-1.5 text-body-sm text-primary-strong">
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {s.tip}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      <p className="mt-4 rounded-xl bg-subcanvas/60 px-3.5 py-2.5 text-body-sm text-ink-soft">
        {en ? (
          GUIDE_UI_EN.costNote
        ) : (
          <>
            카드 <b className="text-ink">왼쪽 위 숫자</b> = 에너지 비용, 그 <b className="text-ink">아래 색 기호</b> ={" "}
            힘 비용, <b className="text-ink">오른쪽 아래</b> = 영역.
          </>
        )}
      </p>
    </div>
  );
}

export function BeginnerGuide({ exampleCard = null, lang = "ko" }: { exampleCard?: Card | null; lang?: Lang }) {
  const en = lang === "en";
  const U = GUIDE_UI_EN;
  const goal = en ? GAME_GOAL_EN : GAME_GOAL;
  const components = en ? COMPONENTS_EN : COMPONENTS;
  const setup = en ? SETUP_SECTION_EN : SETUP_SECTION;
  const resources = en ? RESOURCES_SECTION_EN : RESOURCES_SECTION;
  const combat = en ? COMBAT_SECTION_EN : COMBAT_SECTION;
  const scoring = en ? SCORING_SECTION_EN : SCORING_SECTION;
  const tips = en ? FIRST_GAME_TIPS_EN : FIRST_GAME_TIPS;
  const S = U.sections;

  return (
    <div className="flex flex-col gap-10">
      <Block id="goal" title={en ? S.goal : "게임 목표"}>
        <div className="surface flex items-start gap-4 p-5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber/15 text-amber">
            <Trophy className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-title-md text-ink">{goal.headline}</p>
            <p className="mt-1 text-body-md text-ink-soft">{goal.detail}</p>
          </div>
        </div>
      </Block>

      <Block id="components" title={en ? S.components : "준비물"}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {components.map((c) => (
            <li key={c.name} className="surface flex gap-3 p-4">
              <Package className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-title-md text-ink">{c.name}</p>
                <p className="text-body-sm text-ink-soft">{c.desc}</p>
              </div>
            </li>
          ))}
          <li className="flex items-center justify-between gap-3 rounded-xl border-2 border-dashed border-primary/30 bg-primary/[0.04] p-4">
            <div>
              <p className="text-title-md font-bold text-primary-strong">{en ? U.buyCards : "카드 사러 가기"}</p>
              <p className="text-body-sm text-ink-soft">
                {en ? U.buyCardsSub : "리프트바운드 취급 카드샵 찾기"}
              </p>
            </div>
            <Link
              href={en ? "/en/shops" : "/shops"}
              className="shrink-0 rounded-lg bg-primary px-4 py-2 text-label-md font-bold text-white transition hover:bg-primary-container"
            >
              <ShoppingCart className="mr-1 inline h-4 w-4" />
              {en ? U.store : "매장"}
            </Link>
          </li>
        </ul>
      </Block>

      <Block id="domains" title={en ? S.domains : "6개 영역"}>
        <div className="grid gap-3 sm:grid-cols-2">
          {CARD_DOMAINS.map((d) => {
            const DomainIcon = DOMAIN_ICONS[d.slug] ?? Flame;
            return (
              <div key={d.slug} className="surface flex gap-3 overflow-hidden p-0">
                <span className="w-1.5 shrink-0" style={{ backgroundColor: d.color }} />
                <div className="flex gap-3 py-3.5 pr-4">
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white"
                    style={{ backgroundColor: d.color }}
                  >
                    <DomainIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-title-md text-ink">
                      {en ? d.en : d.label}{" "}
                      <span className="text-body-sm text-ink-soft">· {en ? d.short : d.en}</span>
                    </p>
                    <p className="mt-0.5 text-body-sm text-ink-soft">
                      {en ? U.domainTraits[d.slug] : DOMAIN_TRAITS_KO[d.slug]}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Block>

      <Block id="zones" title={en ? S.zones : "게임판 구역 — 카드를 어디에 놓나"}>
        <BoardDiagram lang={lang} />
      </Block>

      <Block id="setup" title={en ? S.setup : "게임 준비 — 한눈에"}>
        <ol className="surface flex flex-col gap-0 divide-y divide-line/50 p-0">
          {setup.steps.map((s, i) => (
            <li key={s.title} className="flex gap-3 p-3.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-label-sm font-bold text-white">
                {i + 1}
              </span>
              <div>
                <p className="text-body-md font-bold text-ink">{s.title.replace(/^\d+\.\s*/, "")}</p>
                <p className="text-body-sm text-ink-soft">{s.body}</p>
                {s.tip && (
                  <p className="mt-0.5 flex gap-1 text-body-sm text-primary-strong">
                    <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {s.tip}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Block>

      <Block id="turn" title={en ? S.turn : "턴 순서"}>
        <TurnPhases lang={lang} />
      </Block>

      <Block id="resources" title={resources.title}>
        <ResourceGuide card={exampleCard} lang={lang} />
      </Block>

      <Block id="combat" title={combat.title}>
        <StepList section={combat} />
      </Block>

      <Block id="scoring" title={scoring.title}>
        <StepList section={scoring} />
      </Block>

      <Block id="keywords" title={en ? S.keywords : "자주 보는 키워드"}>
        <ul className="grid gap-2 sm:grid-cols-2">
          {KEYWORDS.map((k) => (
            <li key={k.en} className="surface p-3.5">
              <p className="font-bold text-ink">
                {en ? k.en : k.term}
                {!en && <span className="ml-1.5 text-body-sm font-normal text-ink-soft">{k.en}</span>}
              </p>
              <p className="mt-0.5 text-body-sm text-ink-soft">{en ? k.definitionEn : k.definition}</p>
            </li>
          ))}
        </ul>
        <Link
          href={en ? "/en/glossary" : "/glossary"}
          className="mt-3 inline-flex items-center gap-1.5 text-label-md font-bold text-primary-strong hover:underline"
        >
          {en ? U.allGlossary : "전체 용어 사전 보기 →"}
        </Link>
      </Block>

      <Block id="tips" title={en ? S.tips : "첫 게임 팁"}>
        <ul className="surface flex flex-col gap-2 p-5">
          {tips.map((t) => (
            <li key={t} className="flex gap-2 text-body-md text-ink-soft">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {t}
            </li>
          ))}
        </ul>
      </Block>
    </div>
  );
}

/** 판 위(The Board) 구역 — 한국어 원문 */
const BOARD_ZONES_KO: { name: string; desc: string }[] = [
  {
    name: "기지 (Base)",
    desc: "내 유닛·도구를 사용해 대기시키는 안전 구역. 전투가 없고, 상대는 여기 아무것도 둘 수 없다. 전개한 룬(룬 구성)도 여기 모인다.",
  },
  {
    name: "전장 구역 (Battlefield Zone)",
    desc: "양쪽 플레이어가 공유하는 중앙. 여기 놓인 전장을 정복·점거해 점수를 얻는다. 1v1은 전장 2개(각자 덱의 전장 3장 중 1장씩 제공).",
  },
  {
    name: "전장 (Battlefield)",
    desc: "각각이 하나의 '위치'. 유닛을 기지↔전장으로 이동시켜 통제를 다툰다.",
  },
  {
    name: "뒷면 표시 구역",
    desc: "각 전장에 딸린 숨김 칸. 그 전장을 통제하는 쪽만 카드 1장을 뒷면으로 숨길 수 있고, 통제를 잃으면 사라진다.",
  },
  {
    name: "전설 구역",
    desc: "챔피언 전설을 놓는 자리. 게임 내내 고정 — 이동·제거되지 않는다.",
  },
];

/** 판 밖(Non-Board) 구역 — 한국어 원문 */
const OFF_BOARD_ZONES_KO: { name: string; desc: string }[] = [
  { name: "챔피언 구역", desc: "선발 챔피언이 시작하는 자리. 여기서 일반 카드처럼 사용한다." },
  { name: "주 덱 / 룬 덱", desc: "따로 셔플해 각자 자리에 뒷면으로 놓는다. 카드는 주 덱, 자원(룬)은 룬 덱에서." },
  { name: "손 (Hand)", desc: "뽑은 카드가 들어오는 곳. 나만 본다(비공개)." },
  { name: "폐기장", desc: "처치·버림·사용된 카드가 가는 곳. 플레이어별로 따로 둔다." },
  { name: "추방지 (Banishment)", desc: "추방 효과로 게임에서 빠진 카드. 폐기장보다 되돌리기 어렵다." },
  { name: "체인 (Chain)", desc: "사용한 카드·스킬이 해결을 기다리며 쌓이는 곳. 나중 것부터 해결." },
];

/** 6개 영역의 플레이 성향 — 한국어 원문 */
const DOMAIN_TRAITS_KO: Record<string, string> = {
  fury: "공격적·즉발. 빠른 유닛, 직접 피해, 위력 폭발. 짧게 끝내는 어그로.",
  calm: "성장·자원. 에너지 가속, 큰 유닛, 회복. 판을 키우는 장기전.",
  mind: "정보·카드 이득. 뽑기, 통찰/예측, 반응. 상대를 읽는 컨트롤.",
  body: "전투·거점. 이동, 정복, 방패. 전장을 몸으로 밀어붙이는 압박.",
  chaos: "변칙·확률. 무작위 효과, 자기 희생, 판을 흔드는 고위험 고수익.",
  order: "규율·군단. 토큰 생성, 광역 버프, 진형. 수로 밀어붙이는 물량.",
};

export const GUIDE_TOC = [
  { id: "goal", label: "게임 목표", labelEn: "Goal" },
  { id: "components", label: "준비물", labelEn: "What you need" },
  { id: "domains", label: "6개 영역", labelEn: "Domains" },
  { id: "zones", label: "게임판 구역", labelEn: "Board zones" },
  { id: "setup", label: "게임 준비", labelEn: "Setup" },
  { id: "turn", label: "턴 순서", labelEn: "Turn order" },
  { id: "resources", label: "자원", labelEn: "Resources" },
  { id: "combat", label: "이동·전투", labelEn: "Combat" },
  { id: "scoring", label: "점수", labelEn: "Scoring" },
  { id: "keywords", label: "자주 보는 키워드", labelEn: "Keywords" },
  { id: "tips", label: "첫 게임 팁", labelEn: "Tips" },
];

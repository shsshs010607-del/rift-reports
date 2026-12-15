import Image from "next/image";

import type { Card } from "@/lib/types/card";
import { CARD_DOMAINS } from "@/lib/constants";
import { artIsSideways } from "@/lib/cards/art";

const DOMAIN_COLOR = new Map(CARD_DOMAINS.map((d) => [d.slug, d.color]));

/**
 * 세로(portrait) 리프트바운드 카드 프레임 기준 영역 — 카드 높이/너비 대비 %.
 * 한글판 인쇄 이미지의 텍스트 위치를 참고해 잡았다. 카드마다 미세하게 다를 수 있음.
 */
const FRAME = {
  name: { top: "57.2%", height: "9.2%", insetL: "8.5%", insetR: "6%" },
  textbox: { top: "66.6%", bottom: "3.6%", inset: "7%" },
};

/**
 * 카드 아트를 렌더. `locale="ko"` + 대표(기본) 인쇄판이면 playriftbound 공식 한글 인쇄
 * 이미지(`localization.ko.imageUrl`)를 그대로 쓴다 — 실제 한글판 카드라 오버레이가 필요 없다.
 * 한글 이미지가 없는 카드(레거시 번역만 있는 경우)는 영문 이미지 위에 한글 이름·룰텍스트를
 * 얹는 폴백 오버레이로 대체한다.
 * - `printingId` 로 특정 변형 인쇄판의 이미지를 지정하면(모달 비교용) 항상 영문 원본 아트.
 * - 컨테이너 폭에 맞춰 폰트가 스케일된다(container query, 폴백 오버레이에서만 씀). 부모가 크기를 정한다.
 * - 전장(가로) 카드는 항상 7:5 프레임에 정방향 가로로 그린다(원본이 90도 돌아가 있으면 돌려서).
 */
export function LocalizedCard({
  card,
  locale = "ko",
  printingId,
  className,
  sizes = "320px",
  priority,
}: {
  card: Card;
  locale?: "ko" | "en";
  printingId?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /**
   * @deprecated 전장 카드는 이제 카드 방향(orientation)만 보고 자동으로 7:5 프레임을 쓴다.
   * 예전 호출부 호환용으로 이름만 남겨 둔다(값은 무시).
   */
  wideFrame?: boolean;
}) {
  const printing = printingId
    ? card.printings.find((p) => p.id === printingId)
    : card.printings.find((p) => p.isBase) ?? card.printings[0];
  const isBasePrinting = printing?.isBase ?? true;

  const ko = card.localization.ko;
  // 대표 인쇄판 + 한글 로케일이면 실제 한글 인쇄 이미지를 그대로. 없으면(레거시) 영문 아트로 폴백.
  const koImage = isBasePrinting && locale === "ko" ? ko?.imageUrl : undefined;
  const img = koImage ?? printing?.imageUrl ?? card.localization.en.imageUrl ?? card.imageUrl;
  // 폴백 오버레이는 "한글 이미지가 없고 + 기본 인쇄판 + 한글 로케일 + 번역 있음 + 세로" 일 때만
  const showOverlay = Boolean(
    !koImage && isBasePrinting && locale === "ko" && ko && card.orientation === "portrait" && img,
  );

  const banner =
    card.domains.length === 0
      ? "#39323b"
      : card.domains.length === 1
        ? (DOMAIN_COLOR.get(card.domains[0]) ?? "#39323b")
        : `linear-gradient(95deg, ${card.domains
            .map((d) => DOMAIN_COLOR.get(d) ?? "#777")
            .join(", ")})`;

  const isLandscape = card.orientation === "landscape";
  // 전장 카드인데 원본이 세로로 돌아가 있으면(1탄 KO·2탄 EN) 90도 돌려 그린다.
  const sideways = artIsSideways(card.orientation, img);

  return (
    <div
      className={`relative overflow-hidden rounded-[4.5%] bg-subcanvas ${isLandscape ? "aspect-[7/5]" : "aspect-[744/1039]"} ${className ?? ""}`}
      style={{ containerType: "inline-size" }}
    >
      {img ? (
        sideways ? (
          /**
           * 세로 원본(5:7)을 시계 방향으로 90도 돌려 7:5 프레임을 꽉 채운다.
           * 회전 뒤에도 프레임과 정확히 겹치도록, 회전 전 상자를 폭 5/7·높이 7/5 로 잡는다.
           */
          <span
            className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 rotate-90"
            style={{ width: "71.4286%", aspectRatio: "5 / 7" }}
          >
            <Image
              src={img}
              alt={card.localization.en.name}
              fill
              sizes={sizes}
              className="object-cover"
              priority={priority}
            />
          </span>
        ) : (
          <Image
            src={img}
            alt={card.localization.en.name}
            fill
            sizes={sizes}
            className="object-cover"
            priority={priority}
          />
        )
      ) : (
        <div className="grid h-full place-items-center p-4 text-center text-title-md text-ink-soft">
          {card.name}
        </div>
      )}

      {/* 가로(전장) 카드에 한글 인쇄 이미지가 없는 레거시 경우, 이름만 캡션으로 얹는다 (이미지 하단 가장자리) */}
      {!koImage && isLandscape && locale === "ko" && ko && img && (
        <span
          className="absolute inset-x-[7%] bottom-[25.5%] truncate rounded bg-black/72 px-2 py-1 text-center font-extrabold text-white"
          style={{ fontSize: "clamp(7px, 3.4cqw, 15px)" }}
        >
          {ko.name}
        </span>
      )}

      {showOverlay && ko && (
        <>
          <div
            className="absolute flex items-center"
            style={{
              top: FRAME.name.top,
              height: FRAME.name.height,
              left: FRAME.name.insetL,
              right: FRAME.name.insetR,
              background: banner,
              paddingInline: "2%",
            }}
          >
            <span
              className="w-full truncate font-extrabold leading-none text-white"
              style={{ fontSize: "clamp(8px, 4.6cqw, 30px)", textShadow: "0 1px 2px rgba(0,0,0,.45)" }}
            >
              {ko.name}
            </span>
          </div>

          <div
            className="absolute overflow-hidden"
            style={{
              top: FRAME.textbox.top,
              bottom: FRAME.textbox.bottom,
              left: FRAME.textbox.inset,
              right: FRAME.textbox.inset,
              background: "#f6f1e3",
              borderRadius: "1.5%",
              padding: "3% 3.5%",
            }}
          >
            <p
              className="whitespace-pre-line font-medium leading-snug text-[#2b2016]"
              style={{ fontSize: "clamp(5px, 2.9cqw, 15px)" }}
            >
              {renderRules(ko.text)}
            </p>
          </div>
        </>
      )}
    </div>
  );
}

/** `[키워드]` 는 굵게. 나머지는 그대로. */
function renderRules(text: string) {
  return text.split(/(\[[^\]]+\])/g).map((part, i) =>
    part.startsWith("[") && part.endsWith("]") ? (
      <strong key={i} className="font-bold text-[#1b6b3a]">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

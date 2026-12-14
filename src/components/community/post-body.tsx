import { Fragment } from "react";
import { DeckShowcase } from "@/components/community/deck-showcase";
import { CardInline, CardStrip } from "@/components/community/card-inline";

/**
 * 의존성 없는 마크다운-라이트 렌더러.
 * 지원: # ## ### 제목 · > 인용 · ``` 코드블록 · ```deck 덱 미리보기 · - / 1. 목록
 *       · **굵게** · [텍스트](url) · ![대체텍스트](url) 첨부 이미지 · [[카드명]] 카드 이미지 · 빈 줄 문단
 *
 * 카드·이미지는 한 줄에 두 개 이상 놓으면 가로 그리드로 깔린다(카드 3~4장 쇼케이스용).
 *   [[강압 흥정]] [[어림없다]] [[일단 한 대 맞아]]
 *   ![전장 사진](/img/a.jpg) ![전장 사진](/img/b.jpg)
 */
export function PostBody({ text }: { text: string }) {
  const lines = text
    .replace(/\r\n/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, "") // HTML 주석은 렌더 안 함 (내부 마커 등)
    .split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  const flushList = (items: string[], ordered: boolean) => {
    if (items.length === 0) return;
    const Tag = ordered ? "ol" : "ul";
    blocks.push(
      <Tag
        key={key++}
        className={`mt-4 space-y-1.5 pl-5 text-body-lg leading-[1.75] text-ink first:mt-0 ${
          ordered ? "list-decimal" : "list-disc"
        } marker:text-ink-soft/70`}
      >
        {items.map((it, n) => (
          <li key={n} className="pl-0.5">
            {inline(it)}
          </li>
        ))}
      </Tag>,
    );
  };

  while (i < lines.length) {
    const line = lines[i];

    // 코드블록
    if (line.trimStart().startsWith("```")) {
      const lang = line.trimStart().slice(3).trim().toLowerCase();
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) {
        buf.push(lines[i]);
        i++;
      }
      i++; // closing fence
      if (lang === "deck" && buf.join("").trim()) {
        blocks.push(<DeckShowcase key={key++} code={buf.join("\n").trim()} />);
        continue;
      }
      blocks.push(
        <pre
          key={key++}
          className="mt-5 overflow-x-auto rounded-md border border-line bg-subcanvas/60 p-3.5 text-[13px] leading-relaxed text-ink"
        >
          <code>{buf.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    // 제목 — 소제목은 큰 글씨 + 위 여백 + 얇은 구분선으로 위계를 준다.
    // 발행 규칙상 번호는 붙이지 않고, 과한 강조 대신 위계만 준다.
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      const lvl = h[1].length;
      if (lvl === 1) {
        blocks.push(
          <h2
            key={key++}
            className="mt-12 border-t border-line/70 pt-8 font-display text-headline-sm font-bold leading-[1.45] tracking-[-0.01em] text-ink first:mt-0 first:border-t-0 first:pt-0"
          >
            {inline(h[2])}
          </h2>,
        );
      } else if (lvl === 2) {
        blocks.push(
          <h3
            key={key++}
            className="mt-12 border-t border-line/70 pt-8 font-display text-headline-sm font-bold leading-[1.45] tracking-[-0.01em] text-ink first:mt-0 first:border-t-0 first:pt-0"
          >
            {inline(h[2])}
          </h3>,
        );
      } else {
        blocks.push(
          <h4 key={key++} className="mt-7 text-body-lg font-bold text-ink">
            {inline(h[2])}
          </h4>,
        );
      }
      i++;
      continue;
    }

    // 인용
    if (line.startsWith(">")) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) {
        buf.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote
          key={key++}
          className="mt-5 border-l-2 border-primary/50 bg-subcanvas/40 px-4 py-3 text-body-lg leading-[1.75] text-ink-soft [&>p+p]:mt-2"
        >
          {buf.map((b, n) => (
            <p key={n}>{inline(b)}</p>
          ))}
        </blockquote>,
      );
      continue;
    }

    // 목록
    const ul = line.match(/^\s*[-*]\s+(.*)$/);
    const ol = line.match(/^\s*\d+\.\s+(.*)$/);
    if (ul || ol) {
      const ordered = Boolean(ol);
      const items: string[] = [];
      while (i < lines.length) {
        const m = ordered
          ? lines[i].match(/^\s*\d+\.\s+(.*)$/)
          : lines[i].match(/^\s*[-*]\s+(.*)$/);
        if (!m) break;
        items.push(m[1]);
        i++;
      }
      flushList(items, ordered);
      continue;
    }

    // 구분선
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      blocks.push(<hr key={key++} className="mt-10 border-line/60" />);
      i++;
      continue;
    }

    // 표 — | a | b | \n | --- | ---: | \n | ... |  (구분선의 콜론으로 열 정렬)
    if (
      /^\s*\|.*\|\s*$/.test(line) &&
      i + 1 < lines.length &&
      /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])
    ) {
      const cells = (row: string) =>
        row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(line);
      const aligns = cells(lines[i + 1]).map((sep) => {
        const left = sep.startsWith(":");
        const right = sep.endsWith(":");
        if (left && right) return "center" as const;
        if (right) return "right" as const;
        return "left" as const;
      });
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
        rows.push(cells(lines[i]));
        i++;
      }
      const headEmpty = head.every((cell) => cell === "");
      const alignClass = (n: number) =>
        aligns[n] === "right"
          ? "text-right tabular-nums"
          : aligns[n] === "center"
            ? "text-center"
            : "text-left";

      blocks.push(
        <div key={key++} className="-mx-4 mt-6 overflow-x-auto border-y border-line sm:mx-0 sm:rounded-md sm:border">
          <table className="w-full min-w-[420px] border-collapse text-[13.5px] leading-[1.6]">
            {!headEmpty && (
              <thead>
                <tr className="bg-subcanvas/60">
                  {head.map((cell, n) => (
                    <th
                      key={n}
                      className={`border-b border-line px-3 py-2 font-bold text-ink ${alignClass(n)}`}
                    >
                      {inline(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {rows.map((r, rn) => (
                <tr key={rn} className="border-b border-line/50 last:border-b-0 odd:bg-transparent even:bg-subcanvas/25">
                  {r.map((cell, cn) => (
                    <td
                      key={cn}
                      className={`px-3 py-2 align-top ${alignClass(cn)} ${
                        cn === 0 ? "font-semibold text-ink" : "text-ink-soft"
                      }`}
                    >
                      {inline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // 카드·이미지만 있는 줄 — 한 장이면 크게, 두 장 이상이면 가로 그리드
    if (isMediaLine(line)) {
      const tokens = line.trim().match(/\[\[[^\]]+\]\]|!\[[^\]]*\]\([^)]+\)/g) ?? [];
      const cards: string[] = [];
      const images: { src: string; alt: string }[] = [];
      for (const t of tokens) {
        const cardRef = t.match(/^\[\[([^\]]+)\]\]$/);
        if (cardRef) {
          cards.push(cardRef[1].trim());
          continue;
        }
        const image = t.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        if (image) {
          const src = safeImage(image[2]);
          if (src) images.push({ src, alt: image[1] });
        }
      }
      if (cards.length === 1 && images.length === 0) {
        blocks.push(
          <div key={key++} className="mt-6 flex justify-start">
            <div className="w-[164px] max-w-[45%]">
              <CardInline name={cards[0]} />
            </div>
          </div>,
        );
        i++;
        continue;
      }
      if (cards.length > 0) {
        blocks.push(<CardStrip key={key++} names={cards} />);
      }
      if (images.length === 1) {
        blocks.push(
          <figure key={key++} className="mt-6">
            {/* eslint-disable-next-line @next/next/no-img-element -- 외부/업로드 이미지 URL */}
            <img
              src={images[0].src}
              alt={images[0].alt}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="block w-full rounded-md border border-line bg-subcanvas"
            />
            {images[0].alt && (
              <figcaption className="mt-2 text-[12px] leading-[1.5] text-ink-soft">{images[0].alt}</figcaption>
            )}
          </figure>,
        );
      } else if (images.length > 1) {
        blocks.push(
          <div key={key++} className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {images.map((img, n) => (
              <figure key={n} className="overflow-hidden rounded-md border border-line bg-subcanvas">
                {/* eslint-disable-next-line @next/next/no-img-element -- 외부/업로드 이미지 URL */}
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="block aspect-[4/3] w-full object-cover"
                />
                {img.alt && (
                  <figcaption className="border-t border-line/70 px-2 py-1.5 text-[11px] leading-[1.45] text-ink-soft">
                    {img.alt}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>,
        );
      }
      i++;
      continue;
    }

    // 빈 줄
    if (line.trim() === "") {
      i++;
      continue;
    }

    // 문단 (연속 텍스트 줄 묶기)
    const buf: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,3}\s|>|\s*[-*]\s|\s*\d+\.\s|```|\s*\|)/.test(lines[i]) &&
      !/^\s*(-{3,}|\*{3,})\s*$/.test(lines[i]) &&
      !isMediaLine(lines[i])
    ) {
      buf.push(lines[i]);
      i++;
    }
    blocks.push(
      <p
        key={key++}
        className="mt-5 whitespace-pre-line text-body-lg leading-[1.85] tracking-[-0.01em] text-ink first:mt-0"
      >
        {inline(buf.join("\n"))}
      </p>,
    );
  }

  return <div className="text-ink">{blocks}</div>;
}

/** `[[카드]]`·`![이미지](url)` 만으로 이루어진 줄인지 (카드/이미지 블록 판별용) */
function isMediaLine(s: string): boolean {
  const t = s.trim();
  if (!t) return false;
  if (!/\[\[[^\]]+\]\]|!\[[^\]]*\]\([^)]+\)/.test(t)) return false;
  const rest = t
    .replace(/\[\[[^\]]+\]\]/g, "")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/[\s|]+/g, "");
  return rest === "";
}

/** 링크는 http(s)·mailto·사이트 내부 경로만, 이미지는 https·업로드 경로만 허용 — javascript:/data: 등 차단. */
const safeLink = (u: string) => (/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(u.trim()) ? u.trim() : null);
const safeImage = (u: string) => (/^(https:\/\/|\/(?!\/))/i.test(u.trim()) ? u.trim() : null);

/** **굵게** · [텍스트](url) · ![대체택스트](url) · [[카드명]] 인라인 처리 */
function inline(s: string): React.ReactNode {
  const parts = s.split(
    /(\[\[[^\]]+\]\]|\*\*[^*]+\*\*|!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\))/g,
  );
  return parts.map((part, i) => {
    const cardRef = part.match(/^\[\[([^\]]+)\]\]$/);
    if (cardRef) return <CardInline key={i} name={cardRef[1].trim()} display="inline" />;
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const image = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (image) {
      const src = safeImage(image[2]);
      if (!src) return <Fragment key={i}>{part}</Fragment>;
      return (
        // eslint-disable-next-line @next/next/no-img-element -- 외부/업로드 이미지 URL, 도메인 사전 등록 불필요
        <img
          key={i}
          src={src}
          loading="lazy"
          referrerPolicy="no-referrer"
          alt={image[1]}
          className="my-3 block w-full rounded-md border border-line bg-subcanvas"
        />
      );
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const href = safeLink(link[2]);
      if (!href) return <Fragment key={i}>{link[1]}</Fragment>;
      const external = /^https?:\/\//i.test(href);
      return (
        <a
          key={i}
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow ugc" } : {})}
          className="text-primary-strong underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
        >
          {link[1]}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

import { Fragment } from "react";
import { DeckShowcase } from "@/components/community/deck-showcase";
import { CardInline } from "@/components/community/card-inline";

/**
 * 의존성 없는 마크다운-라이트 렌더러.
 * 지원: # ## ### 제목 · > 인용 · ``` 코드블록 · ```deck 덱 미리보기 · - / 1. 목록
 *       · **굵게** · [텍스트](url) · ![대체텍스트](url) 첨부 이미지 · [[카드명]] 카드 이미지 · 빈 줄 문단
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
        className={`my-2 ${ordered ? "list-decimal" : "list-disc"} space-y-1 pl-5 text-body-md leading-relaxed text-ink-soft`}
      >
        {items.map((it, n) => (
          <li key={n}>{inline(it)}</li>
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
          className="my-3 overflow-x-auto rounded-xl border border-line/70 bg-subcanvas/60 p-3.5 text-[13px] leading-relaxed text-ink"
        >
          <code>{buf.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    // 제목 — ## 소제목은 본문과 확실히 구분되게(큰 글씨 + 위 여백 + 얇은 구분선).
    // 발행 규칙상 번호는 붙이지 않고, 과한 강조 대신 위계만 준다.
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      const lvl = h[1].length;
      if (lvl === 1) {
        blocks.push(
          <h2
            key={key++}
            className="mb-3 mt-8 font-display text-title-lg font-bold leading-snug text-ink first:mt-0"
          >
            {inline(h[2])}
          </h2>,
        );
      } else if (lvl === 2) {
        blocks.push(
          <h3
            key={key++}
            className="mb-2 mt-8 border-t border-line/70 pt-6 font-display text-title-md font-bold leading-snug text-ink first:mt-0 first:border-t-0 first:pt-0"
          >
            {inline(h[2])}
          </h3>,
        );
      } else {
        blocks.push(
          <h4 key={key++} className="mb-1.5 mt-5 text-body-lg font-bold text-ink">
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
          className="my-3 border-l-4 border-primary/40 bg-primary/[0.04] px-3.5 py-2 text-body-md leading-relaxed text-ink-soft"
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
      blocks.push(<hr key={key++} className="my-5 border-line/60" />);
      i++;
      continue;
    }

    // 표 — | a | b | \n | --- | --- | \n | ... |
    if (
      /^\s*\|.*\|\s*$/.test(line) &&
      i + 1 < lines.length &&
      /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])
    ) {
      const cells = (row: string) =>
        row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
        rows.push(cells(lines[i]));
        i++;
      }
      const headEmpty = head.every((h) => h === "");
      blocks.push(
        <div key={key++} className="my-3 overflow-x-auto">
          <table className="w-full border-collapse text-body-md">
            {!headEmpty && (
              <thead>
                <tr>
                  {head.map((h, n) => (
                    <th
                      key={n}
                      className="border-b-2 border-line bg-subcanvas/50 px-3 py-1.5 text-left font-bold text-ink"
                    >
                      {inline(h)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {rows.map((r, rn) => (
                <tr key={rn} className="border-b border-line/40">
                  {r.map((cell, cn) => (
                    <td
                      key={cn}
                      className={cn === 0 ? "px-3 py-1.5 font-semibold text-ink" : "px-3 py-1.5 text-ink-soft"}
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
      !/^\s*(-{3,}|\*{3,})\s*$/.test(lines[i])
    ) {
      buf.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={key++} className="my-2 whitespace-pre-line text-body-md leading-relaxed text-ink">
        {inline(buf.join("\n"))}
      </p>,
    );
  }

  return <div className="text-ink">{blocks}</div>;
}

/** 링크는 http(s)·mailto·사이트 내부 경로만, 이미지는 https·업로드 경로만 허용 — javascript:/data: 등 차단. */
const safeLink = (u: string) => (/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(u.trim()) ? u.trim() : null);
const safeImage = (u: string) => (/^(https:\/\/|\/(?!\/))/i.test(u.trim()) ? u.trim() : null);

/** **굵게** · [텍스트](url) · ![대체텍스트](url) · [[카드명]] 인라인 처리 */
function inline(s: string): React.ReactNode {
  const parts = s.split(
    /(\[\[[^\]]+\]\]|\*\*[^*]+\*\*|!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\))/g,
  );
  return parts.map((part, i) => {
    const cardRef = part.match(/^\[\[([^\]]+)\]\]$/);
    if (cardRef) return <CardInline key={i} name={cardRef[1].trim()} />;
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-ink">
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
          className="my-2 block max-w-full rounded-xl border border-line shadow-xs"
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
          className="text-primary-strong underline"
        >
          {link[1]}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

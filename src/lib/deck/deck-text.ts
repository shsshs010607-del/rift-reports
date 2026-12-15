import type { Card } from "@/lib/types/card";
import type { ResolvedDeck } from "@/lib/types/deck";

/**
 * 덱 ↔ 사람이 읽는 텍스트 디코드/인코드 (커뮤니티에 붙여넣기 / 다른 툴과 공유용).
 *
 * 전설: 이름
 * 챔피언: 이름
 * 전장:
 * 1 이름
 * 룬:
 * 6 이름
 * 주 덱:
 * 3 이름
 */

// 예전 표기(레전드/메인덱 등)도 그대로 인식 — 기존에 공유된 덱 코드 호환용.
const HEAD = {
  legend: ["전설", "레전드", "legend"],
  champion: ["챔피언", "champion"],
  battlefield: ["전장", "battlefield", "battlefields"],
  rune: ["룬", "rune", "runes"],
  main: ["주 덱", "주덱", "메인덱", "메인 덱", "deck", "main deck", "maindeck"],
  side: ["사이드덱", "사이드 덱", "사이드", "sideboard", "side"],
};

export type TextSection = "battlefield" | "rune" | "main" | "side";

export interface ParsedDecklist {
  name: string | null;
  legendName: string | null;
  championName: string | null;
  lines: { section: TextSection; qty: number; name: string }[];
}

export function formatDecklist(rd: ResolvedDeck): string {
  const lines: string[] = [];
  if (rd.name) lines.push(`# ${rd.name}`, "");
  if (rd.legend) lines.push(`전설: ${rd.legend.name}`);
  if (rd.champion) lines.push(`챔피언: ${rd.champion.name}`);
  for (const [key, label] of [
    ["battlefield", "전장"],
    ["rune", "룬"],
    ["main", "주 덱"],
  ] as const) {
    const sec = rd.sections[key];
    if (sec.length === 0) continue;
    lines.push("", `${label}:`);
    for (const e of sec) lines.push(`${e.qty} ${e.card.name}`);
  }
  if (rd.side.length > 0) {
    lines.push("", "사이드덱:");
    for (const e of rd.side) lines.push(`${e.qty} ${e.card.name}`);
  }
  return lines.join("\n");
}

function matchHead(line: string): keyof typeof HEAD | null {
  const low = line.toLowerCase().replace(/[:：].*$/, "").trim();
  for (const [key, aliases] of Object.entries(HEAD))
    if (aliases.includes(low)) return key as keyof typeof HEAD;
  return null;
}

export function parseDecklist(text: string): ParsedDecklist {
  const out: ParsedDecklist = { name: null, legendName: null, championName: null, lines: [] };
  let section: TextSection = "main";
  // 리프트아틀라스 형식은 "Legend:" / "Champion:" 줄 다음에 "1 이름" 이 온다.
  // 그 한 줄은 덱 구성이 아니라 전설·챔피언으로 받는다.
  let pending: "legendName" | "championName" | null = null;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#")) {
      if (!out.name) out.name = line.replace(/^#+\s*/, "").slice(0, 60) || null;
      continue;
    }

    // "전설: 이름" / "챔피언: 이름" (예전 "레전드:" 표기도 인식)
    const inline = line.match(/^(전설|레전드|챔피언|legend|champion)\s*[:：]\s*(.+)$/i);
    if (inline) {
      const name = inline[2].trim();
      if (/전설|레전드|legend/i.test(inline[1])) out.legendName = name;
      else out.championName = name;
      pending = null;
      continue;
    }

    const head = matchHead(line);
    if (head) {
      if (head === "legend" || head === "champion") {
        section = "main";
        pending = head === "legend" ? "legendName" : "championName";
      } else {
        section = head;
        pending = null;
      }
      continue;
    }

    // "Legend:" 다음 줄의 "1 이름" — 수량 표기는 떼고 이름만 쓴다.
    if (pending) {
      const name = line.replace(/^\d{1,2}\s*x?\s+/i, "").trim();
      if (name) out[pending] = name;
      pending = null;
      continue;
    }

    // "3 카드 이름" / "3x 카드 이름" / "3 x 카드 이름"
    const m = line.match(/^(\d{1,2})\s*x?\s+(.+)$/i);
    if (m) {
      out.lines.push({
        section,
        // 룬은 한 이름으로 12장까지 들어간다 — 9장으로 자르면 룬 합계가 어긋난다.
        qty: Math.max(1, Math.min(12, Number(m[1]))),
        name: m[2].trim(),
      });
    } else {
      out.lines.push({ section, qty: 1, name: line });
    }
  }
  return out;
}

/** 덱리스트에 쓰는 카드 이름의 언어. */
export type DecklistLang = "ko" | "en";

/**
 * 이름 한 언어 표기로 다듬기.
 *
 * - 한글: 카드 DB 의 공식 한글명 그대로.
 * - 영문: 리프트아틀라스 임포터가 읽는 표기. 이 사이트 DB 는 "Draven - Glorious
 *   Executioner" 처럼 하이픈을 쓰는데 임포터 표기는 쉼표라서 바꿔 주고, 입문자 덱
 *   카드에 붙는 "(Starter)" 꼬리표는 임포트 때 이름이 안 맞으므로 뗀다.
 */
export function decklistName(name: string, lang: DecklistLang): string {
  const trimmed = name.trim();
  if (lang === "ko") return trimmed;
  return trimmed
    .replace(/\s*\((Starter|입문자)\)\s*$/i, "")
    .replace(/\s+[-–]\s+/g, ", ")
    .trim();
}

/** 카드 → 덱리스트에 쓸 이름(고른 언어). */
export function cardDecklistName(
  card: Pick<Card, "name" | "localization">,
  lang: DecklistLang,
): string {
  const name =
    lang === "en"
      ? (card.localization?.en?.name ?? card.name)
      : (card.localization?.ko?.name ?? card.name);
  return decklistName(name, lang);
}

/**
 * 리프트아틀라스(play.riftatlas.com) Import Deck 과 이 사이트 임포터가 같이 읽는
 * 붙여넣기용 텍스트. 섹션 이름은 두 임포터가 공통으로 아는 영문 표기를 쓰고,
 * 카드 이름만 호출부에서 언어별로 바꿔 넣는다.
 *
 * Legend:
 * 1 Draven, Glorious Executioner
 *
 * Champion:
 * 1 Draven, Showboat
 *
 * MainDeck:
 * 3 Spinning Axe
 * ...
 * Battlefields:
 * 1 Zaun Warrens
 * Runes:
 * 6 Fury Rune
 * Sideboard:
 * 1 Beast Below
 */
export function formatDecklistImport(input: {
  legend: string | null;
  champion: string | null;
  main: { name: string; qty: number }[];
  battlefields: { name: string; qty: number }[];
  runes: { name: string; qty: number }[];
  side: { name: string; qty: number }[];
}): string {
  const out: string[] = [];
  if (input.legend) out.push("Legend:", `1 ${input.legend}`, "");
  if (input.champion) out.push("Champion:", `1 ${input.champion}`, "");
  const section = (label: string, rows: { name: string; qty: number }[]) => {
    if (rows.length === 0) return;
    out.push(`${label}:`);
    for (const r of rows) out.push(`${r.qty} ${r.name}`);
    out.push("");
  };
  section("MainDeck", input.main);
  section("Battlefields", input.battlefields);
  section("Runes", input.runes);
  section("Sideboard", input.side);
  return `${out.join("\n").trim()}\n`;
}

/**
 * 해석이 끝난 덱 → 복사용 덱리스트. 리포트·시뮬레이터·메타 덱이 모두 이 한 곳을 거친다.
 * 존 이름은 임포터 공통 영문 표기, 카드 이름만 고른 언어로 바꾼다.
 */
export function formatResolvedDecklist(rd: ResolvedDeck, lang: DecklistLang): string {
  const rows = (list: { card: Card; qty: number }[]) =>
    list.map((e) => ({ name: cardDecklistName(e.card, lang), qty: e.qty }));
  return formatDecklistImport({
    legend: rd.legend ? cardDecklistName(rd.legend, lang) : null,
    champion: rd.champion ? cardDecklistName(rd.champion, lang) : null,
    main: rows(rd.sections.main),
    battlefields: rows(rd.sections.battlefield),
    runes: rows(rd.sections.rune),
    side: rows(rd.side),
  });
}

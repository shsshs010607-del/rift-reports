import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * 영문 카드/프린트명 → 한글 표시명.
 *
 * 지금은 **라이엇 공식 한글 카드명**만 쓴다. `data/cards.json`(playriftbound 공식 갤러리
 * 스냅샷, `npm run sync:cards`)의 en/ko 짝에서 이름을 만들고, 매칭 실패 시 원문을 그대로
 * 돌려준다. 예전의 리프트나루 번역(data/cards-ko.json)은 공식명과 어긋나서 걷어냈다.
 *
 * JustTCG 는 카드명을 "Yasuo, Remorseful" 처럼 쉼표로 주기도 해서, 키를 " - "와 ", " 두 형태로
 * 넣어 둔다(조회 시 둘 다 시도).
 */

type RawCard = {
  id: string;
  name?: string;
  subtitle?: string;
  tags?: { tags?: string[] };
  cardType?: { type?: { id: string }[]; superType?: { id: string }[] };
};

let KO: Map<string, string> | null = null;

const isHangul = (s: string | null | undefined) => !!s && /[가-힣]/.test(s);

/** 앞뒤 공백·대소문자만 맞춘 조회 키. */
const keyOf = (s: string) => s.trim().toLowerCase();
/** "이름 - 칭호" 를 "이름 - 칭호" / "이름, 칭호" 두 키로. */
const addKeys = (map: Map<string, string>, en: string, ko: string) => {
  map.set(keyOf(en), ko);
  map.set(keyOf(en.replace(" - ", ", ")), ko);
};

/** 스냅샷에서 영문 full name → 공식 한글 full name 맵을 만든다. */
function buildMap(): Map<string, string> {
  const map = new Map<string, string>();
  const basePairs: [string, string][] = [];
  let snapshot: { en?: RawCard[]; ko?: RawCard[] };
  try {
    snapshot = JSON.parse(
      readFileSync(path.join(process.cwd(), "data", "cards.json"), "utf8"),
    ) as { en?: RawCard[]; ko?: RawCard[] };
  } catch {
    return map;
  }
  const en = snapshot.en ?? [];
  const koById = new Map((snapshot.ko ?? []).map((c) => [c.id, c]));

  // 레전드는 name 이 칭호뿐이라 챔피언 태그(tags[0])의 한글명이 따로 필요하다.
  const championKo = new Map<string, string>();
  for (const c of en) {
    const isChampionUnit = (c.cardType?.superType ?? []).some((t) => t.id === "champion");
    const tag = c.tags?.tags?.[0];
    const koName = koById.get(c.id)?.name;
    if (!isChampionUnit || !tag || !koName || !isHangul(koName) || championKo.has(tag)) continue;
    championKo.set(tag, koName);
  }

  for (const c of en) {
    const koRaw = koById.get(c.id);
    if (!koRaw) continue;
    const isLegend = (c.cardType?.type ?? []).some((t) => t.id === "legend");
    const tag = c.tags?.tags?.[0];

    let enName = c.name?.trim();
    let koName = koRaw.name?.trim();
    if (!enName || !koName) continue;

    if (isLegend && tag) {
      enName = `${tag} - ${c.name?.trim() ?? tag}`;
      const tagKo = championKo.get(tag);
      koName = tagKo ? `${tagKo} - ${koRaw.name?.trim() ?? tagKo}` : (koRaw.name?.trim() ?? "");
    } else if (c.subtitle) {
      enName = `${enName} - ${c.subtitle}`;
      const subKo = koRaw.subtitle?.trim();
      if (subKo && isHangul(subKo)) koName = `${koName} - ${subKo}`;
    }

    if (!isHangul(koName)) continue;
    addKeys(map, enName, koName);

    // 시세 데이터의 print.name 은 부제 없는 기본 이름("Super Mega Death Rocket!")으로
    // 오는 경우가 많다. 부제까지 붙인 키만 있으면 한글명 매칭에 실패해 영문이 그대로
    // 노출되므로, 기본 이름 키도 함께 넣어 둔다. 같은 기본 이름이 여러 장이면
    // 어느 쪽인지 알 수 없으니 넣지 않는다.
    if (c.subtitle && c.name?.trim() && koRaw.name?.trim()) {
      basePairs.push([c.name.trim(), koRaw.name.trim()]);
    }
  }

  const baseCount = new Map<string, number>();
  for (const [base] of basePairs) baseCount.set(keyOf(base), (baseCount.get(keyOf(base)) ?? 0) + 1);
  for (const [base, ko] of basePairs) {
    const k = keyOf(base);
    if (baseCount.get(k) === 1 && !map.has(k) && isHangul(ko)) map.set(k, ko);
  }

  return map;
}

function koMap(): Map<string, string> {
  if (!KO) KO = buildMap();
  return KO;
}

/** 프린트명 꼬리표 (Signature) 등 → 한글 라벨. */
const TREATMENT_KO: Record<string, string> = {
  signature: "시그니처",
  overnumbered: "오버넘버드",
  "alternate art": "얼터네이트 아트",
  "alt art": "얼터네이트 아트",
  showcase: "쇼케이스",
  promo: "프로모",
  foil: "포일",
  "full art": "풀 아트",
};

function splitTreatment(name: string): [string, string | null] {
  const m = name.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (m) return [m[1].trim(), m[2].trim()];
  return [name.trim(), null];
}

/** 한 개의 영문명을 한글 표시명으로. 실패 시 원문 반환. */
export function koCardName(enName: string | null | undefined): string {
  if (!enName) return "";
  const map = koMap();
  const [base, treatment] = splitTreatment(enName);
  const hit = map.get(keyOf(base));
  if (!hit) return enName;
  if (treatment) {
    const t = TREATMENT_KO[treatment.toLowerCase()] ?? treatment;
    return `${hit} (${t})`;
  }
  return hit;
}

/** print(.name / .name_en) 을 받아 한글명을 붙인다. */
export function withKoName<T extends { name: string; name_en?: string | null } | null>(
  print: T,
): T & { ko_name?: string } {
  if (!print) return print as T & { ko_name?: string };
  const ko = koCardName(print.name_en ?? print.name);
  return { ...print, ko_name: ko };
}

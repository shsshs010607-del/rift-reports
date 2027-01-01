/**
 * /events 검색·지역 필터 공통 유틸.
 *
 * 화면(EventsExplorer)과 서버(관심 조건 알림 매칭: events-alerts-server)가 같은 규칙을
 * 쓰도록 순수 함수만 둔다 — 브라우저/서버 어디서든 import 가능.
 *
 * 지원
 *  - 지역 정규화: 서울특별시/서울시/서울 → 서울, 경기도 → 경기, 마포구 → 마포
 *  - 권역·랜드마크 별칭: 홍대→마포, 신도림→영등포·구로, 건대→광진, 역삼→강남 …
 *    (2027-01-01 라이브 /api/events 246건의 실제 area·store 조합을 기준으로 작성)
 *  - 다중 키워드 AND(공백 분리), 공백·대소문자 무시
 *  - 한국어 초성 검색: ㄹㄹㄷㅇㅅ → 롤링다이스, ㄷㅈㄷㅇㅅ → 던전다이스
 */
import { eventKind, type EventKind, type RiftEvent } from "./events";

export type EventsTab = "store" | "nexus" | "all";

export type EventFilter = {
  tab: EventsTab;
  /** 시/도. 빈 문자열이면 전국 */
  sido: string;
  /** 세부 지역(area 원문, 예: "서울 마포구"). 빈 문자열이면 시/도 전체 */
  area: string;
  /** 검색어. 빈 문자열이면 검색 없음 */
  q: string;
};

export type SearchEvent = Pick<
  RiftEvent,
  | "id"
  | "date"
  | "time"
  | "startsAt"
  | "store"
  | "storeRaw"
  | "storeId"
  | "area"
  | "sido"
  | "region"
  | "title"
  | "kind"
  | "officialType"
  | "fee"
  | "status"
  | "lottery"
  | "onsite"
  | "bye"
  | "note"
>;

/** 시/도 표기 통일 (정규화된 토큰 기준). */
const SIDO_CANON: Record<string, string> = {
  서울특별시: "서울",
  서울시: "서울",
  부산광역시: "부산",
  대구광역시: "대구",
  인천광역시: "인천",
  광주광역시: "광주",
  대전광역시: "대전",
  울산광역시: "울산",
  세종특별자치시: "세종",
  세종시: "세종",
  경기도: "경기",
  강원도: "강원",
  강원특별자치도: "강원",
  충청북도: "충북",
  충청남도: "충남",
  전라북도: "전북",
  전북특별자치도: "전북",
  전라남도: "전남",
  경상북도: "경북",
  경상남도: "경남",
  제주도: "제주",
  제주특별자치도: "제주",
};

const ADMIN_SUFFIX_RE = /(특별자치시|특별자치도|특별시|광역시|시|군|구|도)$/;

/**
 * 검색어 → 지역/별칭 확장표. 키와 값 모두 normToken(공백·기호 제거, 소문자) 기준.
 * 값은 이벤트 검색 문서(매장·지역·제목·유형…)에 그대로 부분 문자열로 매칭된다.
 */
const ALIASES: Record<string, string[]> = {
  // ── 서울 권역 (실제 area 기준: 마포·강남·관악·동작·광진·성북·영등포·송파·강동·노원·은평·중랑) ──
  홍대: ["마포"],
  합정: ["마포"],
  상수: ["마포"],
  신촌: ["서대문"],
  역삼: ["강남"],
  선릉: ["강남", "삼성"],
  삼성: ["강남"],
  도곡: ["강남"],
  대치: ["강남"],
  신림: ["관악"],
  봉천: ["관악"],
  이수: ["동작"],
  사당: ["동작"],
  노량진: ["동작"],
  당산: ["영등포"],
  신도림: ["영등포", "구로"],
  건대: ["광진"],
  성신여대: ["성북"],
  고대: ["성북"],
  안암: ["성북"],
  잠실: ["송파"],
  천호: ["강동"],
  노원: ["노원"],
  은평: ["은평"],
  연신내: ["은평"],
  중랑: ["중랑"],
  // ── 경기·인천 ──
  서현: ["성남"],
  야탑: ["성남"],
  판교: ["성남"],
  분당: ["성남"],
  구래: ["김포"],
  일산: ["고양"],
  역곡: ["부천"],
  팽성: ["평택"],
  송탄: ["평택"],
  주안: ["미추홀"],
  부평: ["부평"],
  // ── 지방 ──
  서면: ["부산진"],
  동래: ["동래"],
  동성로: ["대구중구"],
  // ── 넓은 권역 ──
  수도권: ["서울", "경기", "인천"],
  호남: ["광주", "전북", "전남"],
  영남: ["부산", "대구", "울산", "경남"],
  충청: ["대전", "충북", "충남"],
  // ── 대회 유형·매장 줄임말 ──
  넥나: ["넥서스나이트"],
  스예: ["스토어예선"],
  롤다: ["롤링다이스"],
  카냥: ["카드냥"],
  던다: ["던전다이스"],
};

const KIND_WORDS: Record<EventKind, string> = {
  store_qualifier: "스토어예선 storequalifier 예선 qualifier",
  nexus_night: "넥서스나이트 nexusnight",
  learn: "강습회 학습 초심자 캐주얼 learntoplay",
  skirmish: "소환사난전 skirmish",
  other: "이벤트 event",
};

const CHOSEONG = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const CHOSEONG_ONLY_RE = /^[\u3131-\u314e]+$/;

/** NFKC + 소문자 + 공백·기호 제거. */
export function normToken(raw: string): string {
  return (raw ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^0-9a-z가-힣ㄱ-ㅎ]/g, "");
}

/** 단어 하나를 지역 표기에 맞게 정리: 서울특별시→서울, 마포구→마포, 평택시→평택 */
function canonicalWord(norm: string): string {
  const canon = SIDO_CANON[norm];
  if (canon) return canon;
  if (norm.length >= 3) {
    const stripped = norm.replace(ADMIN_SUFFIX_RE, "");
    if (stripped.length >= 2) return SIDO_CANON[stripped] ?? stripped;
  }
  return norm;
}

export type EventSearchDoc = {
  /** 이벤트에서 뽑은 검색용 문자열 조각들(공백 제거·소문자). 부분 문자열로 매칭한다. */
  variants: string[];
  /** 한글 음절의 초성만 이어 붙인 문자열. 초성 검색에만 쓴다. */
  choseong: string;
};

function toChoseong(text: string): string {
  let out = "";
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      out += CHOSEONG[Math.floor((code - 0xac00) / 588)];
    }
  }
  return out;
}

export function buildSearchDoc(e: SearchEvent): EventSearchDoc {
  const kind = eventKind(e);
  const parts: string[] = [
    e.store,
    e.storeRaw,
    e.area,
    e.sido,
    e.title,
    e.fee,
    e.note ?? "",
    KIND_WORDS[kind] ?? "",
  ];

  // 권역은 사건을 넓히는 용도로만(수도권 = 서울·경기·인천).
  // region 원문("경기·인천")을 넣으면 "인천" 검색이 경기 매장까지 잡히므로 넣지 않는다.
  if (e.region === "서울" || e.region === "경기·인천") parts.push("수도권");
  else parts.push("지방");

  if (e.status === "full") parts.push("정원마감 마감 full");
  else if (e.status === "closed") parts.push("마감 closed");
  else if (e.status === "onsite") parts.push("현장접수 onsite");
  if (e.lottery) parts.push("추첨 lottery");
  if (e.bye) parts.push("부전승 bye");

  const variants = new Set<string>();
  const choseongParts: string[] = [];

  for (const part of parts) {
    if (!part) continue;
    const tokens = part.normalize("NFKC").split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;

    const rawCompact = tokens.map(normToken).join("");
    if (rawCompact) variants.add(rawCompact);

    const canonCompact = tokens.map((t) => canonicalWord(normToken(t))).join("");
    if (canonCompact) variants.add(canonCompact);

    const cs = tokens.map((t) => toChoseong(t)).join("");
    if (cs) choseongParts.push(cs);
  }

  return { variants: [...variants], choseong: choseongParts.join("") };
}

export type QueryToken =
  | { kind: "choseong"; value: string }
  | { kind: "text"; candidates: string[] };

/** 검색어를 공백 단위 토큰으로 쪼개고(최대 8개, AND), 별칭·지역 정규화를 붙인다. */
export function parseQuery(q: string): QueryToken[] {
  const out: QueryToken[] = [];
  // 초성은 호환용 자모(U+3131~U+314E) 그대로 받아야 한다 — NFKC 를 걸으면 자모가 분해된다.
  const rawTokens = (q ?? "").trim().split(/\s+/).filter(Boolean);
  for (const raw of rawTokens.slice(0, 8)) {
    if (CHOSEONG_ONLY_RE.test(raw) && raw.length <= 12) {
      out.push({ kind: "choseong", value: raw });
      continue;
    }
    const base = normToken(raw);
    if (!base) continue;
    const candidates = new Set<string>();
    candidates.add(base);
    const canon = canonicalWord(base);
    candidates.add(canon);
    for (const key of [base, canon]) {
      const expanded = ALIASES[key];
      if (expanded) for (const t of expanded) candidates.add(normToken(t));
    }
    out.push({ kind: "text", candidates: [...candidates].filter(Boolean) });
  }
  return out;
}

export function docMatches(doc: EventSearchDoc, tokens: QueryToken[]): boolean {
  for (const t of tokens) {
    if (t.kind === "choseong") {
      if (!doc.choseong.includes(t.value)) return false;
    } else {
      let hit = false;
      for (const c of t.candidates) {
        if (doc.variants.some((v) => v.includes(c))) {
          hit = true;
          break;
        }
      }
      if (!hit) return false;
    }
  }
  return true;
}

/** 탭이 이 이벤트 유형을 포함하는지. store=스토어 예선, nexus=넥서스 나이트, all=전체. */
export function inTab(e: SearchEvent, tab: EventsTab): boolean {
  if (tab === "all") return true;
  const kind = eventKind(e);
  return tab === "store" ? kind === "store_qualifier" : kind === "nexus_night";
}

/** 원문 검색어가 이 이벤트에 맞는지 (편의 함수). */
export function matchesQuery(e: SearchEvent, q: string, doc?: EventSearchDoc): boolean {
  if (!q.trim()) return true;
  return docMatches(doc ?? buildSearchDoc(e), parseQuery(q));
}

export function matchesFilter(
  e: SearchEvent,
  f: EventFilter,
  doc?: EventSearchDoc,
  tokens?: QueryToken[],
): boolean {
  if (!inTab(e, f.tab)) return false;
  if (f.sido && e.sido !== f.sido) return false;
  if (f.area && e.area !== f.area) return false;
  if (f.q.trim()) {
    const tk = tokens ?? parseQuery(f.q);
    if (!docMatches(doc ?? buildSearchDoc(e), tk)) return false;
  }
  return true;
}

export function filterEvents<T extends SearchEvent>(events: T[], f: EventFilter): T[] {
  const tokens = parseQuery(f.q);
  return events.filter((e) => matchesFilter(e, f, undefined, tokens));
}

export function normalizeFilter(f: Partial<EventFilter> | null | undefined): EventFilter {
  const tab: EventsTab = f?.tab === "nexus" || f?.tab === "all" ? f.tab : "store";
  const sido = (f?.sido ?? "").trim().slice(0, 20);
  const area = sido ? (f?.area ?? "").trim().slice(0, 40) : "";
  const q = (f?.q ?? "").trim().slice(0, 60);
  return { tab, sido, area, q };
}

/** 두 필터가 같은 조건인지 비교하는 키. */
export function filterKey(f: Partial<EventFilter> | null | undefined): string {
  const n = normalizeFilter(f);
  return `${n.tab}|${n.sido}|${n.area}|${n.q.toLowerCase()}`;
}

const TAB_LABEL: Record<EventsTab, { ko: string; en: string }> = {
  store: { ko: "스토어 예선", en: "Store Qualifier" },
  nexus: { ko: "넥서스 나이트", en: "Nexus Night" },
  all: { ko: "전체 유형", en: "All types" },
};

/** 알림 목록에 보여 줄 필터 조건 한 줄 라벨 (예: 서울 마포구 · 스토어 예선 · "홍대"). */
export function filterLabel(f: Partial<EventFilter> | null | undefined, lang: "ko" | "en" = "ko"): string {
  const n = normalizeFilter(f);
  const parts: string[] = [];
  if (n.sido) parts.push(n.sido === n.area ? n.sido : n.area || `${n.sido} 전체`);
  else parts.push(lang === "en" ? "All regions" : "전국");
  parts.push(TAB_LABEL[n.tab][lang]);
  if (n.q) parts.push(`“${n.q}”`);
  return parts.join(" · ");
}

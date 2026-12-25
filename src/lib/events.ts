export type EventKind = "store_qualifier" | "nexus_night" | "learn" | "skirmish" | "other";

/** Supabase event_sync_cache 행 키 — /api/cron/sync-events 와 화면 읽기가 같이 쓴다. */
export const EVENTS_CACHE_ID = "playriftbound";
export type EventStatus = "open" | "full" | "closed" | "onsite";

export type RiftEvent = {
  id: string;
  date: string; // YYYY-MM-DD (KST)
  time: string; // HH:MM (KST) — 없으면 빈 문자열
  startsAt: string;
  store: string;
  storeRaw: string;
  storeId: string;
  area: string;
  sido: string;
  region: "서울" | "경기·인천" | "지방";
  title: string;
  kind: EventKind;
  officialType: string;
  capacity: number;
  registered: number;
  fee: string;
  status: EventStatus;
  lottery: boolean;
  onsite: boolean;
  /** 부전승 시범 매장이면 그 매장 id, 아니면 null */
  bye: string | null;
  note: string | null;
  registerUrl: string | null;
  registerType: "official" | "lolttak" | "google_form";
  url: string;
  rounds?: number;
};

export type ByeStore = {
  id: string;
  name: string;
  area: string;
  storeId: string;
};

export type EventsData = {
  updatedAt: string;
  updatedAtKst: string;
  sourceNote: string;
  byeNotice: {
    title: string;
    announcedAt: string;
    summary: string;
    stores: ByeStore[];
  };
  events: RiftEvent[];
};

/** 오늘 날짜를 KST 기준 YYYY-MM-DD 로. */
export function kstToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** YYYY-MM-DD 에 n일 더하기. */
export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/**
 * 제목에 '스토어 예선' 키워드(공백·대소문자 무시)가 있으면 스토어 예선.
 * scripts/sync-events.mjs 의 분류 규칙과 같은 기준이다.
 */
export function isStoreQualifierTitle(title: string): boolean {
  const s = (title || "").replace(/\s+/g, "").toLowerCase();
  return s.includes("스토어예선") || s.includes("storequalifier");
}

/**
 * 이벤트 실제 유형. 공식 유형이 넥서스 나이트·강습회 등으로 잘못 적혀 있어도
 * 제목에 스토어 예선이 있으면 스토어 예선으로 본다(/events 와 홈 일정이 같은 기준).
 */
export function eventKind(e: Pick<RiftEvent, "kind" | "title">): EventKind {
  return isStoreQualifierTitle(e.title) ? "store_qualifier" : e.kind;
}

/** "12월 25일 (금)" / "Dec 25 (Fri)" */
export function fmtDayLabel(date: string, lang: "ko" | "en" = "ko"): string {
  const [y, m, d] = date.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  if (lang === "en") {
    const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[m - 1]} ${d} (${names[wd]})`;
  }
  const ko = ["일", "월", "화", "수", "목", "금", "토"];
  return `${m}월 ${d}일 (${ko[wd]})`;
}

/** "12.25 (금)" / "Dec 25 (Fri)" — 좁은 일정 행용 짧은 날짜. */
export function fmtShortDay(date: string, lang: "ko" | "en" = "ko"): string {
  const [y, m, d] = date.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  if (lang === "en") {
    const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[m - 1]} ${d} (${names[wd]})`;
  }
  const ko = ["일", "월", "화", "수", "목", "금", "토"];
  return `${m}.${d} (${ko[wd]})`;
}

/** "12월 24일 04:53" (KST) */
export function fmtUpdatedKst(iso: string): string {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  // ko-KR 월/일은 숫자만 온다 (예: 12, 24)
  return `${Number(get("month"))}월 ${Number(get("day"))}일 ${get("hour")}:${get("minute")}`;
}

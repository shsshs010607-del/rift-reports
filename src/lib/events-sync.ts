/**
 * /events 일정 스냅샷 수집 — Vercel Pro 크론(/api/cron/sync-events)과
 * 수동 스크립트(scripts/sync-events.ts, data/events.json 폴백 갱신)가 같이 쓴다.
 *
 * 출처:
 *   1) kardrate.com/riftbound/events  — 라이엇 공식 이벤트 목록을 전국 단위로 옮긴 표.
 *      행마다 공식 이벤트 id·날짜·시각·매장·지역·유형·정원/신청 인원·공식 링크가 들어 있다.
 *   2) rift.cardnaru.com/events        — 7일 창의 참가비(무료/금액). id로 붙인다.
 *   3) playriftbound.com/ko-KR/events/<id> — 제목에 '스토어 예선'이 들어간 이벤트의
 *      공식 상세(등록 상태·참가비·접수 링크·추첨/현장 접수 문구).
 *
 * 분류 규칙: 제목에 스토어예선/스토어 예선/Store Qualifier 가 있으면 공식 유형이
 * 넥서스 나이트·강습회·소환사 난전으로 잘못 적혀 있어도 무조건 '스토어 예선'.
 */
import {
  isStoreQualifierTitle,
  type ByeStore,
  type EventKind,
  type EventsData,
  type EventStatus,
  type RiftEvent,
} from "./events";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36";
const TZ = "Asia/Seoul";
/** 외부 페이지 한 건당 상한 — 한 곳이 늘어져도 크론 전체가 끌려가지 않게. */
const FETCH_TIMEOUT_MS = 20_000;
/** 스토어 예선 공식 상세는 서로 독립이라 4개씩 병렬로 확인한다. */
const DETAIL_CONCURRENCY = 4;

/** 코리아 메이저 1라운드 부전승 시범 운영 10개 매장 (라이엇 공지 2026-12-22). */
const BYE_STORES: (ByeStore & { display: string })[] = [
  { id: "ggx", name: "GGX", area: "서울 중구", storeId: "01a03ddd-890e-72ba-b1b1-be537867b564", display: "GGX" },
  { id: "t1", name: "T1 Basecamp", area: "서울 강남", storeId: "01a0b88e-606d-7b66-91ce-52da6cc07451", display: "T1 Basecamp" },
  { id: "rolling-hongdae", name: "홍대 롤링다이스", area: "서울 마포", storeId: "01a0568b-a700-7eba-af4e-c7c91deca8d9", display: "홍대 롤링다이스" },
  { id: "cardnyang", name: "역삼 카드냥", area: "서울 강남", storeId: "01a06115-2570-7a35-b4ba-e41dc7bf7d6f", display: "역삼 카드냥" },
  { id: "trainerschool", name: "대구 트레이너스쿨", area: "대구 달서", storeId: "01a048dc-426b-78e1-b944-3f403e9188f3", display: "대구 트레이너스쿨" },
  { id: "cardspace-wonju", name: "원주 카드스페이스", area: "강원 원주", storeId: "01a04b1c-76d8-7fdd-a50e-9012f2cf7a04", display: "원주 카드스페이스" },
  { id: "skyscraper-daejeon", name: "대전 스카이스크레이퍼", area: "대전 중구", storeId: "01a04dd3-949e-7997-8340-27962be18912", display: "대전 스카이스크레이퍼" },
  { id: "dungeondice-ulsan", name: "울산 던전다이스", area: "울산 남구", storeId: "01a0485d-6d9a-770e-9e7a-ac499f42e6e4", display: "울산 던전다이스" },
  { id: "marble-changwon", name: "창원 마블보드게임", area: "경남 창원", storeId: "01a065e4-c304-7686-a258-f14b0cbf1ea2", display: "창원 마블보드게임" },
  { id: "miniville-busan", name: "부산 미니빌", area: "부산 부산진구", storeId: "01a05c1d-82dd-7406-aca1-5a9c4c9713d4", display: "부산 미니빌" },
];

/**
 * kardrate/cardnaru 목록에서 일시 누락된 공식 이벤트 보강 목록.
 * 여기 넣은 ID는 아래 공식 상세 확인 단계에서 정원·신청 인원·상태를 다시 채운다.
 */
const KNOWN_OFFICIAL_EVENTS: Array<{
  id: string;
  date: string;
  time: string;
  storeId: string;
  area: string;
  sido: string;
  title: string;
  officialType: string;
}> = [
  {
    id: "117760846310569974",
    date: "2027-01-03",
    time: "11:30",
    storeId: "01a0485d-6d9a-770e-9e7a-ac499f42e6e4", // 울산 던전다이스
    area: "울산 남구",
    sido: "울산",
    title: "던전다이스 스피릿 포지드 스토어 예선 2회차",
    officialType: "SUMMONER_SKIRMISH",
  },
];

/** 공식 영문 매장명을 국내 표기로 바꿔 읽기 쉽게 한다 (id 기준). */
const STORE_DISPLAY: Record<string, string> = Object.fromEntries([
  ...BYE_STORES.map((s) => [s.storeId, s.display]),
  ["01a06535-e370-741e-b74f-730ff21bad35", "수원 카드플래닛"],
  ["01a0630c-d9d2-7cb3-806d-3e9dc52d3a2a", "하비게임몰 종로점"],
  ["01a065bc-fd71-78dc-87b6-d928d0d70174", "킨들샵"],
  ["01a057fe-d03d-7f66-9031-4c829f70f90d", "카드홀릭"],
]);

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
}

function stripTags(html: string): string {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|tr|h\d|button|span)>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "user-agent": UA, "accept-language": "ko-KR,ko;q=0.9", accept: "text/html,*/*" },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.text();
}

function regionOf(sido: string): RiftEvent["region"] {
  if (sido === "서울") return "서울";
  if (sido === "경기" || sido === "인천") return "경기·인천";
  return "지방";
}

function kindOf(title: string, officialType: string): EventKind {
  if (isStoreQualifierTitle(title)) return "store_qualifier";
  if (officialType === "NEXUS_NIGHT") return "nexus_night";
  if (officialType === "LEARN_TO_PLAY") return "learn";
  if (officialType === "SUMMONER_SKIRMISH") return "skirmish";
  return "other";
}

type KardrateRow = {
  id: string;
  date: string;
  time: string;
  storeRaw: string;
  area: string;
  sido: string;
  title: string;
  tags: string[];
  officialType: string;
  recordType: string;
  storeId: string;
  capacity: number;
  registered: number;
  isFull: boolean;
  url: string;
};

function parseKardrate(html: string): KardrateRow[] {
  const events: KardrateRow[] = [];
  const re = /<a class="rbe-ev[^"]*"([^>]*)>([\s\S]*?)<\/a>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const attrs = m[1];
    const inner = m[2];
    const attr = (name: string) => {
      const a = attrs.match(new RegExp(`data-${name}="([^"]*)"`));
      return a ? decodeEntities(a[1]) : "";
    };
    const href = (attrs.match(/href="([^"]+)"/) || [])[1] || "";
    const id = attr("id");
    if (!id) continue;
    // 매장명은 div 안에 바로 들어 있어 닫는 태그 없이 텍스트만 온다.
    const storeM = inner.match(/class="rbe-store"[^>]*>([^<]*)</);
    const areaM = inner.match(/class="rbe-area"[^>]*>([^<]*)</);
    const nameM = inner.match(/class="rbe-ename"[^>]*>([\s\S]*?)<\/span>/);
    const timeM = inner.match(/class="rbe-t"[^>]*>([^<]*)</);
    const tags: string[] = [];
    const tre = /<span class="rbe-tag[^"]*"[^>]*>([^<]*)<\/span>/g;
    let tm: RegExpExecArray | null;
    while ((tm = tre.exec(inner))) {
      const t = decodeEntities(tm[1]).trim();
      if (t) tags.push(t);
    }
    const cap = Number(attr("cap") || 0);
    const reg = Number(attr("reg") || 0);
    const isFull = /is-full/.test(attrs) || (cap > 0 && reg >= cap);
    events.push({
      id,
      date: attr("date"),
      time: (timeM ? timeM[1] : "").trim(),
      storeRaw: storeM ? decodeEntities(storeM[1]).trim() : "",
      area: areaM ? decodeEntities(areaM[1]).trim() : "",
      sido: attr("sido"),
      title: nameM ? decodeEntities(nameM[1].replace(/<[^>]+>/g, "")).trim() : "",
      tags,
      officialType: attr("type"),
      recordType: attr("record-type"),
      storeId: attr("store"),
      capacity: cap,
      registered: reg,
      isFull,
      url: href,
    });
  }
  return events;
}

/** cardnaru 타임라인에서 이벤트 id별 참가비를 뽑는다 (7일 창). */
function parseCardnaruFees(html: string): Map<string, string> {
  const map = new Map<string, string>();
  const re =
    /<a class="event-tile-module[^"]*__tile" data-event="true" href="\/events\/(\d+)">([\s\S]*?)<\/a>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const id = m[1];
    const inner = m[2];
    const p = inner.match(/__price"[^>]*>([\s\S]*?)<\/span>/);
    if (!p) continue;
    const price = decodeEntities(p[1].replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, "")).trim();
    if (price) map.set(id, price);
  }
  return map;
}

type OfficialDetail = {
  status: EventStatus;
  fee: string | null;
  registerUrl: string | null;
  registerType: RiftEvent["registerType"];
  lottery: boolean;
  onsite: boolean;
  applyPeriod: string | null;
  onsiteTime: string | null;
  deadline: string | null;
  rounds: number | null;
  registered: number | null;
  capacity: number | null;
};

/** 공식 상세 페이지의 등록 상태·접수 방식·링크. */
async function fetchOfficialDetail(id: string, url: string): Promise<OfficialDetail> {
  const html = await fetchText(url || `https://playriftbound.com/ko-KR/events/${id}`);
  const text = stripTags(html);
  const lines = text.split("\n").map((l) => l.trim());
  const joined = lines.join("\n");

  // 플레이어 수는 "35 / 48" 처럼 한 줄 전체가 숫자/숫자인 줄이다. 제목의 "12/26"·"1/2" 를 잡지 않게 줄 단위로 찾는다.
  const countLine = lines.find((l) => /^\d+\s*\/\s*\d+$/.test(l));
  const capM = countLine ? countLine.match(/(\d+)\s*\/\s*(\d+)/) : null;
  const registered = capM ? Number(capM[1]) : null;
  const capacity = capM ? Number(capM[2]) : null;

  let status: EventStatus = "open";
  if (joined.includes("대회 정원이 모두 찼습니다")) status = "full";
  else if (joined.includes("대회가 마감되었습니다")) status = "closed";

  const fee = /무료/.test(joined) ? "무료" : null;

  // 접수 링크 (lolttak / 구글 폼)
  const linkM = joined.match(/https?:\/\/(?:lolttak\.com|forms\.gle)\/[^\s"'<>\\]+/);
  const registerUrl = linkM ? linkM[0] : null;
  const registerType: RiftEvent["registerType"] = registerUrl
    ? registerUrl.includes("lolttak.com")
      ? "lolttak"
      : "google_form"
    : "official";

  const lottery = /무작위 추첨|추첨으로 확정|추첨하여/.test(joined);
  const onsite = /현장 선착순/.test(joined);
  const periodM = joined.match(/신청\s*기간\s*[:：]\s*([^\n]+)/);
  const applyPeriod = periodM ? periodM[1].trim() : null;
  const onsiteM = joined.match(/접수\s*시간\s*[:：]\s*([^\n]+)/);
  const onsiteTime = onsiteM ? onsiteM[1].trim() : null;
  const roundsM = joined.match(/(\d+)\s*라운드/);

  let deadline: string | null = null;
  if (registerType === "lolttak" && registerUrl) {
    try {
      const regHtml = await fetchText(registerUrl);
      const regText = stripTags(regHtml);
      const dm = regText.match(/접수마감\s*[:：]?\s*(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2})/);
      if (dm) deadline = dm[1];
    } catch (e) {
      console.warn(`  · lolttak 마감 확인 실패 ${id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  return {
    status,
    fee,
    registerUrl,
    registerType,
    lottery,
    onsite,
    applyPeriod,
    onsiteTime,
    deadline,
    rounds: roundsM ? Number(roundsM[1]) : null,
    registered,
    capacity,
  };
}

async function mapWithConcurrency<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const item = items[next++];
      await fn(item);
    }
  });
  await Promise.all(workers);
}

export type EventsPayload = EventsData;

/** 외부 사이트에서 지금 시점의 /events 스냅샷을 만든다 (오늘 이전 일정은 뺀다). */
export async function buildEventsPayload(now = new Date()): Promise<EventsPayload> {
  const todayKst = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);

  console.log("[sync-events] kardrate 목록 수집…");
  const kardrateHtml = await fetchText("https://kardrate.com/riftbound/events");
  const rows = parseKardrate(kardrateHtml).filter((r) => r.id && r.date);
  if (rows.length < 100) throw new Error(`kardrate 이벤트 파싱 실패: ${rows.length}건`);
  console.log(`  · ${rows.length}건`);

  console.log("[sync-events] cardnaru 참가비 수집…");
  let fees = new Map<string, string>();
  try {
    const cardnaruHtml = await fetchText("https://rift.cardnaru.com/events");
    fees = parseCardnaruFees(cardnaruHtml);
    console.log(`  · ${fees.size}건`);
  } catch (e) {
    console.warn(`  · cardnaru 수집 실패(참가비 일부 비움): ${e instanceof Error ? e.message : String(e)}`);
  }

  const byeByStore = new Map(BYE_STORES.map((s) => [s.storeId, s]));

  const events: RiftEvent[] = [];
  for (const r of rows) {
    const kind = kindOf(r.title, r.officialType);
    const byeStore = byeByStore.get(r.storeId) || null;
    const bye = Boolean(byeStore) && (kind === "store_qualifier" || r.tags.some((t) => /스토어\s?예선/.test(t)));
    const store = STORE_DISPLAY[r.storeId] || r.storeRaw;
    // cardnaru 참가비는 "무료 · 현장 접수 · 선착순"처럼 부가 문구가 붙어 올 수 있어 앞의 가격만 쓴다.
    const feeSrc = (fees.get(r.id) || "").split(" · ")[0].trim() || null;
    const paid = r.tags.some((t) => t.includes("참가비"));
    events.push({
      id: r.id,
      date: r.date,
      time: r.time || "",
      startsAt: r.time ? `${r.date}T${r.time}:00+09:00` : `${r.date}T00:00:00+09:00`,
      store,
      storeRaw: r.storeRaw,
      storeId: r.storeId,
      area: r.area,
      sido: r.sido,
      region: regionOf(r.sido),
      title: r.title,
      kind,
      officialType: r.officialType,
      capacity: r.capacity,
      registered: r.registered,
      fee: feeSrc || (paid ? "참가비 있음" : "무료"),
      status: r.isFull ? "full" : "open",
      lottery: false,
      onsite: false,
      bye: bye && byeStore ? byeStore.id : null,
      note: null,
      registerUrl: null,
      registerType: "official",
      url: r.url,
    });
  }

  // 목록 출처에서 빠진 공식 이벤트는 공식 페이지 기준으로 직접 채워 넣는다.
  // 스토어 예선이면 아래 상세 확인 단계에서 정원·신청 인원·접수 상태를 실제 값으로 덮어쓴다.
  const seenIds = new Set(events.map((e) => e.id));
  for (const extra of KNOWN_OFFICIAL_EVENTS) {
    if (seenIds.has(extra.id) || extra.date < todayKst) continue;
    const byeStore = byeByStore.get(extra.storeId) || null;
    const kind = kindOf(extra.title, extra.officialType);
    const store = STORE_DISPLAY[extra.storeId] || extra.storeId;
    events.push({
      id: extra.id,
      date: extra.date,
      time: extra.time,
      startsAt: `${extra.date}T${extra.time}:00+09:00`,
      store,
      storeRaw: store,
      storeId: extra.storeId,
      area: extra.area,
      sido: extra.sido,
      region: regionOf(extra.sido),
      title: extra.title,
      kind,
      officialType: extra.officialType,
      capacity: 32,
      registered: 0,
      fee: "무료",
      status: "open",
      lottery: false,
      onsite: false,
      bye: byeStore && kind === "store_qualifier" ? byeStore.id : null,
      note: null,
      registerUrl: null,
      registerType: "official",
      url: `https://playriftbound.com/ko-KR/events/${extra.id}`,
    });
  }

  // 스토어 예선은 공식 상세로 상태·접수 방식을 확인한다.
  const sq = events.filter((e) => e.kind === "store_qualifier" && e.date >= todayKst);
  console.log(`[sync-events] 스토어 예선 상세 확인 ${sq.length}건…`);
  await mapWithConcurrency(sq, DETAIL_CONCURRENCY, async (ev) => {
    try {
      const d = await fetchOfficialDetail(ev.id, ev.url);
      if (d.capacity) ev.capacity = d.capacity;
      if (d.registered !== null) ev.registered = d.registered;
      if (d.fee) ev.fee = d.fee;
      ev.lottery = d.lottery;
      ev.onsite = d.onsite;
      ev.registerUrl = d.registerUrl;
      ev.registerType = d.registerType;

      let status: EventStatus = d.status;
      // 공식 온라인 등록이 닫혀 있어도 매장 자체 접수(구글 폼·lolttak·현장)가 열려 있으면 그쪽으로 안내한다.
      if (status === "closed" && d.onsite) status = "onsite";
      else if (status === "closed" && d.registerUrl && d.lottery) status = "open";
      ev.status = status;

      const notes: string[] = [];
      if (d.rounds) notes.push(`${d.rounds}라운드`);
      if (d.lottery) notes.push("추첨");
      if (d.onsite) notes.push("현장 선착순 접수");
      if (status === "full") notes.push("정원 마감");
      if (status === "closed") notes.push("공식 등록 마감 · 매장 공지 확인");
      if (d.applyPeriod) notes.push(`신청 ${d.applyPeriod}`);
      else if (d.deadline) notes.push(`접수 ${d.deadline} 마감`);
      if (d.onsiteTime) notes.push(d.onsiteTime);
      ev.note = notes.length ? notes.join(" · ") : null;
      if (d.rounds) ev.rounds = d.rounds;
    } catch (e) {
      console.warn(`  · 상세 확인 실패 ${ev.id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  });

  // 오늘 이전은 넣지 않는다 (스냅샷은 앞으로의 일정만).
  const upcoming = events.filter((e) => e.date >= todayKst);
  upcoming.sort((a, b) => (a.startsAt < b.startsAt ? -1 : a.startsAt > b.startsAt ? 1 : a.store.localeCompare(b.store, "ko")));

  const byes = upcoming.filter((e) => e.bye);
  const stat = (k: EventKind) => upcoming.filter((e) => e.kind === k && e.date >= todayKst).length;
  console.log(
    `[sync-events] 수집 ${upcoming.length}건 · 스토어 예선 ${stat("store_qualifier")} (부전승 대상 ${byes.length}) · 넥서스 나이트 ${stat("nexus_night")} · ${todayKst} 기준`,
  );

  return {
    updatedAt: now.toISOString(),
    updatedAtKst: new Intl.DateTimeFormat("ko-KR", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(now),
    sourceNote: "라이엇 공식 이벤트 페이지(playriftbound.com) 기준",
    byeNotice: {
      title: "코리아 메이저 1라운드 부전승 시범 운영",
      announcedAt: "2026-12-22",
      summary: "지정 10개 매장의 스토어 예선 우승 시 코리아 메이저 초대권에 1라운드 부전승이 추가됩니다. 준우승은 초대권만 받습니다.",
      stores: BYE_STORES.map((s) => ({ id: s.id, name: s.name, area: s.area, storeId: s.storeId })),
    },
    events: upcoming,
  };
}


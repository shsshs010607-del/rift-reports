// 2탄 스피릿포지드(SFD) 언박싱 시뮬레이터 데이터 — public/spiritforged-cards.json
// 원본: data/cards.json (playriftbound.com 공식 갤러리 ko-kr 스냅샷, SFD 288장)
//
// 1탄 빌더(build-origins-sim-data.js)와 다른 것:
//  · 시세는 해외(미국 TCGplayer) 마켓 시세 스냅샷(data/spiritforged-prices-usd.json, 2026-12-08)을
//    원화로 환산해 붙인다. JustTCG 에 SFD 실거래가가 들어오기 전까지 쓰는 "해외 시세 기준 예상가"다.
//  · 카드 이름은 ko 목록을 그대로 쓴다. 공식 ko 갤러리에서 12장(시그니처 변형)만 영문으로
//    올라와 있어서, 같은 번호의 기본 카드 공식 한글명 + "(시그니처)"로 채운다.
//  · 쇼케이스(대체 일러스트·오버넘버·시그니처)는 세트 총장수(setMax)로 판정한다.
//    (1탄 화면의 `번호 >= 299` 하드코딩을 복사하면 SFD 오버넘버가 전부 대체 일러스트가 된다.)
//  · 토큰(SFD-T03 골드)도 카드 풀에 넣되 token 플래그로 따로 빼서 토큰 슬롯에서만 쓴다.
//
// 실행: npm run build:spiritforged-sim-data  (node scripts/build-spiritforged-sim-data.js)
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "data", "cards.json");
const PRICES = path.join(ROOT, "data", "spiritforged-prices-usd.json");
const OUT = path.join(ROOT, "public", "spiritforged-cards.json");
const SET_CODE = "SFD";
const HANGUL = /[가-힣]/;

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const has = (list, id) => (list || []).some((t) => t.id === id);

/**
 * 해외 시세 스냅샷 키 — '<번호>|<인쇄 종류>'.
 *  · 시그니처는 번호의 '*'를 떼고 Signature
 *  · 오버넘버드는 번호 그대로 Overnumbered
 *  · 대체 일러스트는 'a' 접미사를 유지한 채 Showcase
 *  · 나머지는 기본 등급 이름
 * 앞자리 0 은 스냅샷이 '003' 대신 '3' 으로 적고 있어 양쪽을 다 시도한다.
 */
function priceKeyFor(card, bucket) {
  const num = card.id.split("-")[1];
  if (bucket === "signature") return `${num.replace("*", "")}|Signature`;
  if (bucket === "overnumbered") return `${num}|Overnumbered`;
  if (bucket === "altart") return `${num}|Showcase`;
  return `${num}|${card.rarity}`;
}
const stripZeros = (key) => key.replace(/^0+(\d)/, "$1");

/** 시세가 비어 있는 인쇄판을 위한 등급별 대체값(USD) — 실제 조회값이 하나도 없을 때만 쓴다. */
const FALLBACK_USD = {
  Common: 0.1,
  Uncommon: 0.2,
  Rare: 0.3,
  Epic: 1.2,
  AltArt: 1.5,
  Overnumbered: 25,
  Signature: 300
};

function main() {
  const data = JSON.parse(fs.readFileSync(SRC, "utf8"));
  const priceFile = JSON.parse(fs.readFileSync(PRICES, "utf8"));
  const usdPrices = priceFile.prints || {};
  const usdKrw = priceFile.usdKrw || 1385;
  let priced = 0;
  let estimated = 0;
  const enById = new Map(data.en.map((c) => [c.id, c]));
  const setMax = (data.setMax && data.setMax[SET_CODE]) || 0;

  const sfd = data.ko.filter((c) => c.set && c.set.value && c.set.value.id === SET_CODE);
  if (!sfd.length) throw new Error("data/cards.json 에 SFD 카드가 없습니다. npm run sync:cards 먼저.");

  // 영문 챔피언명 → 한글 챔피언명 (챔피언 유닛 카드 이름). 레전드 카드 이름이 "칭호"뿐이라
  // 오리진과 같은 방식으로 "챔피언 - 칭호" 로 만든다.
  // 챔피언 유닛의 tags 는 [챔피언, 진영] 순서가 카드마다 달라서(예: 드레이븐 ['Draven','Noxus'],
  // 럼블 ['Noxus','Rumble']) 첫 태그만 보면 럼블·아지르 같은 카드를 놓친다 → 모든 태그를 등록한다.
  // (레전드 카드의 태그는 챔피언 하나뿐이라 진영 태그가 섞일 일이 없다.)
  const championKo = new Map();
  for (const c of sfd) {
    if (!has(c.cardType && c.cardType.type, "unit") || !has(c.cardType && c.cardType.superType, "champion")) continue;
    const en = enById.get(c.id);
    const n = c.name && c.name.trim();
    if (!n || !HANGUL.test(n)) continue;
    for (const tag of (en && en.tags && en.tags.tags) || []) {
      if (!championKo.has(tag)) championKo.set(tag, n);
    }
  }

  const byNumber = new Map(sfd.map((c) => [c.id, c]));
  let fixedSignature = 0;
  let unmatchedLegend = 0;

  const cards = sfd.map((c) => {
    const en = enById.get(c.id) || c;
    const tag = en.tags && en.tags.tags && en.tags.tags[0];
    const legend = has(c.cardType && c.cardType.type, "legend");
    const isChampionUnit = has(c.cardType && c.cardType.type, "unit") && has(c.cardType && c.cardType.superType, "champion");
    const token = has(c.cardType && c.cardType.superType, "token");

    // sim id 규칙(오리진과 동일): 시그니처는 번호에 '*', 대체 일러스트는 'a' 접미사를 그대로 둔다.
    const id = c.id.replace("-star", "*");
    const [, numRaw] = id.split("-");
    const num = (numRaw || "").toLowerCase();
    const numInt = parseInt(num, 10);

    let bucket = null;
    if (c.rarity.value.id === "showcase") {
      if (num.includes("*")) bucket = "signature";
      else if (!Number.isNaN(numInt) && numInt > setMax) bucket = "overnumbered";
      else bucket = "altart";
    }

    // 이름 — 전부 라이엇 공식 한국어 표기
    let koName = (c.name || "").trim();
    const koSub = (c.subtitle || "").trim();
    if (legend) {
      const champ = tag && championKo.get(tag);
      if (champ) koName = `${champ} - ${koName}`;
      else unmatchedLegend++;
    } else if (koSub) {
      koName = `${koName} - ${koSub}`;
    }

    // 시그니처 12장은 ko 갤러리에 영문으로만 있다 → 같은 번호 기본 카드의 공식 한글명을 쓴다.
    if (bucket === "signature" && !HANGUL.test(koName)) {
      const base = byNumber.get(c.id.replace("-star", ""));
      if (base) {
        const baseSub = (base.subtitle || "").trim();
        let baseName = (base.name || "").trim();
        if (has(base.cardType && base.cardType.type, "legend")) {
          const champ = tag && championKo.get(tag);
          if (champ) baseName = `${champ} - ${baseName}`;
        }
        koName = baseSub && !baseName.includes(" - ") ? `${baseName} - ${baseSub}` : baseName;
        if (HANGUL.test(koName)) fixedSignature++;
      }
    }

    const suffix = { signature: "시그니처", overnumbered: "오버넘버드", altart: "얼터네이트 아트" }[bucket];
    if (suffix) koName += ` (${suffix})`;

    const card = {
      id,
      name: koName,
      rarity: cap(c.rarity.value.id),
      type: cap(c.cardType.type[0].id),
      ...(isChampionUnit ? { champion: true } : {}),
      ...(token ? { token: true } : {}),
      domain: ((c.domain && c.domain.values) || []).map((d) => cap(d.id)),
      img: (c.cardImage && c.cardImage.url) || (en.cardImage && en.cardImage.url),
      orientation: c.orientation,
      ...(bucket ? { bucket } : {}),
    };

    // 토큰은 거래 대상이 아니라 시세를 붙이지 않는다.
    if (token) return { ...card, priceUsd: 0, price: 0 };

    const key = priceKeyFor(card, bucket);
    const usd = usdPrices[key] ?? usdPrices[stripZeros(key)];
    const priceUsd = typeof usd === "number" ? usd : null;
    if (priceUsd != null) priced++;
    else {
      estimated++;
      card.priceUsd = null;
      card.price = Math.round((FALLBACK_USD[bucket === "altart" ? "AltArt" : bucket === "overnumbered" ? "Overnumbered" : bucket === "signature" ? "Signature" : card.rarity] || 0.2) * usdKrw / 10) * 10;
      return card;
    }
    return { ...card, priceUsd, price: Math.round((priceUsd * usdKrw) / 10) * 10 };
  });

  const count = (fn) => cards.filter(fn).length;
  const out = {
    updatedAt: new Date().toISOString().slice(0, 10),
    setCode: SET_CODE,
    setMax,
    // 가격은 "해외(미국) 시세 × 환율" 로 환산한 예상가 — 화면에 그대로 표기한다.
    priceAsOf: priceFile.asOf,
    priceSource: "TCGplayer 마켓 시세(미국)",
    priceNote: "해외 시세 기준 예상가 · 국내 출시 전이라 국내 실거래가와 다를 수 있습니다",
    usdKrw,
    livePriceApi: "/api/cards/prices?set=SFD",
    cards,
  };
  fs.writeFileSync(OUT, JSON.stringify(out));
  console.log(
    [
      `Wrote ${cards.length} SFD cards to ${OUT} (${fs.statSync(OUT).size} bytes)`,
      `  · 총장수 ${setMax} / 대체 일러스트 ${count((c) => c.bucket === "altart")}`,
      `    · 오버넘버드 ${count((c) => c.bucket === "overnumbered")}`,
      `    · 시그니처 ${count((c) => c.bucket === "signature")} (한글명 보정 ${fixedSignature})`,
      `  · 등급: 일반 ${count((c) => c.rarity === "Common")} · 특별 ${count((c) => c.rarity === "Uncommon")}`,
      `    · 희귀 ${count((c) => c.rarity === "Rare")} · 서사 ${count((c) => c.rarity === "Epic")}`,
      `    · 쇼케이스 ${count((c) => c.rarity === "Showcase")} · 토큰 ${count((c) => c.token)}`,
      `  · 한글명 누락 ${count((c) => !HANGUL.test(c.name))}장 · 레전드 챔피언명 미매칭 ${unmatchedLegend}장`,
      `  · 시세: 조회 ${priced}장 · 등급 추정 ${estimated}장 (${priceFile.asOf} TCGplayer, 환율 ${usdKrw})`,
    ].join("\n"),
  );
}

main();

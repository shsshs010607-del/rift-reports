/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // data/*.json (카드 스냅샷·한글 번역)을 서버리스 번들에 포함
  outputFileTracingIncludes: {
    "/cards": ["./data/cards.json", "./data/cards-ko.json"],
    "/api/cards": ["./data/cards.json", "./data/cards-ko.json"],
    // /cards 를 정적(ISR)으로 돌리면서, 재생성 시점에 런타임이 카드 스냅샷을 다시 읽는다.
    "/api/cards/data": ["./data/cards.json", "./data/cards-ko.json"],
    // /market 매물 등록(POST)이 카드 id 를 카드 DB에서 다시 찾을 때 스냅샷이 필요하다.
    "/api/market": ["./data/cards.json", "./data/cards-ko.json"],
    // /decks 유저 덱 업로드·목록이 덱 코드를 카드 DB로 검증·해석할 때 스냅샷이 필요하다.
    "/api/community-decks": ["./data/cards.json", "./data/cards-ko.json"],
    "/api/community-decks/[id]": ["./data/cards.json", "./data/cards-ko.json"],
    "/decks": ["./data/cards.json", "./data/cards-ko.json"],
    "/en/decks": ["./data/cards.json", "./data/cards-ko.json"],
    "/sim/deck": ["./data/cards.json", "./data/cards-ko.json"],
    "/rules": ["./data/cards.json", "./data/cards-ko.json"],
    "/trading": ["./data/cards-ko.json"],
    "/trading/cards/[printId]": ["./data/cards-ko.json"],
    // 공식 카드 원문(라이엇 콘텐츠 API) — 라이브 호출이 실패하면 이 스냅샷을 읽는다.
    "/cards/official": ["./data/riot-content.json"],
    "/cards/official/[set]": ["./data/riot-content.json"],
    "/en/cards/official": ["./data/riot-content.json"],
    "/en/cards/official/[set]": ["./data/riot-content.json"],
    "/api/riot/content": ["./data/riot-content.json"],
  },
  images: {
    // 카드 이미지는 URL 에 해시가 박힌 불변 파일 — 최적화본을 한 달 캐시해 "처음 한 번 1초+" 를 줄인다.
    minimumCacheTTL: 60 * 60 * 24 * 31,
    // 변환 폭 종류를 줄여 같은 이미지가 여러 폭으로 따로 캐시·변환되는 걸 막는다(캐시 적중률 ↑).
    imageSizes: [96, 192, 384],
    deviceSizes: [640, 828, 1200, 1920],
    remotePatterns: [
      // Supabase Storage public bucket
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      // TCGplayer 카드 이미지 CDN (JustTCG 는 이미지 미제공)
      { protocol: "https", hostname: "tcgplayer-cdn.tcgplayer.com" },
      { protocol: "https", hostname: "product-images.tcgplayer.com" },
      // Riftcodex 카드 이미지 = Riot 공식 CDN
      { protocol: "https", hostname: "cmsassets.rgpub.io" },
      // YouTube 썸네일
      { protocol: "https", hostname: "i.ytimg.com" },
      // 구글 OAuth 프로필 사진 (구글 로그인 유저 아바타)
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      // 카카오 프로필 사진 — 저장된 URL 이 http:// 라서 http 도 허용해야 한다 (서버가 받아 https 로 내려줌).
      { protocol: "http", hostname: "*.kakaocdn.net" },
      { protocol: "https", hostname: "*.kakaocdn.net" },
      // 디스코드 프로필 사진
      { protocol: "https", hostname: "cdn.discordapp.com" },
    ],
  },
  /**
   * 시뮬레이터 정적 페이지(`public/sim/*.html`)는 확장자 없는 주소로 연다.
   * 예전 주소(/origins-sim.html 등)는 아래 redirects 가 /sim/* 로 permanent 리다이렉트한다.
   */
  async rewrites() {
    return [
      { source: "/sim/origins", destination: "/sim/origins.html" },
      { source: "/sim/spiritforged", destination: "/sim/spiritforged.html" },
      { source: "/sim/promo", destination: "/sim/promo.html" },
      { source: "/sim/mbti", destination: "/sim/mbti.html" },
      /*
       * 영어판 정적 시뮬레이터 — 비JS 크롤러에게도 <html lang="en">·영어 title/desc/h1·
       * canonical /en/… 이 그대로 보이도록 영어 정적 HTML 원문을 따로 서빙한다(promo-en.html 과 같은 방식).
       * 페이지 안 `/sim/i18n.js` 는 카드 이름·JS가 그리는 문구 영문화만 맡는다.
       * (page.tsx 를 만들면 리라이트보다 파일 라우트가 먼저 잡혀 이 규칙이 가려지므로 여기서만 처리한다.)
       */
      { source: "/en/sim/origins", destination: "/sim/origins-en.html" },
      { source: "/en/sim/spiritforged", destination: "/sim/spiritforged-en.html" },
      // 영문 프로모 페이지는 정적 HTML 원문 자체를 영어로 둔 별도 파일을 서빙한다(비JS 크롤러도 영문).
      { source: "/en/sim/promo", destination: "/sim/promo-en.html" },
      { source: "/en/sim/mbti", destination: "/sim/mbti.html" },
    ];
  },
  /**
   * 예전 시뮬레이터 주소 → /sim/* 로 permanent 리다이렉트 (검색·북마크에 남은 링크 호환).
   * 덱 시뮬레이터(/deck-simulator)는 src/app/deck-simulator/page.tsx 가 맡는다.
   * (그쪽은 ?d= 덱 코드를 쿼리째 넘겨야 해서 페이지에서 처리한다.)
   */
  async redirects() {
    return [
      // 기한 지난 리포트 5편 → 살아 있는 글·도구로 301 (2026-12-24, DB 에서도 draft 로 내림).
      // permanent: true 는 308 을 내므로 사용자가 요청한 301 을 statusCode 로 명시한다.
      { source: "/reports/riftbound-origin-kr-op-notice", destination: "/events", statusCode: 301 },
      { source: "/en/reports/riftbound-origin-kr-op-notice", destination: "/en/events", statusCode: 301 },
      { source: "/reports/spiritforged-weekone-side", destination: "/reports/atlanta-rq-sideboard", statusCode: 301 },
      { source: "/en/reports/spiritforged-weekone-side", destination: "/en/reports/atlanta-rq-sideboard", statusCode: 301 },
      { source: "/reports/spiritforged-day-one-buying", destination: "/reports/spiritforged-deck-costs", statusCode: 301 },
      { source: "/en/reports/spiritforged-day-one-buying", destination: "/en/reports/spiritforged-deck-costs", statusCode: 301 },
      { source: "/reports/spiritforged-day-one-legends", destination: "/tiers", statusCode: 301 },
      { source: "/en/reports/spiritforged-day-one-legends", destination: "/en/tiers", statusCode: 301 },
      { source: "/reports/spiritforged-origins-swaps", destination: "/decks", statusCode: 301 },
      { source: "/en/reports/spiritforged-origins-swaps", destination: "/en/decks", statusCode: 301 },
      { source: "/origins-sim.html", destination: "/sim/origins", permanent: true },
      { source: "/spiritforged-sim.html", destination: "/sim/spiritforged", permanent: true },
      { source: "/nexus-promo-sim.html", destination: "/sim/promo", permanent: true },
      { source: "/mbti.html", destination: "/sim/mbti", permanent: true },
      // 정적 파일 경로 자체(…/sim/origins.html)도 한 주소로 모은다 — 같은 화면이 두 URL 로
      // 색인되는 걸 막는다. 리라이트 목적지는 내부에서 바로 서빙되므로 영향을 받지 않는다.
      { source: "/sim/origins.html", destination: "/sim/origins", permanent: true },
      { source: "/sim/spiritforged.html", destination: "/sim/spiritforged", permanent: true },
      { source: "/sim/promo.html", destination: "/sim/promo", permanent: true },
      { source: "/sim/promo-en.html", destination: "/en/sim/promo", permanent: true },
      { source: "/sim/origins-en.html", destination: "/en/sim/origins", permanent: true },
      { source: "/sim/spiritforged-en.html", destination: "/en/sim/spiritforged", permanent: true },
      { source: "/sim/mbti.html", destination: "/sim/mbti", permanent: true },
      // 영문판이 없는 한국어 전용 페이지(거래) — 상단 메뉴가 /en 에서도 같은 항목을 보여 주므로 안내만 돌린다.
      { source: "/en/market", destination: "/market", permanent: false },
    ];
  },
  // 기본 보안 헤더. CSP 는 AdSense/폰트/OAuth 조합을 실제 배포에서 검증 없이
  // 강하게 걸면 광고·폰트가 조용히 깨질 위험이 있어 별도 작업으로 남겨둠.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // 전체 CSP 는 광고·폰트·OAuth 조합을 깨뜨릴 수 있어, 스크립트/이미지 출처는 건드리지 않고
          // 안전한 지시어만 건다: 플러그인 차단 · <base> 하이재킹 차단 · 프레이밍 제한(클릭재킹).
          {
            key: "Content-Security-Policy",
            value: "object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
          },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },
};

export default nextConfig;

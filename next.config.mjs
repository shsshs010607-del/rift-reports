/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // data/*.json (카드 스냅샷·한글 번역)을 서버리스 번들에 포함
  outputFileTracingIncludes: {
    "/cards": ["./data/cards.json", "./data/cards-ko.json"],
    "/api/cards": ["./data/cards.json", "./data/cards-ko.json"],
    // /cards 를 정적(ISR)으로 돌리면서, 재생성 시점에 런타임이 카드 스냅샷을 다시 읽는다.
    "/api/cards/data": ["./data/cards.json", "./data/cards-ko.json"],
    "/deck-simulator": ["./data/cards.json", "./data/cards-ko.json"],
    "/rules": ["./data/cards.json", "./data/cards-ko.json"],
    "/trading": ["./data/cards-ko.json"],
    "/trading/cards/[printId]": ["./data/cards-ko.json"],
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

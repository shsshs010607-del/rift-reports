import { SITE } from "@/lib/constants";
import { createPublicClient } from "@/lib/supabase/public";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { excerptOf } from "@/lib/community-preview";

/**
 * 리포트 최신 글 RSS 2.0 피드 — 검색로봇이 새 리포트를 목록 페이지 크롤링 없이
 * 바로 수집하도록. 최신 50개. (게시판 운영 종료로 커뮤니티 글 대신 /reports 를 내보낸다.)
 */
export const dynamic = "force-dynamic";

function escapeXml(s: string): string {
    return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
}
export async function GET() {
    const base = SITE.url.replace(/\/$/, "");
    let items: {
          slug: string;
          title: string;
          excerpt: string | null;
          body: string | null;
          tag: string | null;
          published_at: string | null;
    }[] = [];

    if (hasSupabaseEnv) {
          try {
                  const supabase = createPublicClient();
                  const { data } = await supabase
                    .from("reports")
                    .select("slug, title, excerpt, body, tag, published_at")
                    .eq("status", "published")
                    .order("published_at", { ascending: false })
                    .limit(50);
                  items = data ?? [];
          } catch (e) {
                  console.error("[rss]", e);
          }
    }
    const itemsXml = items
      .map((r) => {
        const url = `${base}/reports/${r.slug}`;
              const date = r.published_at ? new Date(r.published_at).toUTCString() : new Date().toUTCString();
              const desc = r.excerpt ?? excerptOf(r.body ?? "");
              return `  <item>
                  <title>${escapeXml(r.title)}</title>
                      <link>${url}</link>
                          <guid isPermaLink="true">${url}</guid>
                              <pubDate>${date}</pubDate>
                                  ${r.tag ? `<category>${escapeXml(r.tag)}</category>` : ""}
                                      <description>${escapeXml(desc)}</description>
                                        </item>`;
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0">
    <channel>
      <title>${escapeXml(SITE.name)} 리포트</title>
        <link>${base}/reports</link>
          <description>${escapeXml(SITE.description)}</description>
            <language>ko-kr</language>
            ${itemsXml}
            </channel>
            </rss>
            `;

    return new Response(xml, {
          headers: {
                  "content-type": "application/rss+xml; charset=utf-8",
                  // 크롤러가 몰려도 DB 를 매번 치지 않도록 CDN 에서 10분 캐시
                  "cache-control": "public, s-maxage=600, stale-while-revalidate=3600",
          },
    });
}

  

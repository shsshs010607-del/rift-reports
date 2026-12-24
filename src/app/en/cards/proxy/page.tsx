import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { PageHeading } from "@/components/ui/page-heading";
import { ProxyBuilder } from "@/components/cards/proxy-builder";
import { InfoGuide } from "@/components/seo/info-guide";
import { PAGE_GUIDES } from "@/content/guides";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/cards/proxy",
  lang: "en",
  title: "Riftbound proxy printer · A4 real-size sheets",
  description:
    "Print playtest proxies of Riftbound cards at real size (63×88mm), 9 per A4 sheet. Add a whole deck by code, and check the layout and print settings.",
});

export default function EnProxyPage() {
  return (
    <div>
      <Link
        href="/en/cards"
        className="mb-3 inline-flex items-center gap-1 text-body-sm text-ink-soft hover:text-primary-strong"
      >
        <ChevronLeft className="h-4 w-4" />
        Card database
      </Link>
      <PageHeading
        title="Proxy print"
        description="Playtest proxies at Riftbound size (63×88mm), laid out 9 per A4 sheet."
      />
      <ProxyBuilder />
      <InfoGuide doc={PAGE_GUIDES.proxy.en} id="proxy-guide" />
    </div>
  );
}

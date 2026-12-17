import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { PageHeading } from "@/components/ui/page-heading";
import { ProxyBuilder } from "@/components/cards/proxy-builder";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Proxy print",
  description: "Print playtest proxies of Riftbound cards at real size (63×88mm), 9 per A4 sheet.",
  alternates: pageAlternates("/cards/proxy", "en"),
};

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
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

import { PageHeading } from "@/components/ui/page-heading";
import { SITE } from "@/lib/constants";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/terms",
  lang: "en",
  title: "Terms of use · Riftbound info site",
  description: "Terms for using RIBA.GG, user content, community rules and disclaimers.",
});

const UPDATED = "December 1, 2026";
const CONTACT_EMAIL = "contact@riba.gg";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 first:mt-0">
      <h2 className="font-display text-title-lg font-bold text-ink">{title}</h2>
      <div className="mt-2 space-y-2 text-body-md leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export default function EnTermsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeading title="Terms of use" description={`Effective: ${UPDATED}`} />

      <p className="rounded-xl border border-line/70 bg-subcanvas/50 px-3.5 py-3 text-body-sm leading-relaxed text-ink-soft">
        This is an English summary of the{" "}
        <Link href="/terms" className="font-bold text-primary-strong hover:underline">
          Korean terms
        </Link>
        , which are authoritative. If the two differ, the Korean version applies.
      </p>

      <Section title="1. The service">
        <p>
          {SITE.nameEn} is an unofficial fan site for the Riftbound TCG, offering card information, deck
          tools, price references and community features. It is not affiliated with Riot Games, and
          Riftbound and League of Legends assets belong to Riot Games.
        </p>
      </Section>

      <Section title="2. Accounts">
        <p>
          You are responsible for activity under your account. Do not impersonate others or use the site
          to break the law. We may suspend accounts that break these terms.
        </p>
      </Section>

      <Section title="3. Your content">
        <p>
          You keep the rights to what you post. By posting, you allow the site to display and store that
          content. Do not post content you do not have the right to share, or content that is abusive,
          hateful or spam.
        </p>
      </Section>

      <Section title="4. Community rules">
        <p>
          Be civil. No harassment, discrimination, doxxing or commercial spam. We may remove content and
          restrict accounts to keep the community usable.
        </p>
      </Section>

      <Section title="5. Information and prices">
        <p>
          Card data, prices and tournament information are provided as a reference and may differ from
          actual transactions or official announcements. Always check the official rules and the store
          before acting on them.
        </p>
      </Section>

      <Section title="6. Changes and contact">
        <p>
          We may update these terms and will post changes on this page. Questions: {CONTACT_EMAIL}
        </p>
      </Section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

import { PageHeading } from "@/components/ui/page-heading";
import { SITE } from "@/lib/constants";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/privacy",
  lang: "en",
  title: "Privacy policy · Riftbound info site",
  description: "How RIBA.GG handles personal data, accounts, analytics, advertising and your choices.",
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

export default function EnPrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeading title="Privacy policy" description={`Effective: ${UPDATED}`} />

      <p className="rounded-xl border border-line/70 bg-subcanvas/50 px-3.5 py-3 text-body-sm leading-relaxed text-ink-soft">
        This is an English summary of the{" "}
        <Link href="/privacy" className="font-bold text-primary-strong hover:underline">
          Korean privacy policy
        </Link>
        , which is the authoritative text. If the two differ, the Korean version applies.
      </p>

      <p className="mt-6 text-body-md leading-relaxed text-ink-soft">
        {SITE.nameEn} (the “site”) is an unofficial Riftbound TCG information site, not affiliated with
        Riot Games. We keep data collection to a minimum and handle it as described below.
      </p>

      <Section title="1. What we collect">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong className="text-ink">When you sign in with a social account:</strong> email address,
            nickname (or profile name) and profile image URL from the provider you choose (Google, Kakao
            or Discord).
          </li>
          <li>
            <strong className="text-ink">When you use the site:</strong> the decks and collections you
            save, and your posts, comments and likes.
          </li>
          <li>
            <strong className="text-ink">Automatically:</strong> access logs and usage statistics through
            Google Analytics, and advertising cookies through Google AdSense.
          </li>
        </ul>
      </Section>

      <Section title="2. Why we use it">
        <p>
          To sign you in, save your decks and collection, show community content, understand how the site
          is used, and serve ads that keep the site running. We do not sell your personal data.
        </p>
      </Section>

      <Section title="3. Cookies and third parties">
        <p>
          Google Analytics and Google AdSense may set cookies. You can block or delete cookies in your
          browser; some features may then work differently. See Google&apos;s own privacy policy for how
          Google handles advertising data.
        </p>
      </Section>

      <Section title="4. Retention">
        <p>
          Account data is kept while your account exists and deleted when you delete your account, except
          where the law requires us to keep records longer. Server and analytics logs are kept for a
          limited period.
        </p>
      </Section>

      <Section title="5. Your choices">
        <p>
          You can view and change your profile, and delete your saved decks and collection. To delete your
          account or ask about your data, email {CONTACT_EMAIL}.
        </p>
      </Section>

      <Section title="6. Contact">
        <p>Privacy questions: {CONTACT_EMAIL}</p>
      </Section>
    </div>
  );
}

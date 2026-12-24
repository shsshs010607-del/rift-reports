import type { Metadata } from "next";
import Link from "next/link";

import { PageHeading } from "@/components/ui/page-heading";
import { SITE } from "@/lib/constants";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/contact",
  lang: "en",
  title: "Contact · Riftbound corrections and inquiries",
  description:
    "How to reach the RIBA.GG team about card data errors, event results, store details, site bugs, or advertising and partnerships.",
});

const EMAIL = "contact@riba.gg";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-9 first:mt-0">
      <h2 className="font-display text-title-lg font-bold text-ink">{title}</h2>
      <div className="mt-2 space-y-2.5 text-body-md leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export default function EnContactPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeading
        title="Contact"
        description="Found something wrong, or have something to add? Let us know."
      />

      <p className="text-body-lg leading-relaxed text-ink">
        If a card stat is off, an event is missing, or a page will not load, send a note through one of the
        channels below. Reports are checked by hand and corrected here.
      </p>

      <Section title="What to send">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="text-ink">Card data errors</strong>: card name, set, what is wrong (stats,
            domain, keyword, translation) and the correct value.
          </li>
          <li>
            <strong className="text-ink">Event schedules and results</strong>: event name, date, venue,
            player count, standings and records, and a link that confirms it.
          </li>
          <li>
            <strong className="text-ink">Store corrections</strong>: store name, changed address or hours,
            and whether it closed.
          </li>
          <li>
            <strong className="text-ink">Site bugs</strong>: the page, what you tapped, your device and
            browser, and a screenshot if you have one.
          </li>
          <li>
            <strong className="text-ink">Advertising, partnerships and pitches</strong>: who you are, what
            you propose and the placement you have in mind.
          </li>
        </ul>
      </Section>

      <Section title="How to reach us">
        <div className="rounded-2xl border border-line bg-card p-5">
          <p className="text-label-md font-bold text-ink">Email</p>
          <a
            href={`mailto:${EMAIL}?subject=%5BREPORT%5D%20`}
            className="mt-1 inline-block break-all text-body-lg font-bold text-primary-strong underline"
          >
            {EMAIL}
          </a>
          <p className="mt-2 text-body-sm leading-relaxed text-ink-soft">
            Starting the subject with [REPORT], [BUG] or [PARTNERSHIP] helps sort it. Attach screenshots or
            card images if they help explain the issue.
          </p>
        </div>

        <p>
          The{" "}
          <a
            href={SITE.discord}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-strong underline"
          >
            RIBA.GG Discord
          </a>{" "}
          has a reports board. For short questions and quick back-and-forth, that is faster.
        </p>
        <p>
          Card trading happens on the{" "}
          <a
            href={SITE.naverCafe}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-strong underline"
          >
            Naver Cafe
          </a>
          . Posting there reaches more traders than a message to the site operator.
        </p>
      </Section>

      <Section title="Response time">
        <p>
          Email gets a reply within three business days. Card data corrections land with the next price or
          gallery refresh, which can take a few days. Event results are checked before they go on the page.
        </p>
        <p>
          Not every report leads to a change. Claims that cannot be confirmed against official material, or
          that duplicate something already verified, may be left out, and the reply will say why.
        </p>
      </Section>

      <Section title="What not to send">
        <p>
          Never send a resident registration number, payment card details or account passwords. The site
          does not mediate card trading disputes and does not get involved in problems between traders.
        </p>
        <p>
          For anything about personal data, read the{" "}
          <Link href="/en/privacy" className="text-primary-strong underline">
            privacy policy
          </Link>{" "}
          first. Account deletion and data correction requests also go to the email above.
        </p>
      </Section>

      <Section title="Advertising and partnerships">
        <p>
          We take proposals for display ads, sponsorship and affiliate links. For Riftbound products, events
          or card shop promotion, we read the proposal and reply with placement and format. Sponsored posts
          are labelled, and anything that does not help readers is turned down.
        </p>
      </Section>
    </div>
  );
}

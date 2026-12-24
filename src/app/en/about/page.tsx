import type { Metadata } from "next";
import Link from "next/link";

import { PageHeading } from "@/components/ui/page-heading";
import { SITE } from "@/lib/constants";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/about",
  lang: "en",
  title: "About RIBA.GG · Riftbound card DB and data sources",
  description:
    "RIBA.GG is a Riftbound (League of Legends TCG) info site that loads card text from Riot's official content API, with a card DB, tier list, deck builder and meta reports by a Korean tournament player.",
});

const UPDATED = "December 13, 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-9 first:mt-0">
      <h2 className="font-display text-title-lg font-bold text-ink">{title}</h2>
      <div className="mt-2 space-y-2.5 text-body-md leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export default function EnAboutPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeading title="About" description={`Last updated: ${UPDATED}`} />

      <p className="text-body-lg leading-relaxed text-ink">
        RIBA.GG is an information site for people playing Riftbound (League of Legends TCG) in Korea. Card text
        comes from Riot's official content API, and the site is built and run by a player who competes in Korean
        Riftbound events.
      </p>

      <Section title="What you can do here">
        <p>
          Cards, deck tools, event information and reading material sit in one place. The first goal is to
          let someone who just started the game look up a card name or a rule and keep playing.
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <Link href="/en/cards" className="text-primary-strong underline">
              Card DB
            </Link>
            : search the Origins, Proving Grounds and Spiritforged sets by their official Korean names, with
            stats, keywords, domains, rarity, printings and prices.
          </li>
          <li>
            <Link href="/en/sim/deck" className="text-primary-strong underline">
              Deck builder
            </Link>
            : start from a legend, fill the 39-card main deck, 12 runes and three battlefields, then test an
            opening hand and mulligan.
          </li>
          <li>
            <Link href="/en/tiers" className="text-primary-strong underline">
              Tier list
            </Link>
            : where each deck sits in the current meta, based on top finishes at Korean and international
            events.
          </li>
          <li>
            <Link href="/en/tournaments" className="text-primary-strong underline">
              Events
            </Link>{" "}
            and{" "}
            <Link href="/en/shops" className="text-primary-strong underline">
              local stores
            </Link>
            : Korean store events and card shops by region.
          </li>
          <li>
            <Link href="/en/reports" className="text-primary-strong underline">
              Reports
            </Link>
            : meta analysis, event recaps and new set previews.
          </li>
          <li>
            Also a{" "}
            <Link href="/en/sim/cut-calculator" className="text-primary-strong underline">
              Swiss cut calculator
            </Link>
            ,{" "}
            <Link href="/en/sim/origins" className="text-primary-strong underline">
              pack opening simulators
            </Link>
            , a{" "}
            <Link href="/en/cards/proxy" className="text-primary-strong underline">
              proxy printer
            </Link>
            , a{" "}
            <Link href="/en/glossary" className="text-primary-strong underline">
              glossary
            </Link>{" "}
            and a{" "}
            <Link href="/en/rules" className="text-primary-strong underline">
              beginner guide
            </Link>
            .
          </li>
        </ul>
      </Section>

      <Section title="Where the data comes from">
        <p>
          Card text comes from Riot's official content API (riftbound-content-v1), which the site calls through
          a production app, Rift-Reports, approved on Riot's developer portal. Card names, stats, rules text and
          image URLs arrive as Riot publishes them, and new sets or balance changes follow the source. Every set
          the API covers can be read in the{" "}
          <Link href="/en/cards/official" className="text-primary-strong underline">
            official card text
          </Link>{" "}
          section.
        </p>
        <p>
          Korean card names follow the official Korean card gallery at playriftbound.com. Cards the API provides
          in English only keep their English text. Unofficial translations and community nicknames are not
          used.
        </p>
        <p>
          Rules explanations summarise Riot's published Core Rules and official FAQ. When a ruling matters,
          the latest official rules always win.
        </p>
        <p>
          Event schedules and results are compiled from playriftbound.com announcements, store notices and
          tournament standings. Card prices are reference values converted to Korean won from TCGplayer and
          JustTCG listings, so they can differ from what cards actually sell for in Korea. Card images load
          from Riot's official image servers.
        </p>
      </Section>

      <Section title="How the site is run">
        <p>
          Everything here is free and readable without an account. Signing in is only for features that need
          personal data, such as saving decks and tracking a collection.
        </p>
        <p>
          Server and domain costs are covered by the ads shown on the page and by affiliate links. Ads are
          marked off from the content, affiliate links carry a disclosure, and advertisers have no say in
          what we write.
        </p>
      </Section>

      <Section title="Relationship with Riot Games">
        <p>
          Rift-Reports is an independent service not endorsed by or connected to Riot Games. Names, images and
          trademarks related to Riftbound and League of Legends belong to Riot Games and their respective
          owners.
        </p>
        <p>
          Card images and game terms are used for information only. If a rights holder asks, the material
          comes down. Use the{" "}
          <Link href="/en/contact" className="text-primary-strong underline">
            contact page
          </Link>
          .
        </p>
      </Section>

      <Section title="Who makes it">
        <p>
          The site opened in September 2026. It grew by filling in what was missing while preparing for
          events: Korean card name search, deck building, and a single place for store event schedules. When
          a set drops, the card DB and simulators are updated first; when an event ends, the results are
          written up.
        </p>
        <p>
          If something is wrong or missing, tell us through the{" "}
          <Link href="/en/contact" className="text-primary-strong underline">
            contact page
          </Link>
          . Card data corrections are made from reader reports.
        </p>
      </Section>

      <p className="mt-10 border-t border-line/70 pt-6 text-body-sm text-ink-soft">
        Contact:{" "}
        <a href="mailto:contact@riba.gg" className="text-primary-strong underline">
          contact@riba.gg
        </a>
        {" · "}
        <a
          href={SITE.discord}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary-strong underline"
        >
          Discord
        </a>
      </p>
    </div>
  );
}

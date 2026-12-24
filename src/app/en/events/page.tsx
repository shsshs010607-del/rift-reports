import type { Metadata } from "next";

import { EventsView } from "@/views/events-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/events",
  lang: "en",
  title: "Riftbound event schedule · Korea store events",
  description:
    "Riftbound store qualifiers and Nexus Nights across Korea. Round 1 bye trial stores, capacity, entry fee and sign-up links in one schedule.",
});

export const revalidate = 1800;

export default function EnEventsPage() {
  return <EventsView lang="en" />;
}

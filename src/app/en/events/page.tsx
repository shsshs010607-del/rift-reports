import type { Metadata } from "next";

import { EventsView } from "@/views/events-view";
import { pageMeta } from "@/lib/seo/meta";
import { getEventsData } from "@/lib/events-data";

export const metadata: Metadata = pageMeta({
  path: "/events",
  lang: "en",
  title: "Riftbound event schedule · Korea store events",
  description:
    "Riftbound store qualifiers and Nexus Nights across Korea. Round 1 bye trial stores, capacity, entry fee and sign-up links in one schedule.",
});

export const revalidate = 60;

export default async function EnEventsPage() {
  const data = await getEventsData();
  return <EventsView lang="en" data={data} />;
}

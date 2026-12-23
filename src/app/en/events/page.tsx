import type { Metadata } from "next";

import { EventsView } from "@/views/events-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Event schedule",
  description:
    "Riftbound store qualifiers and Nexus Nights across Korea. Round 1 bye trial stores, capacity, entry fee and sign-up links in one schedule.",
  alternates: pageAlternates("/events", "en"),
};

export const revalidate = 1800;

export default function EnEventsPage() {
  return <EventsView lang="en" />;
}

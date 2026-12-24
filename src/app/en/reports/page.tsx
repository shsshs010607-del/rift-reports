import type { Metadata } from "next";

import { ReportsView } from "@/views/reports-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/reports",
  lang: "en",
  title: "Riftbound reports · meta and tournament recaps",
  description:
    "Riftbound meta analysis, tournament recaps and card reviews from the RIBA.GG team.",
});

export const revalidate = 1800;

export default function EnReportsPage() {
  return <ReportsView lang="en" />;
}

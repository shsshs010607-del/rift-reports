import type { Metadata } from "next";

import { ReportsView } from "@/views/reports-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Reports",
  description:
    "Riftbound meta analysis, tournament recaps and card reviews from the RIBA.GG team.",
  alternates: pageAlternates("/reports", "en"),
};

export const revalidate = 1800;

export default function EnReportsPage() {
  return <ReportsView lang="en" />;
}

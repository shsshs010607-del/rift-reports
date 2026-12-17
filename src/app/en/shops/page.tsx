import type { Metadata } from "next";

import { ShopsView } from "@/views/shops-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Local stores",
  description: "Riftbound card shops and sanctioned stores across Korea, by region.",
  alternates: pageAlternates("/shops", "en"),
};
export const revalidate = 3600;

export default function EnShopsPage() {
  return <ShopsView lang="en" />;
}

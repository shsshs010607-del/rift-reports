import type { Metadata } from "next";

import { ShopsView } from "@/views/shops-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/shops",
  lang: "en",
  title: "Riftbound card shops in Korea · by region",
  description: "Riftbound card shops and sanctioned stores across Korea, by region.",
});
export const revalidate = 3600;

export default function EnShopsPage() {
  return <ShopsView lang="en" />;
}

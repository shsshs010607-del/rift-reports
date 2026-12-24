import type { Metadata } from "next";

import { TiersView } from "@/views/tiers-view";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/tiers",
  lang: "en",
  title: "Riftbound deck tier list · Spiritforged meta",
  description:
    "Riftbound deck tier list for the current meta (S · A · B · C · Z), with tournament decklists for every legend.",
});

export const revalidate = 1800;

export default function EnTiersPage() {
  return <TiersView lang="en" />;
}

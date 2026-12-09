import type { Metadata } from "next";

import { TiersView } from "@/views/tiers-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Deck tier list",
  description:
    "Riftbound deck tier list for the current meta (S · A · B · C · Z), with tournament decklists and an MBTI deck finder.",
  alternates: pageAlternates("/tiers"),
};

export const revalidate = 1800;

export default function EnTiersPage() {
  return <TiersView lang="en" />;
}

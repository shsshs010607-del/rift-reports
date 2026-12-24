import type { Metadata } from "next";

import { HomeView, HOME_REVALIDATE } from "@/views/home-view";
import { pageMeta, HOME_META } from "@/lib/seo/meta";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  path: "/",
  lang: "en",
  title: HOME_META.en.title,
  description: HOME_META.en.description,
  absoluteTitle: HOME_META.en.title,
});

export default function EnHomePage() {
  return <HomeView lang="en" />;
}

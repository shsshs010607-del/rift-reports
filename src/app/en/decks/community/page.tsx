import { redirect } from "next/navigation";

/** 짧은 공유 주소: /en/decks/community → /en/decks?tab=community */
export default function EnCommunityDecksRedirectPage() {
  redirect("/en/decks?tab=community");
}

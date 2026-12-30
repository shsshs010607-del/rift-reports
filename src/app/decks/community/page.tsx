import { redirect } from "next/navigation";

/** 짧은 공유 주소: /decks/community → /decks?tab=community */
export default function CommunityDecksRedirectPage() {
  redirect("/decks?tab=community");
}

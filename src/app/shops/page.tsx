import type { Metadata } from "next";

import { ShopsView } from "@/views/shops-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = { title: "주변 매장", alternates: pageAlternates("/shops") };
export const revalidate = 3600; // 매장·이벤트는 카페 동기화(3시간)·관리자 액션이 반영

export default function ShopsPage() {
  return <ShopsView lang="ko" />;
}

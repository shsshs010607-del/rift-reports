import type { Metadata } from "next";

import { ReportsView } from "@/views/reports-view";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "리포트",
  alternates: pageAlternates("/reports"),
};
export const revalidate = 1800; // 발행·수정은 관리자 액션이 revalidatePath 로 즉시 반영

export default function ReportsListPage() {
  return <ReportsView lang="ko" />;
}

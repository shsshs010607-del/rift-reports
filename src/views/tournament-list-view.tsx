import { Info } from "lucide-react";

import { PageHeading } from "@/components/ui/page-heading";
import { InfoGuide } from "@/components/seo/info-guide";
import { PAGE_GUIDES } from "@/content/guides";
import { CARD_SETS, KO_STANDARD_SET_CODES } from "@/lib/constants";
import { getTournaments } from "@/lib/queries";
import { TournamentsView } from "@/components/tournaments/tournaments-view";
import { pick, type Lang } from "@/lib/i18n";

export async function TournamentListView({ lang }: { lang: Lang }) {
  const all = await getTournaments();

  return (
    <div>
      <PageHeading
        title={pick(lang, "다가오는 대회", "Upcoming events")}
        description={pick(
          lang,
          "한국 스탠다드(Standard) 포맷 기준 · 공인 매장 대회 · 커뮤니티 토너먼트 · 공식 이벤트",
          "Korean Standard format · sanctioned store events · community tournaments · official events",
        )}
      />
      <p className="-mt-4 mb-4 text-body-sm text-ink-soft/80">
        {pick(lang, "현재 스탠다드 사용 세트:", "Sets in Standard:")}{" "}
        {CARD_SETS.filter((s) => (KO_STANDARD_SET_CODES as readonly string[]).includes(s.code))
          .map((s) => `${s.code} ${lang === "en" ? s.name : s.label}`)
          .join(" · ")}
      </p>

      <p className="mb-6 flex items-start gap-2 rounded-2xl border border-line bg-subcanvas/50 p-4 text-body-sm text-ink-soft">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary-strong" />
        {pick(
          lang,
          "각 대회의 참가 방법(사전 접수·현장 접수 등)은 매장마다 다를 수 있습니다. 참가 전 꼭 해당 매장의 공지를 확인하시고 매장 안내를 따라주세요.",
          "Registration (pre-registration or on-site) varies by store. Check the store's own notice before you go and follow their instructions.",
        )}
      </p>

      {all.length === 0 ? (
        <p className="rounded-2xl border border-line bg-card p-10 text-center text-body-md text-ink-soft">
          {pick(
            lang,
            "등록된 대회가 없습니다. 대회 정보는 운영진이 등록합니다.",
            "No events registered yet. Events are added by the RIBA.GG team.",
          )}
        </p>
      ) : (
        <TournamentsView tournaments={all} />
      )}

      <InfoGuide doc={PAGE_GUIDES.tournaments[lang]} id="tournaments-guide" />
    </div>
  );
}

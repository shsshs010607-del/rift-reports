import { PageHeading } from "@/components/ui/page-heading";
import { DecksHub } from "@/components/decks/decks-hub";
import type { DeckCardIndex } from "@/components/decks/meta-deck-browser";
import { CoupangPick } from "@/components/partner/coupang-pick";
import { getMetaDecks, type MetaDeckView } from "@/lib/meta-decks";
import { getCardService } from "@/lib/services/cardService";
import { buildDeckRefMaps, parseDeckCodeRefs } from "@/lib/deck/deck-code";
import { resolveCardText } from "@/lib/types/card";
import { pick, type Lang } from "@/lib/i18n";
import type { CommunityLegendInfo } from "@/lib/community-decks";

type DecksPageData = {
  /** legend_ref(A299) → 레전드 아트 URL */
  images: Record<string, string>;
  /** 카드 ref(A299) → 덱 미리보기·텍스트 복사용 이름(표시명·영문명·한글명)·타입 */
  index: DeckCardIndex;
  /** 전설 ref → 이름·아트·영역 (유저 덱 탭의 필터 칩·카드 아트용) */
  legends: Record<string, CommunityLegendInfo>;
};

/** 카드 서비스에서 한 번만 받아 덱 아트·덱 구성 인덱스·전설 색인을 함께 만든다. */
async function decksPageData(decks: MetaDeckView[], lang: Lang): Promise<DecksPageData> {
  try {
    const cards = await getCardService().getAllCards();
    const { refById } = buildDeckRefMaps(cards);

    const images: Record<string, string> = {};
    const legends: Record<string, CommunityLegendInfo> = {};
    for (const c of cards) {
      if (c.type !== "legend") continue;
      const ref = refById.get(c.id);
      if (!ref) continue;
      const img = c.imageUrl ?? c.localization.en.imageUrl;
      if (img && !images[ref]) images[ref] = img;
      if (!legends[ref]) {
        legends[ref] = {
          n: resolveCardText(c, "ko").name,
          en: c.localization.en.name,
          ko: c.localization.ko?.name ?? c.name,
          img: img ?? null,
          domains: c.domains,
        };
      }
    }

    // 덱 코드에 실제로 등장하는 ref 만 남긴다(전체 카드맵을 클라이언트로 보내지 않는다).
    // 전설·챔피언 ref 는 수량(q) 없이 앞 구간에만 있어서, 정규식만으로는 빠진다 —
    // 파서로 풀어 네 구간을 모두 모은다(복사 텍스트에 전설·챔피언 이름이 ref 로 찍히던 원인).
    const used = new Set<string>();
    for (const d of decks) {
      const parsed = parseDeckCodeRefs(d.deck_code);
      if (!parsed) continue;
      if (parsed.legendRef) used.add(parsed.legendRef);
      if (parsed.championRef) used.add(parsed.championRef);
      for (const e of parsed.main) used.add(e.ref);
      for (const e of parsed.side) used.add(e.ref);
    }
    const index: DeckCardIndex = {};
    for (const c of cards) {
      const ref = refById.get(c.id);
      if (!ref || !used.has(ref)) continue;
      index[ref] = {
        n: resolveCardText(c, lang).name,
        en: c.localization.en.name,
        ko: c.localization.ko?.name ?? c.name,
        t: c.type,
      };
    }
    return { images, index, legends };
  } catch {
    return { images: {}, index: {}, legends: {} };
  }
}

export async function DecksView({ lang }: { lang: Lang }) {
  const decks = await getMetaDecks();
  const { images, index, legends } = await decksPageData(decks, lang);

  return (
    <div>
      <PageHeading
        title={pick(lang, "덱", "Decks")}
        description={pick(
          lang,
          "한국 스탠다드(OGN·OGS·SFD) 대회 덱리스트와 유저가 올린 덱 레시피. 덱 구성을 펼쳐 보고 시뮬레이터로 바로 열 수 있습니다.",
          "Tournament decklists for the Korean Standard card pool (OGN · OGS · SFD) and decks posted by players. Expand a list or open it straight in the deck builder.",
        )}
      />

      <DecksHub lang={lang} metaDecks={decks} images={images} cardIndex={index} legends={legends} />

      <CoupangPick className="mt-10" />
    </div>
  );
}

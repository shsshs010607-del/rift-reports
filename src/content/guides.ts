import type { GuideDoc } from "@/components/seo/info-guide";

/**
 * 도구·목록 화면 하단 안내 글 (한국어 / 영어).
 *
 * 각 화면이 실제로 무엇을 하는지, 어떤 규칙과 기준으로 계산하는지, 처음 쓰는 사람이
 * 걸리는 지점을 본문 텍스트로 남긴다. 화면 위젯을 그대로 옮겨 적지 않고 설명을 붙인다.
 */
export const PAGE_GUIDES: Record<
  "deck" | "shops" | "tiers" | "tournaments" | "cutCalculator" | "proxy" | "events",
  { ko: GuideDoc; en: GuideDoc }
> = {
  deck: {
    ko: {
      title: "덱 시뮬레이터 사용법과 덱 구성 규칙",
      intro:
        "처음 열면 화면이 복잡해 보일 수 있습니다. 위쪽 단계 표시를 따라 전설부터 채우면 순서대로 덱이 완성됩니다. 아래에 덱 규칙과 저장·공유 방법, 자주 걸리는 부분을 정리했습니다.",
      sections: [
        {
          heading: "스탠다드 덱 구성",
          paragraphs: [
            "리프트바운드 스탠다드 덱은 전설 1장, 선발 챔피언 1장, 주 덱 39장, 룬 12장, 전장 3장으로 맞춥니다. 주 덱과 사이드덱을 합쳐서 같은 이름의 카드는 3장까지 넣을 수 있습니다. 사이드덱은 10장까지 채울 수 있고, 대회에서는 게임 사이에 주 덱과 카드를 바꿔 넣는 데 씁니다.",
            "전설을 고르면 그 전설의 영역이 덱 전체의 기준이 됩니다. 카드 목록에는 영역이 맞는 카드만 남고, 룬도 전설 색에 맞춰 자동으로 채워집니다. 두 색 전설이면 6장씩, 한 색 전설이면 12장이 들어갑니다. 룬을 7대5처럼 다르게 나누고 싶으면 덱 목록에서 룬 수량을 직접 고치면 됩니다.",
          ],
        },
        {
          heading: "채우는 순서",
          paragraphs: [
            "단계 막대는 전설, 선발 챔피언, 주 덱, 전장, 룬 순서로 되어 있습니다. 각 단계를 누르면 그 칸에 들어갈 수 있는 카드만 보여서, 전체 카드 더미를 뒤지지 않아도 됩니다.",
            "카드를 누르면 덱에 담기고, 여러 장을 넣으려면 오른쪽 덱 목록에서 수량을 올리면 됩니다. 잘못 넣었으면 덱 목록에서 수량을 줄이거나 빼면 됩니다. 주 덱이 39장을 넘거나 이름당 3장을 넘으면 화면 위에 규칙 위반 개수가 표시되니, 표시가 사라질 때까지 수량을 맞추면 됩니다.",
          ],
        },
        {
          heading: "오프닝 핸드와 멀리건",
          paragraphs: [
            "덱을 채운 뒤 오른쪽 샘플 핸드 탭을 열면 오프닝 4장을 뽑아 볼 수 있습니다. 멀리건은 한 번 할 수 있고 최대 2장까지 덱 아래로 보냅니다. 실제 게임과 같은 방식이라 초반에 손이 막히는 덱인지 확인하는 데 쓰기 좋습니다.",
            "뽑기는 무작위라서 결과가 매번 다릅니다. 여러 번 돌려 보면서 2코 이하 카드가 몇 장 잡히는지 보면 덱의 초반 안정성을 가늠할 수 있습니다.",
          ],
        },
        {
          heading: "저장과 공유",
          paragraphs: [
            "덱은 덱 코드와 주소로 공유됩니다. 공유 버튼을 누르면 짧은 링크가 만들어지고, 받은 사람은 링크를 열어 같은 덱을 그대로 불러옵니다. 로그인하지 않아도 링크는 동작합니다.",
            "로그인하면 내 덱으로 저장해 두고 나중에 이어서 고칠 수 있습니다. 덱 이미지 저장 버튼을 누르면 덱 리스트가 PNG로 내려가서 커뮤니티나 카페에 올리기 편합니다. 다른 곳에서 짠 덱은 텍스트를 붙여넣어 가져올 수 있습니다.",
          ],
        },
        {
          heading: "자주 묻는 질문",
          bullets: [
            "카드가 목록에 안 보여요: 전설을 아직 고르지 않았거나, 고른 전설의 영역 밖 카드일 수 있습니다. 탭을 전체로 바꾸면 모든 카드가 나옵니다.",
            "2탄 카드가 안 보여요: 세트 필터가 걸려 있는지 확인하세요. 카드 DB는 오리진, 증명의 전장, 스피릿포지드 세 세트를 다룹니다.",
            "덱이 저장되지 않아요: 로그인 상태를 확인하세요. 로그인하지 않아도 공유 링크와 덱 코드는 만들 수 있습니다.",
            "인쇄하고 싶어요: 카드 정보의 프록시 출력에서 덱 코드나 공유 링크를 붙여넣으면 덱의 모든 카드를 불러옵니다.",
          ],
        },
      ],
    },
    en: {
      title: "How to use the deck builder",
      intro:
        "The builder looks busy at first. Follow the step bar from the legend down and the deck fills in order. Below is what the rules require, how saving and sharing work, and the parts people trip over.",
      sections: [
        {
          heading: "Deck construction",
          paragraphs: [
            "A Standard Riftbound deck is one legend, one chosen champion, a 39-card main deck, 12 runes and three battlefields. Across the main deck and sideboard you can run up to three copies of any card by name. The sideboard holds up to ten cards and is for swapping cards between games at an event.",
            "Picking a legend sets the deck's domains. The card pool narrows to cards in those domains and runes fill in automatically: six of each for a two-domain legend, twelve for a single-domain legend. For an uneven split such as 7 and 5, edit the rune counts in the deck list.",
          ],
        },
        {
          heading: "The order to fill",
          paragraphs: [
            "The step bar runs legend, chosen champion, main deck, battlefields, runes. Each step shows only the cards that can go in that zone, so you never dig through the whole pool.",
            "Tap a card to add it, then raise the quantity in the deck list for extra copies. To take something out, lower or remove it in the deck list. If the main deck goes over 39 cards or a name passes three copies, the header shows how many rule issues are left.",
          ],
        },
        {
          heading: "Opening hand and mulligan",
          paragraphs: [
            "Once the deck is filled, open the sample hand tab to draw four cards. You get one mulligan and can put up to two cards on the bottom, as in the real game, which makes it a quick check for clunky openings.",
            "Draws are random, so run it a few times and watch how often a two-cost or cheaper card shows up. That says more about early stability than a single draw.",
          ],
        },
        {
          heading: "Saving and sharing",
          paragraphs: [
            "Decks travel as a deck code or a link. The share button makes a short link that opens the same deck for anyone, signed in or not.",
            "Signed-in users can save a deck and edit it later. The save image button downloads the deck list as a PNG for community posts. Decks built elsewhere can be pasted in through the import dialog.",
          ],
        },
        {
          heading: "Common questions",
          bullets: [
            "A card is missing from the pool: you may not have picked a legend yet, or the card falls outside its domains. Switch the tab to All to see every card.",
            "I can't find set two cards: check the set filter. The card database covers Origins, Proving Grounds and Spiritforged.",
            "My deck won't save: check that you are signed in. Share links and deck codes work without an account.",
            "I want to print proxies: the proxy printer on the card pages accepts a deck code or share link and pulls in every card.",
          ],
        },
      ],
    },
  },

  shops: {
    ko: {
      title: "매장 찾는 법과 대회 준비",
      intro:
        "가까운 카드샵을 찾고, 처음 방문할 때 무엇을 확인하면 좋은지 정리했습니다.",
      sections: [
        {
          heading: "이 목록에 담긴 매장",
          paragraphs: [
            "리프트바운드를 취급하는 국내 카드샵과 공인샵을 지역별로 모았습니다. 공식 대회를 여는 매장과 커뮤니티에 올라온 매장 정보를 정리한 것이라, 아직 빠져 있는 매장이 있을 수 있습니다.",
            "이름 옆의 공인샵 표시는 라이엇 공식 대회를 열 수 있는 매장에 붙습니다. 대회를 열지 않아도 카드와 부스터를 파는 매장은 목록에 함께 들어 있습니다.",
            "목록은 매장 대회 일정이 새로 올라오거나 제보가 들어올 때 함께 손봅니다. 지역 탭에서 시·도를 고르거나 검색창에 매장 이름, 동네 이름을 넣으면 빠르게 찾을 수 있습니다. 지도가 열리지 않으면 목록의 주소를 확인하세요.",
          ],
        },
        {
          heading: "처음 가기 전에 확인할 것",
          bullets: [
            "영업시간: 목록의 시간은 바뀔 수 있으니 방문 전에 전화로 확인하는 편이 안전합니다.",
            "재고: 새 세트는 출시 직후 박스가 빨리 빠집니다. 예약을 받는지, 낱팩만 있는지 물어보세요.",
            "대회 접수: 사전 접수인지 현장 접수인지, 정원이 몇 명인지 매장마다 다릅니다.",
            "참가비와 상품: 현금만 받는 매장도 있으니 준비해 가면 편합니다.",
            "카드 매입: 낱장 매입을 하는 매장이 있습니다. 팔 카드가 있다면 매입 목록을 미리 물어보세요.",
            "대회 일정: 매장 대회 공지는 홈페이지보다 카페나 디스코드에 먼저 올라오는 경우가 많습니다.",
            "가는 길: 매장 이름을 누르면 카카오맵 검색으로 이어집니다.",
          ],
        },
        {
          heading: "매장 대회는 이렇게 나뉩니다",
          paragraphs: [
            "넥서스 나이트는 매주 열리는 캐주얼 대회입니다. 참가비가 낮거나 무료이고 상품은 프로모 팩 위주라 처음 나가기에 부담이 적습니다.",
            "스토어 예선은 상위 대회로 이어지는 매장 예선입니다. 덱리스트를 준비해야 하고 라운드도 길게 돌아갑니다. 대회 이름에 세트 이름이 붙는 경우가 있습니다.",
            "매장이 자체적으로 여는 커뮤니티 토너먼트도 있습니다. 형식과 상품이 매장마다 달라서 공지사항을 읽어 보는 게 좋습니다.",
          ],
        },
        {
          heading: "정보가 틀렸을 때",
          paragraphs: [
            "주소나 영업시간이 바뀌었거나 폐업한 매장이 있으면 문의 페이지로 알려 주세요. 확인한 뒤 목록에 반영합니다. 제보에 매장 이름과 확인한 날짜를 함께 적어 주면 반영이 빠릅니다.",
          ],
        },
      ],
    },
    en: {
      title: "Finding a store and getting ready for an event",
      intro: "Where the store list comes from, and what to check before your first visit.",
      sections: [
        {
          heading: "What is in this list",
          paragraphs: [
            "We collect Korean card shops and sanctioned stores that carry Riftbound, sorted by region. The list is built from official event hosts and store information shared in communities, so a few stores are probably still missing.",
            "The sanctioned badge marks stores that can run official Riot events. Stores that sell cards and boosters without running events are listed too.",
          ],
        },
        {
          heading: "Before you go",
          bullets: [
            "Opening hours: times change, so a quick call before you travel saves a wasted trip.",
            "Stock: new sets sell out fast. Ask whether they take box reservations or only have single packs.",
            "Registration: pre-registration or on the day, and the player cap, differ by store.",
            "Entry fee and prizes: some stores take cash only.",
            "Directions: tap a store name to open a Kakao Map search.",
          ],
        },
        {
          heading: "Types of store events",
          paragraphs: [
            "Nexus Night runs weekly and is the casual option. Entry is free or cheap and prizes are mostly promo packs, which makes it the easiest first event.",
            "A Store Qualifier feeds into a larger event. Expect a decklist requirement and a longer run of rounds.",
            "Stores also run their own community tournaments, with formats and prizes that vary, so read the store's notice.",
          ],
        },
        {
          heading: "Corrections",
          paragraphs: [
            "If a store moved, changed hours or closed, tell us through the contact page and we will update the list.",
          ],
        },
      ],
    },
  },

  tiers: {
    ko: {
      title: "티어리스트 기준과 읽는 법",
      intro:
        "티어는 최근 대회에서 어떤 덱이 어디까지 올라갔는지를 정리한 참고표입니다. 순위 자체보다 어떤 결과가 반영됐는지 함께 보세요. 지금 목록은 2탄 스피릿포지드 메타 기준입니다.",
      sections: [
        {
          heading: "무엇을 보고 나눴나",
          paragraphs: [
            "국제 대회와 국내 대회의 상위 입상 결과를 봅니다. 한 대회에서 한 번 우승한 덱보다 여러 대회에서 꾸준히 상위에 오른 덱을 위에 둡니다. 상위권에서 자주 보이는 덱은 상대가 대비를 많이 하기 때문에, 티어가 높다고 승률이 자동으로 올라가지는 않습니다.",
            "S는 상위 입상이 몰린 덱, A는 우승권까지 노릴 수 있는 덱, B는 무난하게 돌아가는 덱, C는 특정 상대를 노리는 덱, Z는 비주류 덱으로 묶었습니다.",
            "상위 입상이 한두 번뿐인 덱은 낮은 티어에 두기도 합니다. 실력 좋은 플레이어가 잡았을 때만 성적이 나오는 경우가 많아서, 반복해서 결과가 나올 때까지 지켜보는 편이 안전합니다.",
          ],
        },
        {
          heading: "티어보다 중요한 것",
          paragraphs: [
            "같은 덱이라도 플레이어 숙련도와 사이드 구성에 따라 결과가 크게 갈립니다. 처음 덱을 고른다면 안정적인 B티어 덱부터 익히는 편이 낫습니다. 손에 익은 덱을 두고 티어만 보고 갈아타면 성적이 떨어지기 쉽습니다.",
            "대회장에서는 상대 덱 분포가 중요합니다. 상위 라운드에 특정 덱이 몰려 있다면 그 덱을 잡는 카드를 사이드에 넣어 준비하세요. 사이드는 10장까지 넣을 수 있습니다.",
            "사이드를 짤 때는 상대가 어떤 카드로 내 덱을 막는지부터 생각해 보세요. 초반을 버티는 카드, 상대 전장을 정리하는 카드, 게임을 끝내는 카드를 나눠 넣으면 10장 안에서 균형을 잡기 쉽습니다.",
          ],
        },
        {
          heading: "화면 사용법",
          paragraphs: [
            "덱 타일을 누르면 등록된 메타 덱 리스트로 이동합니다. 리스트가 아직 없으면 시뮬레이터에서 바로 덱을 짜 볼 수 있습니다. 타일 아래 한 줄은 덱 타입과 운영 요약입니다.",
          ],
        },
        {
          heading: "업데이트",
          paragraphs: [
            "새 세트가 나오거나 금지 카드가 바뀌면 목록을 다시 손봅니다. 큰 대회가 끝난 뒤에도 상위 입상 결과를 반영합니다. 시즌 초반에는 표본이 적어서 티어가 빠르게 흔들릴 수 있습니다. 티어가 갑자기 바뀐 것처럼 보이면 밴 공지나 신세트 일정부터 확인해 보세요.",
          ],
        },
      ],
    },
    en: {
      title: "How the tier list is built",
      intro:
        "A tier list summarises where decks have been finishing in recent events. Read it together with the results behind each placement. The current list covers the Spiritforged meta.",
      sections: [
        {
          heading: "What goes into it",
          paragraphs: [
            "We look at top finishes from international and Korean events. A deck that keeps appearing near the top across several events sits above a deck that won once. High-tier decks also draw more sideboard hate, so a high tier does not mean a free win rate.",
            "S is where top finishes cluster, A can win an event, B is solid, C targets a specific matchup, and Z is off-meta.",
          ],
        },
        {
          heading: "What matters more than the tier",
          paragraphs: [
            "Results swing with player skill and sideboard choices. If you are new, learn a stable B-tier deck first. Switching decks every week to chase tiers usually costs more wins than it gains.",
            "At an event the deck spread matters. If one deck is all over the later rounds, pack the cards that beat it in your ten-card sideboard.",
          ],
        },
        {
          heading: "Using the page",
          paragraphs: [
            "Tap a deck tile to open its registered decklist, or the builder when no list is up yet. The line under each tile gives the deck type and how it plays.",
          ],
        },
        {
          heading: "Updates",
          paragraphs: [
            "The list is revised when a set drops or a ban changes the format, and after major events. Early in a season the sample is small, so tiers move quickly.",
          ],
        },
      ],
    },
  },

  tournaments: {
    ko: {
      title: "대회 정보 이용 안내",
      intro: "대회 목록이 어떤 기준으로 정리되는지, 참가 전에 무엇을 준비하면 좋은지 적었습니다.",
      sections: [
        {
          heading: "어떤 대회가 올라오나",
          paragraphs: [
            "공식 이벤트, 매장 대회, 커뮤니티 토너먼트를 함께 모읍니다. playriftbound.com에 등록된 일정과 매장 공지를 바탕으로 정리하고, 커뮤니티에서 제보한 일정도 넣습니다.",
            "종료된 대회는 일정 기간이 지나면 목록에서 내려갑니다. 규모가 큰 대회는 결과를 결산 리포트로 따로 정리합니다.",
            "대회 페이지에는 주최, 장소, 시작 시간, 참가비, 신청 링크가 정리됩니다. 비어 있는 항목은 주최 쪽 공지에서 확인되지 않은 것이라 일부러 비워 두었습니다.",
          ],
        },
        {
          heading: "준비물",
          bullets: [
            "덱리스트: 대회에 따라 종이 덱리스트나 앱 제출을 요구합니다. 제출 형식은 매장 공지를 확인하세요.",
            "덱과 슬리브: 39장 주 덱과 사이드덱을 슬리브에 넣고 덱박스에 담아 갑니다.",
            "다이스와 카운터: 피해와 자원을 표시할 도구가 필요합니다.",
            "참가비: 현장 결제가 많은 편이라 현금을 준비하면 편합니다.",
            "신분증: 공식 대회는 본인 확인을 요구할 수 있습니다.",
            "물과 간식: 라운드가 길게 이어지는 대회는 쉬는 시간이 짧습니다.",
          ],
        },
        {
          heading: "접수 방식",
          paragraphs: [
            "사전 접수와 현장 접수가 매장마다 다릅니다. 정원이 차면 사전 접수만 받는 곳도 있으니, 일정이 맞으면 미리 연락해 두는 편이 좋습니다. 시작 시간에 늦으면 자리가 없을 수 있습니다.",
          ],
        },
        {
          heading: "대회 당일 흐름",
          paragraphs: [
            "매장 대회는 보통 스위스 라운드로 진행되고, 인원에 따라 정해진 승수에 먼저 도달한 사람이 컷에 들어갑니다. 라운드 수와 컷 기준은 대회 공지에 적혀 있으니 시작 전에 확인하세요.",
            "대회 시작 전에 덱리스트를 제출하고, 라운드마다 상대와 인사를 나눈 뒤 주사위로 선공을 정합니다. 제한 시간 안에 게임을 끝내지 못하면 무승부가 되니, 초반부터 템포를 잡아 두는 편이 좋습니다.",
          ],
        },
        {
          heading: "결과 제보",
          paragraphs: [
            "대회를 열었거나 참가했다면 순위와 전적을 보내 주세요. 확인한 뒤 대회 페이지에 정리하고, 참가 인원이 많은 대회는 결산 리포트로 남깁니다. 제보는 문의 페이지나 디스코드로 받습니다.",
          ],
        },
        {
          heading: "목록 사용법",
          paragraphs: [
            "지역, 대회 종류, 진행 상태로 목록을 걸러 볼 수 있고 달력 보기로 한 달 일정을 한눈에 볼 수 있습니다. 대회 이름을 누르면 장소와 시간, 참가 링크가 나옵니다.",
          ],
        },
      ],
    },
    en: {
      title: "About the event listings",
      intro: "How events get listed, and what to bring.",
      sections: [
        {
          heading: "What gets listed",
          paragraphs: [
            "Official events, store events and community tournaments are all collected here. Schedules come from playriftbound.com and store notices, plus events readers send in.",
            "Finished events drop off after a while. The larger ones get a written recap.",
          ],
        },
        {
          heading: "What to bring",
          bullets: [
            "Decklist: some events want a paper list or an app submission. Check the store notice for the format.",
            "Deck and sleeves: the 39-card main deck and sideboard, sleeved and in a deck box.",
            "Dice and counters: you need a way to track damage and resources.",
            "Entry fee: many stores take cash on the day.",
            "ID: official events may check who you are.",
          ],
        },
        {
          heading: "Registration",
          paragraphs: [
            "Stores handle sign-ups differently. Some only take pre-registration once the cap is close, so message ahead if the date matters to you. Arriving after the start can mean no seat.",
          ],
        },
        {
          heading: "Sending results",
          paragraphs: [
            "If you ran or played in an event, send the standings and records. We add them to the event page, and bigger events become recaps. Use the contact page or the Discord server.",
          ],
        },
        {
          heading: "Using the list",
          paragraphs: [
            "Filter by region, event type and status, or switch to the calendar for a month view. Tap an event for the venue, time and registration link.",
          ],
        },
      ],
    },
  },

  cutCalculator: {
    ko: {
      title: "스위스 컷 계산기 사용법",
      intro:
        "대회 규모와 전적을 넣으면 컷에 들 확률을 계산합니다. 숫자를 읽는 법과 OMW% 타이브레이커 활용법을 정리했습니다.",
      sections: [
        {
          heading: "대회 설정과 내 전적",
          paragraphs: [
            "매장·리저널·메이저 프리셋은 32명 5라운드 Top 4, 128명 8라운드 Top 8, 512명 11라운드 Top 8입니다. 공지와 다르면 참가자 수와 라운드, 컷 인원을 직접 바꾸면 됩니다.",
            "내 전적에는 지금까지의 승·패·무를 넣습니다. 매치 승 3점, 무 1점, 패 0점이라 4승 1패는 12점입니다. 남은 라운드의 매치 승률은 기본 50%이고, 최근 성적이 다르면 상세 설정에서 조정합니다.",
          ],
        },
        {
          heading: "결과 읽는 법",
          paragraphs: [
            "맨 위 컷 진출 확률은 지금 전적으로 상위 컷에 들 확률입니다. 컷 승점은 컷 마지막 자리가 주로 몇 점에서 형성되는지 10~90% 구간과 함께 보여 줍니다. 사실상 확정 승점은 그 점수 이상이면 진출이 거의 굳는 선입니다.",
            "남은 경기 승점별 컷 확률 표에서는 몇 점을 더 따면 컷에 드는지 한 줄씩 보여 줍니다. 기준선이 진출 확률 50% 이상이 되는 첫 승점입니다.",
          ],
        },
        {
          heading: "OMW%와 GW% 타이브레이커",
          paragraphs: [
            "승점이 같으면 OMW%(상대들의 평균 매치 승률), GW%(게임 승률), OGW% 순으로 순위가 갈립니다. 같은 승점에서 OMW%가 높으면 컷에 들고, 낮으면 탈락합니다.",
            "상대 전적을 알면 상세 설정의 내 OMW%에 넣어 정확도를 높입니다. 비워 두면 같은 승점대 평균으로 추정합니다. 상세 분석에서는 컷 경계 동점 판 중 몇 명이 진출했는지, 마지막 진출자와 첫 탈락자의 평균 OMW% 차이를 보여 줍니다.",
            "초반에 강한 상대를 이기거나 상위권과 접전을 치르면 OMW%가 올라가고, 약한 상대만 만나면 같은 승점에서 밀릴 수 있습니다. 최종 라운드 ID는 상세 설정에서 켜고 끌 수 있고, 켜면 무승부 1점이 더해집니다.",
          ],
        },
        {
          heading: "계산 가정과 한계",
          bullets: [
            "지난 라운드는 승률 50%로 돌리고 남은 라운드는 같은 승점 선수끼리 페어링합니다. 드롭, 부전승, 덱 체크는 넣지 않습니다.",
            "시뮬레이션 3,000~5,000회 결과라 ±1%p 안팎으로 흔들릴 수 있습니다. 공식 결과가 아닌 참고용으로 쓰세요.",
            "조건이 주소에 담기니 링크를 복사해 같은 조건으로 공유할 수 있습니다.",
          ],
        },
      ],
    },
    en: {
      title: "How to use the Swiss cut calculator",
      intro:
        "Enter your event size and record to see your chance of making the cut. Here is how to read the numbers and use the OMW% tiebreaker.",
      sections: [
        {
          heading: "Event setup and your record",
          paragraphs: [
            "The store, regional and major presets fill in players, rounds and cut size at once: 32 players over 5 rounds with a top 4 cut, 128 over 8 with top 8, and 512 over 11 with top 8. If your event differs, change the players, rounds and cut by hand.",
            "Your record is wins, losses and draws so far. Riftbound scores 3 for a match win, 1 for a draw and 0 for a loss, so 4-1 is 12 points. The match win rate for remaining rounds defaults to 50%; adjust it in Advanced if your recent results differ.",
          ],
        },
        {
          heading: "Reading the result",
          paragraphs: [
            "The cut chance at the top is your probability of finishing inside the cut from your current record. Cut line shows the points the last advancing spot usually lands on with a 10-90% range, and safe points is where advancing is all but certain.",
            "The table by points gained lists what each haul in your remaining rounds is worth. The row marked Target is the first total that gives a 50% or better chance.",
          ],
        },
        {
          heading: "OMW% and GW% tiebreakers",
          paragraphs: [
            "On equal points, standings go by OMW% (opponents' average match win rate), then GW% (game win rate), then OGW%. At the same points a higher OMW% gets you in and a lower one leaves you out.",
            "If you know your opponents' records, enter your OMW% under Advanced to sharpen the estimate. Leave it blank and the calculator assumes the average for your score. The detailed breakdown shows how many tied bubble cases made it and how far apart the last player in and first player out were on average OMW%.",
            "Beating strong opponents early or playing close matches against the top raises your OMW%; a soft schedule can leave you behind on the same points. You can turn final-round IDs on or off in Advanced, and an ID adds one point for the draw.",
          ],
        },
        {
          heading: "Assumptions and limits",
          bullets: [
            "Past rounds are simulated at a 50% win rate, and remaining rounds pair players on the same score. Drops, byes and deck checks are ignored.",
            "Results come from 3,000-5,000 random simulations and can wobble by about ±1%p. Treat them as a reference, not official standings.",
            "Your inputs are written into the URL, so you can copy the link to share the same setup.",
          ],
        },
      ],
    },
  },

  events: {
    ko: {
      title: "대회 일정표 사용 안내",
      intro:
        "전국 매장에서 열리는 리프트바운드 스토어 예선과 넥서스 나이트를 모은 일정표입니다. 어떤 기준으로 정리했고 신청 전에 무엇을 확인하면 되는지 적었습니다.",
      sections: [
        {
          heading: "스토어 예선과 1라운드 부전승",
          paragraphs: [
            "스토어 예선은 라이엇 게임즈가 공식적으로 인정한 매장에서 열리는 대회입니다. 우승과 준우승에게 다음 코리아 메이저 초대권이 주어지고, 상위 32명에게 롱소드, 8강에게 수호 천사 프로모 카드가 돌아갑니다.",
            "2026년 12월 22일 공지로 전국 10개 매장에서 1라운드 부전승 시범 운영이 시작됐습니다. 이 매장들의 스토어 예선에서 우승하면 코리아 메이저 초대권에 1라운드 부전승이 더해집니다. 여러 번 우승해도 부전승은 한 번만 받고 다음 대회로 넘길 수 없습니다.",
            "일정표 맨 위의 1R 부전승 시범 매장 칸에는 해당 매장 대회만 모았습니다. 그 아래 스토어 예선 칸은 시범 매장이 아닌 곳에서 여는 대회입니다. 아직 공지가 올라오지 않은 시범 매장은 부전승 칸 아래에 따로 적어 둡니다.",
          ],
        },
        {
          heading: "넥서스 나이트",
          paragraphs: [
            "넥서스 나이트는 전국 카드샵에서 매주 열리는 정기 플레이 프로그램입니다. 참가하면 넥서스 나이트 프로모 팩을 받습니다. 넥서스 나이트 탭에서 날짜와 지역별 일정을 볼 수 있습니다.",
          ],
        },
        {
          heading: "표시 읽는 법",
          bullets: [
            "35/48처럼 적힌 숫자는 신청 인원과 정원입니다. 막대가 길수록 남은 자리가 적습니다.",
            "추첨 배지는 신청자 중 추첨으로 참가자를 뽑는 대회입니다. 현장 접수 배지는 대회 당일 매장에서 선착순으로 받는 대회입니다.",
            "정원 마감은 정원이 다 찬 상태, 마감은 공식 온라인 접수가 닫힌 상태입니다. 현장 접수나 매장 자체 접수를 받는 곳이 있으니 매장 공지도 함께 확인하세요.",
            "1R 부전승 배지는 그 대회 우승자에게 코리아 메이저 1라운드 부전승이 주어지는 시범 매장 대회입니다.",
          ],
        },
        {
          heading: "일정과 신청",
          paragraphs: [
            "일정과 신청 인원은 라이엇 공식 이벤트 페이지를 기준으로 하루 한 번 갱신합니다. 화면 아래 기준 시각을 확인하고, 대회가 가까워졌다면 공식 페이지나 매장 공지에서 최신 정원을 보세요.",
            "사전 접수는 공식 이벤트 페이지에서 받는 곳이 많습니다. 롤링다이스 홍대점은 자체 접수 페이지(lolttak.com)에서, GGX는 구글 폼에서 받습니다. 신청 버튼이 매장 접수 페이지로 연결되면 그곳에서 접수하면 됩니다.",
            "덱 제출을 요구하는 대회가 많고 마감은 보통 대회 시작 30분 전입니다. 덱리스트를 미리 적어 두면 당일에 덜 급합니다.",
          ],
        },
      ],
    },
    en: {
      title: "How to read the event schedule",
      intro:
        "Store qualifiers and Nexus Nights across Korea, collected in one place. How the list is built, and what to check before you sign up.",
      sections: [
        {
          heading: "Store Qualifiers and the round 1 bye",
          paragraphs: [
            "A Store Qualifier is a tournament at a store officially recognised by Riot Games. Top 2 earn an invite to the next Korea Major, the top 32 receive a Long Sword promo and the top 8 a Guardian Angel promo.",
            "From 22 December 2026, ten stores run a round 1 bye trial. Win a Store Qualifier at one of them and you get the Korea Major invite plus a bye in round 1. The bye can be earned once and does not carry over to another event.",
            "The trial stores block at the top shows only qualifiers held at those ten stores. The Store Qualifiers block below lists qualifiers elsewhere. Trial stores with no posted schedule are listed at the bottom of the top block.",
          ],
        },
        {
          heading: "Nexus Night",
          paragraphs: [
            "Nexus Night is the weekly play program at card shops across Korea. Every participant gets a Nexus Night promo pack. Use the Nexus Night tab to see dates by region.",
          ],
        },
        {
          heading: "Reading the rows",
          bullets: [
            "Numbers like 35/48 show registered players and capacity. A fuller bar means fewer seats are left.",
            "The Lottery badge means seats are drawn from applicants. The On-site badge means sign-ups are taken at the store on the day, first come first served.",
            "Full means the cap is reached. Closed means online registration on the official page has ended. Some stores still take entries in person or on their own form, so check the store notice too.",
            "The 1R bye badge marks a qualifier at a trial store, where the winner gets a round 1 bye at the Korea Major.",
          ],
        },
        {
          heading: "Schedule and registration",
          paragraphs: [
            "The schedule and sign-up counts come from the official Riot events page and refresh once a day. Check the snapshot time at the bottom, and confirm the latest count on the official page or the store notice as the date gets close.",
            "Many stores take pre-registration through the official events page. Rolling Dice Hongdae uses its own page (lolttak.com) and GGX uses a Google Form. When the Apply button points to a store page, register there.",
          ],
        },
      ],
    },
  },

  proxy: {
    ko: {
      title: "프록시 출력 사용법과 인쇄 규격",
      intro:
        "리프트바운드 카드를 덱 테스트용 프록시 시트로 뽑는 방법입니다. 규격과 인쇄 설정, 주의사항을 정리했습니다.",
      sections: [
        {
          heading: "프록시가 무엇인가요",
          paragraphs: [
            "프록시는 공식 카드 대신 같은 크기로 인쇄해 덱 테스트에 쓰는 카드입니다. 손에 없는 카드로 덱을 미리 돌려 보거나, 새 덱 아이디어를 매장 대회 전에 점검할 때 씁니다.",
            "공식 대회에서 프록시를 쓰려면 주최 측 안내를 먼저 확인하세요. 리프트바운드 공식 대회는 실제 카드만 허용하는 경우가 많습니다.",
          ],
        },
        {
          heading: "사용법",
          paragraphs: [
            "위 검색창에서 카드명·효과·번호로 카드를 찾고, 영역·유형·코스트·확장팩으로 좁힐 수 있습니다. 카드를 누르면 한 장씩 담기고, 오른쪽 담은 카드 목록에서 수량을 늘리거나 줄입니다.",
            "덱 불러오기를 열어 덱 시뮬레이터의 덱 코드(rr1.…)나 공유 링크를 붙여 넣으면 덱의 전설·챔피언·주 덱·전장·룬이 한 번에 담깁니다. 필요 없는 카드는 목록에서 빼면 됩니다.",
            "담은 카드가 준비되면 인쇄 시트 저장(PNG)을 누릅니다. 한 장을 넘으면 페이지 수만큼 PNG가 차례로 저장됩니다.",
          ],
        },
        {
          heading: "인쇄 규격",
          bullets: [
            "A4 210×297mm, 300DPI 이미지로 저장됩니다.",
            "세로 카드는 63×88mm, 3열×3행으로 페이지당 9장입니다.",
            "전장처럼 가로인 카드는 88×63mm, 2열×4행으로 페이지당 8장입니다.",
            "카드 사이에 자를 때 쓰는 컷 가이드 선이 들어갑니다.",
            "인쇄할 때는 용지 크기 A4, 배율 100%(실제 크기)로 설정하세요. '페이지에 맞춤'을 켜면 카드 크기가 달라집니다.",
            "파일 이름 끝에 저장 시각이 붙어서 여러 번 저장해도 구분됩니다.",
          ],
        },
        {
          heading: "알아 두실 점",
          bullets: [
            "프록시는 플레이테스트용입니다. 판매하거나 공식 대회에서 쓰지 마세요.",
            "카드 이미지는 라이엇 공개 이미지를 쓰므로, 프록시 시트를 배포하거나 파는 용도로 쓰지 마세요.",
            "시트는 브라우저에서 바로 이미지로 만들어지고 서버에 저장되지 않습니다.",
            "카드 이미지를 불러오지 못하면 일부 카드가 빈칸으로 나올 수 있습니다. 새로고침한 뒤 다시 저장해 보세요.",
            "수량은 카드 한 종당 최대 99장까지 담을 수 있습니다.",
          ],
        },
      ],
    },
    en: {
      title: "How to print proxies: layout and print settings",
      intro:
        "Print Riftbound cards as playtest proxies at real size. Here is how the builder works, what the sheets look like, and what to check before you print.",
      sections: [
        {
          heading: "What a proxy is",
          paragraphs: [
            "A proxy is a printed stand-in the size of the real card, used for testing decks. It lets you try a deck before you own the cards or check a new idea before a store event.",
            "Check the organizer's rules first if you plan to use proxies at an event. Official Riftbound events often require real cards.",
          ],
        },
        {
          heading: "Using the builder",
          paragraphs: [
            "Search by card name, rules text or collector number, or narrow the list by domain, type, cost and set. Tap a card to add one copy, then change the count in the list on the right.",
            "Open Load deck and paste a deck code (rr1.…) or a share link from the deck builder to add the whole deck at once: legend, champion, main deck, battlefields and runes. Remove anything you do not need.",
            "Press Save print sheet (PNG) when the list is ready. If the list runs past one page, one PNG is saved for each page.",
          ],
        },
        {
          heading: "Sheet layout",
          bullets: [
            "Saved as 300DPI images on A4 (210×297mm).",
            "Portrait cards are 63×88mm, laid out 3 by 3 — nine per page.",
            "Landscape cards such as battlefields are 88×63mm, laid out 2 by 4 — eight per page.",
            "Cut guide lines run between the cards.",
            "Print at A4 and 100% (actual size). Fit to page will change the card size.",
            "The save time is added to the file name, so repeated saves stay apart.",
          ],
        },
        {
          heading: "Keep in mind",
          bullets: [
            "Proxies are for playtesting. Do not sell them or use them in official events.",
            "Card images come from Riot's published assets, so do not distribute or sell the sheets.",
            "Sheets are built in the browser and nothing is saved on our server.",
            "If a card image fails to load it shows up blank; refresh and save again.",
            "You can add up to 99 copies of one card.",
          ],
        },
      ],
    },
  },
};

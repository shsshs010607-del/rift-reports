import type { Metadata } from "next";
import Link from "next/link";

import { PageHeading } from "@/components/ui/page-heading";
import { SITE } from "@/lib/constants";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "사이트 소개",
  description:
    "리바지지(riba.gg)는 라이엇 공식 콘텐츠 API(riftbound-content-v1)로 카드 원문을 받아오는 리프트바운드 정보 사이트입니다. 카드 DB, 덱 시뮬레이터, 티어리스트, 메타 리포트와 데이터 출처를 소개합니다.",
  alternates: pageAlternates("/about"),
};

const UPDATED = "2026년 12월 13일";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-9 first:mt-0">
      <h2 className="font-display text-title-lg font-bold text-ink">{title}</h2>
      <div className="mt-2 space-y-2.5 text-body-md leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeading title="사이트 소개" description={`최종 수정: ${UPDATED}`} />

      <p className="text-body-lg leading-relaxed text-ink">
        리바지지는 리프트바운드(League of Legends TCG)를 한국에서 즐기는 사람들을 위한 정보 사이트입니다.
        라이엇 공식 콘텐츠 API로 카드 원문을 받아오고, 리프트바운드 한국 대회에 나가는 플레이어가 직접 만들고
        운영합니다.
      </p>

      <Section title="무엇을 할 수 있나요">
        <p>
          카드 정보, 덱 도구, 대회 정보, 읽을거리를 한곳에 모아 두었습니다. 리그 오브 레전드 TCG를 처음
          시작한 사람도 카드 이름과 규칙을 찾아볼 수 있게 하는 것이 첫 목표입니다.
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <Link href="/cards" className="text-primary-strong underline">
              카드 정보
            </Link>
            : 오리진, 증명의 전장, 스피릿포지드 세 세트의 카드를 공식 한국어 이름으로 검색합니다. 수치와
            키워드, 영역, 희귀도, 변형 인쇄판과 시세를 함께 봅니다.
          </li>
          <li>
            <Link href="/sim/deck" className="text-primary-strong underline">
              덱 시뮬레이터
            </Link>
            : 전설부터 시작해 39장 주 덱과 룬 12장, 전장 3장을 채우고 오프닝 핸드와 멀리건을 시험합니다.
          </li>
          <li>
            <Link href="/tiers" className="text-primary-strong underline">
              덱 티어리스트
            </Link>
            : 국내외 대회 상위 입상 결과를 바탕으로 지금 메타에서 어떤 덱이 어디에 있는지 정리합니다.
          </li>
          <li>
            <Link href="/tournaments" className="text-primary-strong underline">
              대회 정보
            </Link>
            와{" "}
            <Link href="/shops" className="text-primary-strong underline">
              주변 매장
            </Link>
            : 한국 매장 대회 일정과 카드샵 목록을 지역별로 봅니다.
          </li>
          <li>
            <Link href="/reports" className="text-primary-strong underline">
              리포트
            </Link>
            : 메타 분석, 대회 결산, 새 세트 프리뷰를 올립니다.
          </li>
          <li>
            그 밖에{" "}
            <Link href="/sim/cut-calculator" className="text-primary-strong underline">
              스위스 컷 계산기
            </Link>
            ,{" "}
            <Link href="/sim/origins" className="text-primary-strong underline">
              언박싱 시뮬레이터
            </Link>
            ,{" "}
            <Link href="/cards/proxy" className="text-primary-strong underline">
              프록시 출력
            </Link>
            ,{" "}
            <Link href="/glossary" className="text-primary-strong underline">
              용어 사전
            </Link>
            과{" "}
            <Link href="/rules" className="text-primary-strong underline">
              초보자 가이드
            </Link>
            가 있습니다.
          </li>
        </ul>
      </Section>

      <Section title="데이터는 어디서 가져오나요">
        <p>
          카드 원문은 라이엇 게임즈 개발자 포털에서 프로덕션 앱 Rift-Reports 정식 승인을 받아 연동한 공식
          콘텐츠 API(riftbound-content-v1)로 받아옵니다. 카드명, 수치, 룰 텍스트와 이미지 주소가 라이엇 원문
          그대로 들어오고, 새 세트나 밸런스 변경도 원문 기준으로 따라갑니다. API가 주는 전 세트 카드 원문은{" "}
          <Link href="/cards/official" className="text-primary-strong underline">
            공식 카드 원문
          </Link>
          에서 바로 볼 수 있습니다.
        </p>
        <p>
          한국어 카드명은 라이엇 게임즈 공식 카드 갤러리(playriftbound.com)의 한국어 표기를 기준으로 하고,
          API가 영문 원문만 주는 카드는 영문 표기를 그대로 둡니다. 비공식 번역이나 커뮤니티 약칭은 쓰지
          않습니다.
        </p>
        <p>
          규칙 설명은 라이엇이 공개한 Core Rules와 공식 FAQ를 요약했습니다. 정확한 판정이 필요한 순간에는
          항상 최신 공식 룰이 우선입니다.
        </p>
        <p>
          대회 일정과 결과는 playriftbound.com 공지, 매장 공지, 대회 스탠딩을 정리해 올립니다. 카드 시세는
          TCGplayer와 JustTCG의 해외 등록가를 원화로 환산한 참고값이라 국내 실거래와 차이가 있을 수
          있습니다. 카드 이미지는 라이엇 공식 이미지 서버에서 불러옵니다.
        </p>
      </Section>

      <Section title="운영 방식">
        <p>
          사이트의 모든 정보는 무료이고 로그인 없이 볼 수 있습니다. 로그인은 덱 저장과 컬렉션 관리처럼
          개인 데이터가 필요한 기능에만 씁니다.
        </p>
        <p>
          서버와 도메인 비용은 화면에 표시되는 광고와 제휴 링크로 충당합니다. 광고는 콘텐츠와 구분해서
          표시하고, 제휴 링크에는 대가를 받는다는 문구를 붙입니다. 광고주가 글 내용에 관여하지 않습니다.
        </p>
      </Section>

      <Section title="라이엇 게임즈와의 관계">
        <p>
          Rift-Reports는 라이엇 게임즈가 보증하거나 대변하지 않는 독립 서비스입니다. Riftbound와 League of
          Legends 관련 이름, 이미지, 상표의 권리는 모두 라이엇 게임즈와 각 권리자에게 있습니다.
        </p>
        <p>
          카드 이미지와 게임 용어는 정보 제공 목적으로만 사용합니다. 권리자의 요청이 있으면 해당 콘텐츠를
          바로 내리겠습니다.{" "}
          <Link href="/contact" className="text-primary-strong underline">
            문의 페이지
          </Link>
          로 알려 주세요.
        </p>
      </Section>

      <Section title="만든 사람">
        <p>
          2026년 9월에 사이트를 열었습니다. 대회를 준비하면서 아쉬웠던 것들, 카드 한글명 검색, 덱 짜기,
          매장 대회 일정 모으기를 직접 채우는 방식으로 지금까지 키웠습니다. 새 세트가 나오면 카드 DB와
          시뮬레이터를 먼저 손보고, 대회가 끝나면 결과를 정리합니다.
        </p>
        <p>
          틀린 정보나 빠진 내용을 발견하면{" "}
          <Link href="/contact" className="text-primary-strong underline">
            문의 페이지
          </Link>
          로 알려 주세요. 카드 데이터 수정은 제보를 받아 반영합니다.
        </p>
      </Section>

      <p className="mt-10 border-t border-line/70 pt-6 text-body-sm text-ink-soft">
        운영자 연락처:{" "}
        <a href="mailto:shsshs010607@gmail.com" className="text-primary-strong underline">
          shsshs010607@gmail.com
        </a>
        {" · "}
        <a
          href={SITE.discord}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary-strong underline"
        >
          디스코드
        </a>
      </p>
    </div>
  );
}

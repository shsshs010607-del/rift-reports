import type { Metadata } from "next";
import Link from "next/link";

import { PageHeading } from "@/components/ui/page-heading";
import { SITE } from "@/lib/constants";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "문의 · 제보",
  description:
    "리바지지(riba.gg) 운영자에게 카드 정보 오류, 대회 결과, 매장 정보, 사이트 오류, 광고·제휴 문의를 보내는 방법을 안내합니다.",
  alternates: pageAlternates("/contact"),
};

const EMAIL = "shsshs010607@gmail.com";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-9 first:mt-0">
      <h2 className="font-display text-title-lg font-bold text-ink">{title}</h2>
      <div className="mt-2 space-y-2.5 text-body-md leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeading
        title="문의 · 제보"
        description="틀린 부분을 찾았거나 보태고 싶은 내용이 있으면 알려 주세요."
      />

      <p className="text-body-lg leading-relaxed text-ink">
        사이트를 쓰다가 카드 정보가 틀렸거나, 대회 일정이 빠졌거나, 화면이 제대로 안 열리는 것을 발견하면
        아래 방법 중 편한 쪽으로 보내 주세요. 제보를 바탕으로 직접 확인하고 고칩니다.
      </p>

      <Section title="이런 내용을 받습니다">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="text-ink">카드 정보 오류</strong>: 카드 이름과 세트, 틀린 부분(수치, 영역,
            키워드, 번역)을 적고 정확한 값을 함께 보내 주세요.
          </li>
          <li>
            <strong className="text-ink">대회 일정·결과 제보</strong>: 대회 이름, 날짜, 장소, 참가 인원,
            순위와 전적, 확인 가능한 출처 링크를 적어 주세요.
          </li>
          <li>
            <strong className="text-ink">매장 정보 수정</strong>: 매장 이름과 바뀐 주소·영업시간, 폐업
            여부를 알려 주세요.
          </li>
          <li>
            <strong className="text-ink">사이트 오류</strong>: 어떤 화면에서 무엇을 눌렀을 때 났는지,
            사용한 기기와 브라우저를 적고 스크린샷을 붙여 주세요.
          </li>
          <li>
            <strong className="text-ink">광고·제휴·기사 제안</strong>: 보내는 곳의 이름과 제안 내용, 원하는
            지면을 적어 주세요.
          </li>
        </ul>
      </Section>

      <Section title="보내는 방법">
        <div className="rounded-2xl border border-line bg-card p-5">
          <p className="text-label-md font-bold text-ink">이메일</p>
          <a
            href={`mailto:${EMAIL}?subject=%5B%EC%A0%9C%EB%B3%B4%5D%20`}
            className="mt-1 inline-block break-all text-body-lg font-bold text-primary-strong underline"
          >
            {EMAIL}
          </a>
          <p className="mt-2 text-body-sm leading-relaxed text-ink-soft">
            제목 앞에 [제보], [오류], [제휴] 중 하나를 붙여 주면 종류별로 모아서 봅니다. 카드 이미지나
            스크린샷은 첨부해 주세요.
          </p>
        </div>

        <p>
          디스코드 서버{" "}
          <a
            href={SITE.discord}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-strong underline"
          >
            리바지지 디스코드
          </a>
          에 제보 게시판이 있습니다. 짧은 질문이나 실시간으로 오가는 이야기는 이쪽이 빠릅니다.
        </p>
        <p>
          카드 거래 관련 글은{" "}
          <a
            href={SITE.naverCafe}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-strong underline"
          >
            네이버 카페
          </a>
          에서 다룹니다. 사이트 운영자에게 직접 보내는 것보다 카페 게시판에 올리는 편이 거래 상대를 찾기
          쉽습니다.
        </p>
      </Section>

      <Section title="답변까지 걸리는 시간">
        <p>
          이메일은 영업일 기준 3일 안에 답장합니다. 카드 데이터 수정은 시세·갤러리 갱신 주기에 맞춰
          반영되기 때문에 며칠 걸릴 수 있습니다. 대회 결과 제보는 확인 절차를 거쳐 페이지에 올립니다.
        </p>
        <p>
          모든 제보에 수정을 약속하지는 않습니다. 공식 자료로 확인되지 않는 내용이나 다른 곳에서 이미
          확인된 내용은 반영하지 않을 수 있고, 그때는 이유를 함께 답장합니다.
        </p>
      </Section>

      <Section title="보내지 말아야 할 것">
        <p>
          주민등록번호, 카드 결제 정보, 계정 비밀번호처럼 민감한 정보는 보내지 마세요. 사이트는 카드
          거래 분쟁을 중재하지 않으며, 거래 당사자 사이의 문제에 개입하지 않습니다.
        </p>
        <p>
          개인정보 처리에 관한 문의는{" "}
          <Link href="/privacy" className="text-primary-strong underline">
            개인정보처리방침
          </Link>
          을 먼저 확인해 주세요. 계정 삭제나 개인정보 정정 요청도 위 이메일로 받습니다.
        </p>
      </Section>

      <Section title="광고와 제휴">
        <p>
          사이트 지면 광고, 후원, 제휴 링크 제안을 받습니다. 리프트바운드 관련 제품이나 대회, 카드샵
          홍보라면 내용을 보고 지면과 형식을 정해 답장합니다. 광고로 올라가는 글에는 광고 표시를 붙이며,
          읽는 사람에게 도움이 되지 않는 내용은 받지 않습니다.
        </p>
      </Section>
    </div>
  );
}

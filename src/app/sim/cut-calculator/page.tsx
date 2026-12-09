import type { Metadata } from "next";

import { CutCalculator } from "@/components/sim/cut-calculator";
import { pageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "스위스 컷 계산기",
  description:
    "스위스 토너먼트 컷 진출 확률 계산기 — 참가자 수·라운드·컷 인원·내 전적·ID를 넣으면 몬테카를로로 컷 승점과 진출 확률, OMW% 타이브레이커 영향을 계산합니다.",
  alternates: pageAlternates("/sim/cut-calculator"),
  openGraph: {
    title: "스위스 컷 계산기 · RIBA.GG",
    description: "리프트바운드 스위스 대회 컷 진출 확률·컷 승점·OMW 타이브레이커 계산기.",
  },
};

export default function CutCalculatorPage() {
  return <CutCalculator />;
}

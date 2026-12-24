import type { Metadata } from "next";

import { CutCalculator } from "@/components/sim/cut-calculator";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  path: "/sim/cut-calculator",
  title: "리프트바운드 스위스 컷 계산기 · 8강 진출 확률",
  description:
    "스위스 토너먼트 컷 진출 확률 계산기. 참가자 수·라운드·컷 인원·내 전적·ID를 넣으면 몬테카를로로 컷 승점과 진출 확률, OMW% 타이브레이커 영향을 계산합니다.",
});

export default function CutCalculatorPage() {
  return <CutCalculator />;
}

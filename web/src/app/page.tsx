// 첫 화면: 발표 흐름 순서대로 구역을 쌓습니다.
// 소개 → 왜 여러 나라로 넓혀야 하나(문제: 내국인 추세·원그래프·쏠림 지표·달걀 비유)
// → "그래서 방향별로 알려 드리겠습니다"(다리 문장)
// → 1시간 섬(방향별 권역) → 직접 찾아보기(step-2 의 검색·테마·추천) → 설문대할망 이야기와 서부 권역
// → 오름 → 육해공 먹거리 → 언어 도움·AI 일정(계획) → 마무리
import { Hero } from "@/components/home/Hero";
import { SectionNav } from "@/components/home/SectionNav";
import { WhySection } from "@/components/home/WhySection";
import { Transition } from "@/components/home/Transition";
import { RegionSection } from "@/components/home/RegionSection";
import { ExploreTeaser } from "@/components/home/ExploreTeaser";
import { LegendSection } from "@/components/home/LegendSection";
import { OreumSection } from "@/components/home/OreumSection";
import { FoodSection } from "@/components/home/FoodSection";
import { LanguageSection } from "@/components/home/LanguageSection";
import { PlannerCta } from "@/components/home/PlannerCta";
import { Closing } from "@/components/home/Closing";

export default function HomePage() {
  return (
    <div className="space-y-12">
      <Hero />
      <SectionNav />
      <WhySection />
      <Transition />
      <RegionSection />
      <ExploreTeaser />
      <LegendSection />
      <OreumSection />
      <FoodSection />
      <LanguageSection />
      <PlannerCta />
      <Closing />
    </div>
  );
}

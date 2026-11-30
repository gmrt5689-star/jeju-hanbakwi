// 첫 화면: 발표 흐름 순서대로 구역을 쌓습니다.
// 소개 → 1시간 섬 → 서부 시작(수월봉) → 왜 서구권인가(원그래프·쏠림 지표·달걀 비유)
// → 설문대할망 이야기와 산방산 권역 → 오름 → 육해공 먹거리 → 언어 도움·AI 일정(해결) → 마무리
import { Hero } from "@/components/home/Hero";
import { RegionSection } from "@/components/home/RegionSection";
import { WestSection } from "@/components/home/WestSection";
import { WhySection } from "@/components/home/WhySection";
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
      <RegionSection />
      <WestSection />
      <WhySection />
      <LegendSection />
      <OreumSection />
      <FoodSection />
      <LanguageSection />
      <PlannerCta />
      <Closing />
    </div>
  );
}

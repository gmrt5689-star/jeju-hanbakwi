// 첫 화면: 발표 흐름(강점 → 근거 → 해결) 순서대로 구역을 쌓습니다.
// 한국 → 제주 소개 → 1시간 섬·오름(강점) → 왜 지금 제주(근거) → 언어 도움·AI 일정(해결)
import { Hero } from "@/components/home/Hero";
import { RegionSection } from "@/components/home/RegionSection";
import { WestSection } from "@/components/home/WestSection";
import { OreumSection } from "@/components/home/OreumSection";
import { WhySection } from "@/components/home/WhySection";
import { LanguageSection } from "@/components/home/LanguageSection";
import { PlannerCta } from "@/components/home/PlannerCta";
import { Closing } from "@/components/home/Closing";

export default function HomePage() {
  return (
    <div className="space-y-12">
      <Hero />
      <RegionSection />
      <WestSection />
      <OreumSection />
      <WhySection />
      <LanguageSection />
      <PlannerCta />
      <Closing />
    </div>
  );
}

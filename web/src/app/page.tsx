// 첫 화면: 발표 흐름 순서대로 구역을 쌓습니다.
// 소개 → 왜 여러 나라로 넓혀야 하나(문제: 내국인 추세·원그래프·쏠림 지표·달걀 비유)
// → "그래서 권역별로 알려 드리겠습니다"(다리 문장)
// → 1시간 섬(공항에서 권역까지·이웃 권역끼리 이동 시간) → 설문대할망 이야기와 서부 권역
// → 언어 도움 → 육해공 먹거리 (AI 플래너 안내는 뺐습니다. PlannerCta 파일은 남겨 다시 넣을 수 있어요)
import { Hero } from "@/components/home/Hero";
import { SectionNav } from "@/components/home/SectionNav";
import { WhySection } from "@/components/home/WhySection";
import { Transition } from "@/components/home/Transition";
import { CharmSection } from "@/components/home/CharmSection";
import { RegionSection } from "@/components/home/RegionSection";
import { LegendSection } from "@/components/home/LegendSection";
import { FoodSection } from "@/components/home/FoodSection";
import { LanguageSection } from "@/components/home/LanguageSection";

export default function HomePage() {
  return (
    <div className="space-y-12">
      <Hero />
      <SectionNav />
      <WhySection />
      <Transition />
      {/* 권역 소개 전에 "제주가 왜 좋은가"(네 가지 매력·알뜰 여행)를 먼저 보여 줍니다. */}
      <CharmSection />
      <RegionSection />
      <LegendSection />
      {/* 언어 도움(QR·경험담)을 먹거리보다 먼저: 말이 안 통하는 걱정을 풀어 준 뒤 음식으로 넘어갑니다. */}
      <LanguageSection />
      <FoodSection />
    </div>
  );
}

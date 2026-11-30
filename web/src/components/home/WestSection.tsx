// 수월봉과 갈치조림.
// 산방산 권역(산방산과 형제섬·오설록·탄산온천)은 "왜 서구권" 지표와 설문대할망 이야기 뒤(LegendSection)에 묶어 둡니다.
import { HOME_COPY } from "@/lib/brand";
import { WEST_SPOTS } from "@/lib/homeData";
import { SpotCards } from "./SpotCard";

export function WestSection() {
  return (
    <section id="west" aria-labelledby="west-title" className="scroll-mt-4 space-y-3">
      <div className="space-y-1">
        <h2 id="west-title" className="text-lg font-bold">
          {HOME_COPY.westTitle}
        </h2>
        <p className="text-sm text-muted">{HOME_COPY.westDescription}</p>
      </div>
      <SpotCards spots={WEST_SPOTS} ids={["suwolbong"]} />
    </section>
  );
}

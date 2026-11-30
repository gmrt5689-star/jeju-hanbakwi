// 서부 한 바퀴의 시작: 수월봉(+갈치조림).
// 산방산과 형제섬·오설록은 "왜 제주" 지표와 설문대할망 이야기 뒤(LegendSection)에 이어집니다.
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

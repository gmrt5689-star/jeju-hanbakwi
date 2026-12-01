// 설문대할망 이야기로 시작해 수월봉·대정·산방산 권역(수월봉, 산방산과 형제섬, 오설록 녹차밭, 탄산온천)으로 이어집니다.
// 숫자(왜 고객을 넓혀야 하나) 다음에 이야기를 두어, 발표가 다시 제주의 풍경으로 돌아오게 합니다.
import { Sparkles } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import { WEST_BUNDLE_IDS, SEOLMUNDAE_STORY, WEST_SPOTS } from "@/lib/homeData";
import { SpotCards } from "./SpotCard";

export function LegendSection() {
  return (
    <section id="legend" aria-labelledby="legend-title" className="scroll-mt-28 space-y-3">
      <div className="space-y-1">
        <h2 id="legend-title" className="text-lg font-bold">
          {HOME_COPY.legendTitle}
        </h2>
        <p className="text-sm text-muted">{HOME_COPY.legendDescription}</p>
      </div>

      <div className="space-y-2 rounded-card bg-sand p-5 ring-1 ring-line">
        <p className="flex items-center gap-2 font-bold">
          <Sparkles size={18} className="text-primary" aria-hidden="true" />
          {SEOLMUNDAE_STORY.title}
        </p>
        {SEOLMUNDAE_STORY.paragraphs.map((text) => (
          <p key={text} className="text-sm leading-relaxed">
            {text}
          </p>
        ))}
      </div>

      {/* 서쪽에 가까이 모인 네 곳을 한 묶음으로 보여 줘서 하루 코스로 떠올리게 합니다. */}
      <div className="space-y-1 pt-2">
        <h3 className="font-bold">{HOME_COPY.bundleTitle}</h3>
        <p className="text-sm text-muted">{HOME_COPY.bundleDescription}</p>
      </div>
      <SpotCards spots={WEST_SPOTS} ids={WEST_BUNDLE_IDS} />
    </section>
  );
}

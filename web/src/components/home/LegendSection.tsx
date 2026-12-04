// 설문대할망 이야기로 시작해 수월봉·대정·산방산 권역(수월봉, 산방산과 형제섬, 오설록 녹차밭)으로 이어집니다.
// 숫자(왜 고객을 넓혀야 하나) 다음에 이야기를 두어, 발표가 다시 제주의 풍경으로 돌아오게 합니다.
import { Revised } from "@/components/Revised";
import { HOME_COPY } from "@/lib/brand";
import { EAST_BUNDLE_IDS, HALLASAN_BUNDLE_IDS, HALLASAN_SPOTS, EAST_SPOTS, NORTH_BUNDLE_IDS, NORTH_SPOTS, SEOLMUNDAE_STORY, SOUTH_BUNDLE_IDS, SOUTH_SPOTS, WEST_BUNDLE_IDS, WEST_SPOTS } from "@/lib/homeData";
import { RegionMapHome } from "./RegionMapHome";
import { BackToMap } from "./BackToMap";
import { RegionQr } from "./RegionQr";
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
        {SEOLMUNDAE_STORY.paragraphs.map((text) => (
          <p key={text} className="text-sm leading-relaxed">
            {text}
          </p>
        ))}
      </div>

      {/* 권역별 지도 = 동선 짜기와 같은 지도에서 권역을 누르면 솟아오르는 것만(나머지 기능은 /route 에). 누르면 아래 그 권역 소개로 넘어갑니다. 서부 소개 바로 위에 두어 지도로 전체를 본 뒤 권역마다 살펴보게 합니다. */}
      <div id="legend-map" className="scroll-mt-28 space-y-2 pt-2">
        <h3 className="font-bold">{HOME_COPY.regionMapTitle}</h3>
        <RegionMapHome />
        <p className="text-xs text-muted">{HOME_COPY.regionMapNote}</p>
      </div>

      {/* 서쪽에 가까이 모인 네 곳을 한 묶음으로 보여 줘서 하루 코스로 떠올리게 합니다. */}
      <div id="legend-west" className="flex scroll-mt-28 flex-wrap items-end justify-between gap-3 sm:flex-nowrap pt-2">
        <div className="space-y-1">
          <h3 className="font-bold">{HOME_COPY.bundleTitle}</h3>
          <p className="text-sm text-muted">{HOME_COPY.bundleDescription}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <BackToMap />
          <RegionQr name={HOME_COPY.bundleTitle} />
        </div>
      </div>
      <SpotCards spots={WEST_SPOTS} ids={WEST_BUNDLE_IDS} />

      {/* 남쪽 중문·서귀포도 같은 방식으로 하루 코스로 묶어 보여 줍니다. */}
      <div id="legend-south" className="flex scroll-mt-28 flex-wrap items-end justify-between gap-3 sm:flex-nowrap pt-6">
        <div className="space-y-1">
          <h3 className="font-bold">{HOME_COPY.southTitle}</h3>
          <p className="text-sm text-muted"><Revised text={HOME_COPY.southDescription} /></p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <BackToMap />
          <RegionQr name={HOME_COPY.southTitle} />
        </div>
      </div>
      <SpotCards spots={SOUTH_SPOTS} ids={SOUTH_BUNDLE_IDS} />

      {/* 동쪽 성산·표선도 같은 방식으로 하루 코스로 묶어 보여 줍니다. */}
      <div id="legend-east" className="flex scroll-mt-28 flex-wrap items-end justify-between gap-3 sm:flex-nowrap pt-6">
        <div className="space-y-1">
          <h3 className="font-bold">{HOME_COPY.eastTitle}</h3>
          <p className="text-sm text-muted">{HOME_COPY.eastDescription}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <BackToMap />
          <RegionQr name={HOME_COPY.eastTitle} />
        </div>
      </div>
      <SpotCards spots={EAST_SPOTS} ids={EAST_BUNDLE_IDS} />

      {/* 북부 제주시는 공항 가까이 흩어진 네 곳을 보여 줍니다. */}
      <div id="legend-north" className="flex scroll-mt-28 flex-wrap items-end justify-between gap-3 sm:flex-nowrap pt-6">
        <div className="space-y-1">
          <h3 className="font-bold">{HOME_COPY.northTitle}</h3>
          <p className="text-sm text-muted">{HOME_COPY.northDescription}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <BackToMap />
          <RegionQr name={HOME_COPY.northTitle} />
        </div>
      </div>
      <SpotCards spots={NORTH_SPOTS} ids={NORTH_BUNDLE_IDS} />

      {/* 한라산은 섬 한가운데라 북부 소개 다음에 따로 둡니다. */}
      <div id="legend-hallasan" className="flex scroll-mt-28 flex-wrap items-end justify-between gap-3 sm:flex-nowrap pt-6">
        <div className="space-y-1">
          <h3 className="font-bold">{HOME_COPY.hallasanTitle}</h3>
          <p className="text-sm text-muted">{HOME_COPY.hallasanDescription}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <BackToMap />
          <RegionQr name={HOME_COPY.hallasanTitle} />
        </div>
      </div>
      <SpotCards spots={HALLASAN_SPOTS} ids={HALLASAN_BUNDLE_IDS} />

    </section>
  );
}

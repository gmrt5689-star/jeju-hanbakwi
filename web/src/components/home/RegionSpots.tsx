"use client";

// 고른 권역의 추천 관광지 5곳. 서버(GET /spots?area=...)에서 받아 옵니다. 데이터는 DB 의 seed_topic.sql.
// 공개 라이선스 사진은 저작자·라이선스를 함께 보여 줘야 하므로 사진 아래에 출처를 둡니다.
import { MapPin } from "lucide-react";
import { SpotImage } from "@/components/SpotImage";
import { Empty, ErrorState, Loading } from "@/components/States";
import { useAreaSpots } from "@/hooks/useAreaSpots";
import { areaOf, creditLabel, type RegionId } from "@/lib/regionArea";

export function RegionSpots({ region, regionName }: { region: RegionId; regionName: string }) {
  const { state, retry } = useAreaSpots(areaOf(region), 5);

  if (state.status === "loading") return <Loading text={`${regionName} 추천 장소를 불러오는 중이에요...`} />;
  if (state.status === "error") return <ErrorState message={state.message} onRetry={retry} />;
  if (state.spots.length === 0) return <Empty title={`${regionName}에 아직 추천 장소가 없어요`} hint="DB 에 seed_topic.sql 을 넣었는지 확인해 주세요." />;

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-label={`${regionName} 추천 장소`}>
      {state.spots.map((spot) => (
        <li key={spot.id} className="overflow-hidden rounded-card border border-line bg-surface">
          <figure>
            {/* 상세 화면(/spots/[id])은 아직 임시 데이터 12건만 알아서, 서버 id 로 가면 "찾을 수 없어요"가 납니다.
                3일차에 상세 화면을 서버에 연결한 뒤 링크를 겁니다. */}
            <div className="relative">
              <SpotImage imageUrl={spot.image_url} title={spot.title} tags={spot.theme_tags} className="aspect-[4/3] w-full" />
              <span className="absolute left-2 top-2 rounded-pill bg-surface/90 px-2 py-0.5 text-[11px] font-semibold">
                {spot.theme_tags[0] ?? spot.category}
              </span>
            </div>
            {spot.image_credit && (
              <figcaption className="truncate px-3 pt-1 text-[10px] text-muted">
                사진:{" "}
                {spot.image_source_url ? (
                  <a href={spot.image_source_url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
                    {creditLabel(spot.image_credit)}
                  </a>
                ) : (
                  creditLabel(spot.image_credit)
                )}
              </figcaption>
            )}
          </figure>
          <div className="space-y-1 p-3">
            <p className="font-bold">{spot.title}</p>
            <p className="flex items-center gap-1 text-[11px] text-muted">
              <MapPin size={11} aria-hidden="true" />
              {spot.address.replace("제주특별자치도 ", "")}
            </p>
            <p className="line-clamp-3 text-xs">{spot.one_liner || spot.overview}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

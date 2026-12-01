"use client";

// 서버(GET /spots?area=...)에서 불러온 관광지. DB 의 seed_topic.sql·seed_saekdal.sql 이 여기로 옵니다.
// 화면·서버·DB 가 실제로 연결돼 있다는 걸 보여 주는 자리라, 불러오는 중·결과 없음·오류(다시 시도)를 모두 보여 줍니다.
import { Database, MapPin } from "lucide-react";
import { SpotImage } from "@/components/SpotImage";
import { Empty, ErrorState, Loading } from "@/components/States";
import { useAreaSpots } from "@/hooks/useAreaSpots";
import { creditLabel } from "@/lib/regionArea";

export function ServerSpots({ area, title }: { area: string; title: string }) {
  const { state, retry } = useAreaSpots(area, 12);

  return (
    <div className="space-y-2 pt-6">
      <h3 className="flex items-center gap-2 font-bold">
        <Database size={18} className="text-secondary" aria-hidden="true" />
        {title}
      </h3>
      {state.status === "loading" && <Loading text="서버에서 불러오는 중이에요..." />}
      {state.status === "error" && <ErrorState message={state.message} onRetry={retry} />}
      {state.status === "done" && state.spots.length === 0 && (
        <Empty title="아직 DB 에 이 권역의 관광지가 없어요" hint="seed_topic.sql · seed_saekdal.sql 을 넣었는지 확인해 주세요." />
      )}
      {state.status === "done" && state.spots.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label={title}>
          {state.spots.map((spot) => (
            <li key={spot.id} className="overflow-hidden rounded-card border border-line bg-surface">
              <SpotImage imageUrl={spot.image_url} title={spot.title} tags={spot.theme_tags} className="aspect-[4/3] w-full" />
              <div className="space-y-1 p-2.5">
                <p className="text-sm font-bold">{spot.title}</p>
                <p className="flex items-center gap-1 text-[11px] text-muted">
                  <MapPin size={11} aria-hidden="true" />
                  {spot.address.replace("제주특별자치도 ", "")}
                </p>
                {spot.image_credit && <p className="truncate text-[10px] text-muted">사진: {creditLabel(spot.image_credit)}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

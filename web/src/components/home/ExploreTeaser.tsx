"use client";

// 직접 찾아보기: step-2 의 홈(검색바 → 테마 칩 → 지금 가기 좋은 곳)을 첫 화면의 한 구역으로 옮긴 것.
// 검색하거나 테마를 누르면 탐색 화면(/explore)으로 이동합니다.
import { useRouter } from "next/navigation";
import { SearchBar } from "@/components/SearchBar";
import { SpotCard } from "@/components/SpotCard";
import { ThemeChips } from "@/components/ThemeChips";
import { HOME_COPY } from "@/lib/brand";
import { buildQuery } from "@/lib/format";
import { findSpots, THEMES } from "@/lib/spots";

export function ExploreTeaser() {
  const router = useRouter();
  // 임시 데이터의 앞쪽 6건 (3일차에 서버에서 받아 옵니다)
  const recommended = findSpots().slice(0, 6);

  return (
    <section id="explore" aria-labelledby="explore-title" className="scroll-mt-28 space-y-4">
      <div className="space-y-1">
        <h2 id="explore-title" className="text-lg font-bold">
          {HOME_COPY.exploreTitle}
        </h2>
        <p className="text-sm text-muted">{HOME_COPY.exploreDescription}</p>
      </div>
      <SearchBar onSearch={(q) => router.push(`/explore${buildQuery({ q })}`)} />
      <ThemeChips themes={THEMES} onSelect={(theme) => router.push(`/explore${buildQuery({ theme })}`)} />
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2">
        {recommended.map((spot) => (
          <SpotCard key={spot.id} spot={spot} className="w-64 shrink-0 snap-start" />
        ))}
      </div>
    </section>
  );
}

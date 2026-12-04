"use client";

// 첫 화면의 권역별 지도: 권역을 누르면 솟아오르고, 켜질 때 아래의 그 권역 소개로 부드럽게 넘어갑니다.
// (다시 눌러 끌 때는 그 자리에 머무릅니다. 한라산도 소개 구역이 있습니다.)
import { RouteMapClient } from "@/components/route/RouteMapClient";
import type { RegionId } from "@/lib/routeData";

const SECTION: Partial<Record<RegionId, string>> = { west: "legend-west", south: "legend-south", east: "legend-east", city: "legend-north", hallasan: "legend-hallasan" };

export function RegionMapHome() {
  return (
    <RouteMapClient
      mapOnly
      onRegionPick={(id, raised) => {
        const target = raised ? SECTION[id] : undefined;
        if (target) document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    />
  );
}

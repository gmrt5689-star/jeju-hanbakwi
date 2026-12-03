// 동선 짜기(예시): 지도에서 가고 싶은 명소를 누르면 가장 짧게 도는 순서와 길을 보여 줍니다.
import type { Metadata } from "next";
import { RouteMapClient } from "@/components/route/RouteMapClient";
import { ROUTE_PAGE_COPY } from "@/lib/brand";

export const metadata: Metadata = { title: ROUTE_PAGE_COPY.title };

export default function RoutePage() {
  return (
    <div className="space-y-5 py-4">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold">{ROUTE_PAGE_COPY.title}</h1>
        <p className="text-sm text-muted">{ROUTE_PAGE_COPY.intro}</p>
      </div>
      <RouteMapClient />
    </div>
  );
}

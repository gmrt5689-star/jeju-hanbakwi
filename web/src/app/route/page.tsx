// 동선 짜기(예시): 지도에서 가고 싶은 명소를 누르면 가장 짧게 도는 순서와 길을 보여 줍니다.
// 제목·소개는 언어(한국어·영어)에 따라 바뀌어서 RouteMap 안에서 그립니다.
import type { Metadata } from "next";
import { RouteMapClient } from "@/components/route/RouteMapClient";
import { ROUTE_PAGE_COPY } from "@/lib/brand";

export const metadata: Metadata = { title: ROUTE_PAGE_COPY.title };

export default function RoutePage() {
  return (
    <div className="space-y-5 py-4">
      <RouteMapClient />
    </div>
  );
}

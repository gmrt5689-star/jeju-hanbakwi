"use client";

// 동선 짜기 지도는 "지금 시각" 으로 입장 상태를 계산하므로, 서버가 미리 그린 화면과 브라우저 화면의 시각이 달라
// 어긋나지 않도록 브라우저에서만 그립니다(서버에서는 불러오는 중 표시).
import dynamic from "next/dynamic";
import { Loading } from "@/components/States";

export const RouteMapClient = dynamic(() => import("./RouteMap").then((m) => m.RouteMap), {
  ssr: false,
  loading: () => <Loading />,
});

"use client";

// 지금 시각으로 입장 상태를 계산하므로, 서버가 미리 그린 화면과 어긋나지 않게 브라우저에서만 그립니다.
import dynamic from "next/dynamic";
import { Loading } from "@/components/States";

export const PlaceGuideClient = dynamic(() => import("./PlaceGuide").then((m) => m.PlaceGuide), {
  ssr: false,
  loading: () => <Loading />,
});

"use client";

// 휴대폰 언어(navigator.languages)를 보고 언어를 고르므로, 서버가 미리 그린 화면과 어긋나지 않게 브라우저에서만 그립니다.
import dynamic from "next/dynamic";
import { Loading } from "@/components/States";

export const TrailGuideClient = dynamic(() => import("./TrailGuide").then((m) => m.TrailGuide), {
  ssr: false,
  loading: () => <Loading />,
});

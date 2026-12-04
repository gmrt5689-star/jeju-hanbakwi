"use client";

// 사이트 주소를 브라우저에서 읽어 QR 을 만들므로, 서버에서는 그리지 않습니다.
import dynamic from "next/dynamic";
import { Loading } from "@/components/States";

export const QrSheetClient = dynamic(() => import("./QrSheet").then((m) => m.QrSheet), {
  ssr: false,
  loading: () => <Loading />,
});

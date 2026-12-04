import type { NextConfig } from "next";

// 교재용으로 설정을 최소로 유지합니다.
const nextConfig: NextConfig = {
  // Tailwind CSS v4 를 Turbopack 에서 처리하는 설정 (create-next-app 이 만들어 준 그대로)
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // 개발 서버(npm run dev)만 해당: 안드로이드 에뮬레이터는 내 PC 를 10.0.2.2 로 부릅니다.
  // 이 주소를 허용해야 앱에서 연 웹 화면(QR 길 안내·3D 지도)이 "불러오는 중"에서 멈추지 않아요.
  allowedDevOrigins: ["10.0.2.2"],
};

export default nextConfig;

import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { ChatBot } from "@/components/chat/ChatBot";
import { BRAND, HOME_COPY } from "@/lib/brand";

export const metadata: Metadata = {
  // 발표 화면의 브라우저 탭에도 발표 제목이 보이도록 첫 화면 제목을 씁니다.
  title: { default: `${HOME_COPY.heroTitle} - ${HOME_COPY.heroTitleKo}`, template: `%s | ${HOME_COPY.heroTitle}` },
  description: BRAND.description,
};

export const viewport: Viewport = { themeColor: "#F26B1D" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        {/* Pretendard 글꼴. 불러오지 못하면 globals.css 의 시스템 글꼴로 대체됩니다. */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-screen antialiased">
        {/* 모든 화면에 같은 머리말(홈·탐색). 첫 화면 안의 구역 메뉴는 홈 화면의 SectionNav 에 있습니다. */}
        <Header />
        {/* 아래 pb-24 는 좁은 화면에서 하단 탭에 내용이 가리지 않게 하는 여백 */}
        <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 md:pb-12">{children}</main>
        {/* 제주 여행 도우미 챗봇: 모든 화면 오른쪽 아래 */}
        <ChatBot />
      </body>
    </html>
  );
}

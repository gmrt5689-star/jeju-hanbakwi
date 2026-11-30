import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: { default: `${BRAND.name} - ${BRAND.tagline}`, template: `%s | ${BRAND.name}` },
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
        <header className="border-b border-line bg-surface">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
            <Link href="/" className="shrink-0 text-lg font-extrabold text-primary">
              {BRAND.name}
            </Link>
            {/* 첫 화면 안의 구역으로 이동하는 메뉴. 좁은 화면에서는 가로로 밀어서 봅니다. */}
            <nav aria-label="첫 화면 구역" className="no-scrollbar flex gap-4 overflow-x-auto text-sm text-muted">
              <a href="#regions" className="shrink-0 hover:text-ink">권역 일정</a>
              <a href="#west" className="shrink-0 hover:text-ink">수월봉</a>
              <a href="#why" className="shrink-0 hover:text-ink">왜 서구권</a>
              <a href="#legend" className="shrink-0 hover:text-ink">산방산 권역</a>
              <a href="#oreum" className="shrink-0 hover:text-ink">오름</a>
              <a href="#food" className="shrink-0 hover:text-ink">먹거리</a>
              <a href="#language" className="shrink-0 hover:text-ink">언어 도움</a>
              <a href="#planner" className="shrink-0 hover:text-ink">AI 플래너</a>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6">{children}</main>
      </body>
    </html>
  );
}

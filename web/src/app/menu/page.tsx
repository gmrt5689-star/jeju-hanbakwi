// QR 로 연 메뉴(예시) 화면. 홈의 "QR 하나로, 같은 공식 번역" 카드에서 들어옵니다.
// 주소에 ?lang=ja 처럼 언어를 붙이면 그 언어로 열립니다. (나라별 QR 을 따로 붙여도 같은 화면)
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, QrCode, Search } from "lucide-react";
import { MenuBoard } from "@/components/menu/MenuBoard";
import { DISHES_PAGE_COPY, MENU_PAGE_COPY } from "@/lib/brand";

export const metadata: Metadata = { title: MENU_PAGE_COPY.title };

export default async function MenuPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  return (
    <div className="space-y-5">
      <div className="mx-auto max-w-md space-y-2 text-center">
        <Link href="/#language" className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
          <ArrowLeft size={13} aria-hidden="true" />
          {MENU_PAGE_COPY.back}
        </Link>
        <h1 className="flex items-center justify-center gap-2 text-xl font-bold">
          <QrCode size={22} className="text-primary" aria-hidden="true" />
          {MENU_PAGE_COPY.title}
        </h1>
        <p className="text-sm text-muted">{MENU_PAGE_COPY.intro}</p>
      </div>
      <MenuBoard initialLang={lang} />
      <p className="text-center text-[11px] text-muted">{MENU_PAGE_COPY.note}</p>
      <p className="text-center">
        <Link href="/dishes" className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:underline">
          <Search size={14} aria-hidden="true" />
          {DISHES_PAGE_COPY.open}
        </Link>
      </p>
    </div>
  );
}

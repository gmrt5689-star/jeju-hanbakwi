// 제주 음식 찾기(예시). 주소에 ?q=갈치 처럼 검색어를 붙이면 바로 그 결과로 열립니다.
import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/States";
import { DishSearch } from "@/components/dishes/DishSearch";
import { DISHES_PAGE_COPY } from "@/lib/brand";

export const metadata: Metadata = { title: DISHES_PAGE_COPY.title };

export default function DishesPage() {
  return (
    <div className="space-y-6 py-4">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold">{DISHES_PAGE_COPY.title}</h1>
        <p className="text-sm text-muted">{DISHES_PAGE_COPY.intro}</p>
      </div>
      {/* 검색어를 주소에서 읽으므로(useSearchParams) Suspense 로 감쌉니다. */}
      <Suspense fallback={<Loading />}>
        <DishSearch />
      </Suspense>
      <p className="text-center text-[11px] text-muted">{DISHES_PAGE_COPY.note}</p>
    </div>
  );
}

// 권역 소개를 읽다가 길게 스크롤하지 않고 위의 권역별 지도로 바로 돌아가는 링크.
import { ArrowUp } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";

export function BackToMap() {
  return (
    <a href="#legend-map" className="inline-flex items-center gap-1 rounded-pill border border-line bg-surface px-3 py-1 text-xs font-semibold text-secondary hover:bg-sand">
      <ArrowUp size={14} aria-hidden="true" />
      {HOME_COPY.backToMap}
    </a>
  );
}

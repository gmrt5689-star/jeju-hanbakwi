// 오름: 제주의 오름 수와 권역별 대표 오름의 볼거리.
// "1시간 섬"의 산·오름 이야기를 더 자세히 보여 주는 구역입니다.
import { Footprints, Info, Mountain } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import { OREUM_COUNT, OREUMS } from "@/lib/homeData";

export function OreumSection() {
  return (
    <section id="oreum" aria-labelledby="oreum-title" className="scroll-mt-28 space-y-3">
      <div className="space-y-1">
        <h2 id="oreum-title" className="text-lg font-bold">
          {HOME_COPY.oreumTitle}
        </h2>
        <p className="text-sm text-muted">{HOME_COPY.oreumDescription}</p>
      </div>

      <div className="flex items-center gap-3 rounded-card bg-surface p-4 ring-1 ring-line">
        <Mountain size={28} className="shrink-0 text-secondary" aria-hidden="true" />
        <div>
          <p className="text-sm text-muted">{HOME_COPY.oreumCountLabel}</p>
          <p className="text-2xl font-extrabold">{OREUM_COUNT}개</p>
        </div>
      </div>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {OREUMS.map((oreum) => (
          <li key={oreum.name} className="space-y-2 rounded-card border border-line bg-surface p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold">{oreum.name}</p>
              <span className="rounded-pill bg-sand px-2.5 py-0.5 text-xs text-muted">{oreum.region}</span>
            </div>
            <p className="text-sm">{oreum.highlight}</p>
            <p className="flex items-center gap-1 text-sm font-semibold text-primary">
              <Footprints size={14} aria-hidden="true" />
              {oreum.climb}
            </p>
            {oreum.note && (
              <p className="flex items-center gap-1 text-xs text-muted">
                <Info size={12} aria-hidden="true" />
                {oreum.note}
              </p>
            )}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">{HOME_COPY.oreumTimeNote}</p>
    </section>
  );
}

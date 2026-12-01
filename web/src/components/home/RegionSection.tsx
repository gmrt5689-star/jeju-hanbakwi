"use client";

// 1시간 섬: 네 권역 카드와 이동 수단(렌터카·버스) 고르기.
// 버스는 더 오래 걸린다는 걸 보여 주는 것이 목적이라, 고르면 시간이 바로 바뀝니다.
import { useState } from "react";
import { Clock, MapPin, Mountain, Waves } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import { REGIONS, TRAVEL_MODES, type TravelMode } from "@/lib/homeData";
import { formatMinutes } from "@/lib/travelTime";
import { chip } from "@/components/ui";

export function RegionSection() {
  const [mode, setMode] = useState<TravelMode>("car");

  return (
    <section id="regions" aria-labelledby="regions-title" className="scroll-mt-28 space-y-3">
      <div className="space-y-1">
        <h2 id="regions-title" className="text-lg font-bold">
          {HOME_COPY.regionsTitle}
        </h2>
        <p className="text-sm text-muted">{HOME_COPY.regionsDescription}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="이동 수단">
        {TRAVEL_MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={mode === item.id}
            onClick={() => setMode(item.id)}
            className={chip(mode === item.id)}
          >
            {item.label}
          </button>
        ))}
        <span className="text-xs text-muted">{HOME_COPY.regionsTimeNote}</span>
      </div>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {REGIONS.map((region) => (
          <li key={region.id} className="space-y-2 rounded-card border border-line bg-surface p-4">
            <div>
              <p className="font-bold">{region.name}</p>
              <p className="text-xs text-muted">{region.area}</p>
            </div>
            <ul className="space-y-1 text-sm">
              <li className="flex items-center gap-2">
                <Mountain size={16} className="text-secondary" aria-label="산·오름" />
                {region.mountain}
              </li>
              <li className="flex items-center gap-2">
                <Waves size={16} className="text-secondary" aria-label="바다" />
                {region.sea}
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={16} className="text-secondary" aria-label="체험" />
                {region.activity}
              </li>
            </ul>
            <p className="flex items-center gap-1 text-sm font-semibold text-primary">
              <Clock size={14} aria-hidden="true" />
              {formatMinutes(region.minutes[mode])}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

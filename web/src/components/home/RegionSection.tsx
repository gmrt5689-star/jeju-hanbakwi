"use client";

// 1시간 섬: 제주공항에서 출발하면 어느 권역이든 약 1시간이라는 것을 가장 크게 보여 줍니다.
// 그다음 이웃 권역끼리는 30~50분이면 옮겨 갈 수 있다는 것을 보여 주어, 하루에 두 권역도 무리가 없다는 걸 알립니다.
// 이동 수단(렌터카·버스)을 고르면 시간이 바로 바뀌어, 버스는 조금 더 걸린다는 것도 함께 보입니다.
// 마지막에 권역은 나눠 보는 기준일 뿐 순서대로 돌 필요는 없다는 안내를 덧붙입니다.
import { Revised } from "@/components/Revised";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, Clock, Droplets, Heart, MapPin, Mountain, Plane, Route, Trees, Waves } from "lucide-react";
import { HOME_COPY, ROUTE_PAGE_COPY } from "@/lib/brand";
import { NEIGHBOR_HOPS, REGIONS, TRAVEL_MODES, TRIP_GROUPS, type TravelMode } from "@/lib/homeData";
import { formatMinutes } from "@/lib/travelTime";
import { btnPrimary, chip } from "@/components/ui";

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

      <h3 className="flex items-center gap-2 pt-1 text-xl font-extrabold text-primary">
        <Plane size={22} aria-hidden="true" />
        {HOME_COPY.regionsAirportTitle}
      </h3>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="공항에서 네 권역까지">
        {REGIONS.map((region) => (
          <li key={region.id} className="space-y-2 rounded-card border border-line bg-surface p-3">
            <div>
              <p className="font-bold">{region.name}</p>
              <p className="text-xs text-muted">{region.area}</p>
            </div>
            <p className="flex items-center gap-1 text-lg font-extrabold text-primary">
              <Clock size={16} aria-hidden="true" />
              {formatMinutes(region.minutes[mode])}
            </p>
            <ul className="space-y-1 text-xs">
              <li className="flex items-center gap-1.5">
                {region.mountainKind === "waterfall" ? (
                  <Droplets size={14} className="shrink-0 text-secondary" aria-label="폭포" />
                ) : (
                  <Mountain size={14} className="shrink-0 text-secondary" aria-label="산·오름" />
                )}
                <Revised text={region.mountain} />
              </li>
              <li className="flex items-center gap-1.5">
                <Waves size={14} className="shrink-0 text-secondary" aria-label="바다" />
                <Revised text={region.sea} />
              </li>
              <li className="flex items-center gap-1.5">
                {region.activityKind === "forest" ? (
                  <Trees size={14} className="shrink-0 text-secondary" aria-label="숲" />
                ) : (
                  <MapPin size={14} className="shrink-0 text-secondary" aria-label="체험" />
                )}
                {region.activity}
              </li>
            </ul>
          </li>
        ))}
      </ul>

      <h3 className="flex items-center gap-2 pt-1 font-bold">
        <ArrowLeftRight size={18} className="text-secondary" aria-hidden="true" />
        {HOME_COPY.regionsNeighborTitle}
      </h3>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="이웃 권역 사이 이동 시간">
        {NEIGHBOR_HOPS.map((hop) => (
          <li key={`${hop.from}-${hop.to}`} className="rounded-card bg-surface p-3 ring-1 ring-line">
            <p className="text-sm font-semibold">
              {hop.from} ↔ {hop.to}
            </p>
            <p className="text-lg font-extrabold text-secondary">{formatMinutes(hop.minutes[mode])}</p>
          </li>
        ))}
      </ul>

      <p className="flex items-start gap-2 rounded-card border border-primary/30 bg-surface p-3 text-sm font-semibold">
        <Heart size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
        {HOME_COPY.regionsTasteNote}
      </p>

      {/* 취향 따라 고르는 여행: 네 묶음 카드 안에 이름표로 짧게 */}
      <div className="space-y-2">
        <div className="text-center">
          <h3 className="font-bold">{HOME_COPY.themeTripsTitle}</h3>
          <p className="text-sm text-muted">{HOME_COPY.themeTripsNote}</p>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {TRIP_GROUPS.map((g) => (
            <li key={g.title} className="space-y-2 rounded-card bg-surface p-4 ring-1 ring-line">
              <p className="flex items-center gap-2 font-bold">
                <span className="text-xl" aria-hidden="true">
                  {g.emoji}
                </span>
                {g.title}
              </p>
              <ul className="flex flex-wrap gap-1.5">
                {g.items.map((it) => (
                  <li key={it.name} className="inline-flex items-center gap-1 rounded-pill bg-sand px-2.5 py-1 text-xs font-semibold ring-1 ring-line">
                    {it.name}
                    {it.badge && (
                      <span className={`rounded-pill px-1.5 text-[10px] font-bold text-white ${it.badge === "예약" ? "bg-alert" : "bg-secondary"}`}>{it.badge}</span>
                    )}
                  </li>
                ))}
              </ul>
              {g.note && <p className="text-xs text-muted">※ {g.note}</p>}
            </li>
          ))}
        </ul>
      </div>

      {/* 1시간 섬을 직접 해 보기: 지도에서 명소를 골라 가장 짧은 동선을 그려 봅니다. */}
      <div className="flex justify-center">
        <Link href="/route" className={btnPrimary}>
          <Route size={16} aria-hidden="true" />
          {ROUTE_PAGE_COPY.open}
        </Link>
      </div>
    </section>
  );
}

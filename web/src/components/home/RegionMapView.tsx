"use client";

// 권역별 지도: 서부·북부·남부·동부·한라산을 색으로 나눈 제주 지도. 권역을 누르면 절벽처럼 솟아오르고 나머지는 흐려집니다(동선 짜기 지도와 같은 방식).
// 누른 권역이 서부·남부·동부·북부이면 아래의 그 권역 소개로 부드럽게 내려갑니다.
// 동선 짜기 지도와 같은 그림 자료(routeData)를 써서 두 지도가 어긋나지 않게 합니다.
import { useState } from "react";
import { HOME_COPY } from "@/lib/brand";
import { project, type LatLng } from "@/lib/route";
import { regionLook } from "@/lib/routeTheme";
import { COASTLINE, MAP_BOUNDS, MAP_H, MAP_W, REGION_GLOW, REGION_SHAPE, type RegionId, ROUTE_REGIONS, ROUTE_SPOTS } from "@/lib/routeData";

const xy = (p: LatLng) => project(p, MAP_BOUNDS, MAP_W, MAP_H);
const toPath = (pts: LatLng[]) => pts.map((p, i) => `${i ? "L" : "M"}${xy(p).x},${xy(p).y}`).join(" ") + " Z";
const coastPath = toPath(COASTLINE);
const CLIFF = 24; // 솟아오르는 높이(지도 픽셀)
const STEPS = Array.from({ length: CLIFF / 2 + 1 }, (_, i) => i * 2);
// 권역 → 아래 소개 구역의 id (한라산은 따로 소개 구역이 없습니다)
const SECTION: Partial<Record<RegionId, string>> = { west: "legend-west", south: "legend-south", east: "legend-east", city: "legend-north" };

export function RegionMapView() {
  const [region, setRegion] = useState<RegionId | null>(null);
  const pick = (id: RegionId) => {
    const next = region === id ? null : id;
    setRegion(next);
    const target = next && SECTION[next];
    if (target) document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <figure className="space-y-2">
      <div className="overflow-hidden rounded-card bg-[var(--section-regions)] ring-1 ring-line">
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="block w-full touch-manipulation select-none" role="group" aria-label={HOME_COPY.regionMapLabel}>
          <defs>
            <clipPath id="region-island">
              <path d={coastPath} />
            </clipPath>
          </defs>
          <g clipPath="url(#region-island)">
            <rect x={0} y={0} width={MAP_W} height={MAP_H} fill="var(--color-sand)" />
            {ROUTE_REGIONS.map((r) => (
              <path
                key={r.id}
                d={toPath(REGION_SHAPE[r.id])}
                fill={r.color}
                onClick={() => pick(r.id)}
                className="cursor-pointer"
                style={{ opacity: regionLook(region, r.id) === "dim" ? 0.3 : 0.9, transition: "opacity 300ms ease" }}
              />
            ))}
          </g>
          <path d={coastPath} fill="none" stroke="var(--color-ink)" strokeOpacity={0.35} strokeWidth={2} />
          {/* 고른 권역: 같은 모양을 조금씩 위로 겹쳐 쌓아 옆면(벽)을 만들고, 맨 위에 밝은 윗면 */}
          {ROUTE_REGIONS.map((r) => {
            const up = regionLook(region, r.id) === "raised";
            return (
              <g key={r.id} pointerEvents="none" style={{ opacity: up ? 1 : 0, transition: "opacity 300ms ease" }}>
                {STEPS.map((h) => (
                  <g key={h} style={{ transform: `translateY(${up ? -h : 0}px)`, transition: "transform 300ms ease" }}>
                    <path
                      d={toPath(REGION_SHAPE[r.id])}
                      clipPath="url(#region-island)"
                      fill={h === CLIFF ? r.color : `color-mix(in srgb, ${r.color} 72%, #000)`}
                      stroke={h === CLIFF ? "white" : "none"}
                      strokeOpacity={0.7}
                      strokeWidth={2}
                      style={{ filter: h === 0 ? "drop-shadow(0 6px 6px rgba(0,0,0,0.3))" : h === CLIFF ? "saturate(1.6)" : "none" }}
                    />
                  </g>
                ))}
              </g>
            );
          })}
          {ROUTE_SPOTS.map((s) => (
            <circle key={s.id} cx={xy(s).x} cy={xy(s).y} r={5} fill="var(--color-ink)" fillOpacity={0.55} stroke="white" strokeWidth={1.5} pointerEvents="none" style={{ opacity: regionLook(region, s.region) === "dim" ? 0.3 : 1, transition: "opacity 300ms ease" }} />
          ))}
          {ROUTE_REGIONS.map((r) => {
            const p = xy(REGION_GLOW[r.id].label);
            const up = regionLook(region, r.id) === "raised";
            return (
              <text
                key={r.id}
                x={p.x}
                y={p.y - (up ? CLIFF : 0)}
                textAnchor="middle"
                fontSize={r.id === "hallasan" ? 30 : 34}
                fontWeight={800}
                fill="var(--color-ink)"
                fillOpacity={regionLook(region, r.id) === "dim" ? 0.35 : 0.8}
                paintOrder="stroke"
                stroke="white"
                strokeWidth={5}
                strokeLinejoin="round"
                role="button"
                tabIndex={0}
                aria-pressed={up}
                className="cursor-pointer"
                onClick={() => pick(r.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && pick(r.id)}
                style={{ transition: "y 300ms ease, fill-opacity 300ms ease" }}
              >
                {r.name}
              </text>
            );
          })}
        </svg>
      </div>
      <figcaption className="text-xs text-muted">{HOME_COPY.regionMapNote}</figcaption>
    </figure>
  );
}

// 권역별 지도: 서부·북부·남부·동부·한라산을 색으로 나눈 제주 지도(눌러 보는 기능 없이 한눈에 보는 그림).
// 동선 짜기 지도와 같은 그림 자료(routeData)를 써서 두 지도가 어긋나지 않게 합니다.
import { HOME_COPY } from "@/lib/brand";
import { project, type LatLng } from "@/lib/route";
import { COASTLINE, MAP_BOUNDS, MAP_H, MAP_W, REGION_GLOW, REGION_SHAPE, ROUTE_REGIONS, ROUTE_SPOTS } from "@/lib/routeData";

const xy = (p: LatLng) => project(p, MAP_BOUNDS, MAP_W, MAP_H);
const toPath = (pts: LatLng[]) => pts.map((p, i) => `${i ? "L" : "M"}${xy(p).x},${xy(p).y}`).join(" ") + " Z";
const coastPath = toPath(COASTLINE);

export function RegionMapView() {
  return (
    <figure className="space-y-2">
      <div className="overflow-hidden rounded-card bg-[var(--section-regions)] ring-1 ring-line">
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="block w-full" role="img" aria-label={HOME_COPY.regionMapLabel}>
          <defs>
            <clipPath id="region-island">
              <path d={coastPath} />
            </clipPath>
          </defs>
          <g clipPath="url(#region-island)">
            <rect x={0} y={0} width={MAP_W} height={MAP_H} fill="var(--color-sand)" />
            {ROUTE_REGIONS.map((r) => (
              <path key={r.id} d={toPath(REGION_SHAPE[r.id])} fill={r.color} opacity={0.9} />
            ))}
          </g>
          <path d={coastPath} fill="none" stroke="var(--color-ink)" strokeOpacity={0.35} strokeWidth={2} />
          {ROUTE_SPOTS.map((s) => (
            <circle key={s.id} cx={xy(s).x} cy={xy(s).y} r={5} fill="var(--color-ink)" fillOpacity={0.55} stroke="white" strokeWidth={1.5} />
          ))}
          {ROUTE_REGIONS.map((r) => {
            const p = xy(REGION_GLOW[r.id].label);
            return (
              <text key={r.id} x={p.x} y={p.y} textAnchor="middle" fontSize={r.id === "hallasan" ? 30 : 34} fontWeight={800} fill="var(--color-ink)" fillOpacity={0.75} paintOrder="stroke" stroke="white" strokeWidth={5} strokeLinejoin="round">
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

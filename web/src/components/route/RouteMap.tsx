"use client";

// 동선 짜기: 제주 지도를 권역별 색으로 나누고, 가고 싶은 명소를 누르면(마우스·손가락) 누른 순서대로 길을 그어 줍니다.
// "가장 짧은 순서로 바꾸기" 를 켜면 같은 곳들을 가장 짧게 도는 순서로 바꿔 줍니다.
// 지도는 라이브러리 없이 SVG 로 그립니다. 권역 색은 권역 중심에서 둥글게 번지게 칠하고,
// 일주도로·5·16도로·평화로 같은 큰길을 흔한 도로 지도처럼(테두리 있는 흰·연주황 선) 대강 그립니다.
import Link from "next/link";
import { Clock, Plane, PlaneLanding, QrCode, RotateCcw, Sparkles } from "lucide-react";
import { useRoutePlanner } from "@/hooks/useRoutePlanner";
import { ThemePicker } from "@/components/route/ThemePicker";
import { focusIds, regionLook, shownSpots, trailsFor } from "@/lib/routeTheme";
import { PLACE_PAGE_COPY, ROUTE_PAGE_COPY } from "@/lib/brand";
import { CROWD_LABEL, statusAt, type OpenState } from "@/lib/openStatus";
import { project, splitMinutes, type LatLng, type Leg } from "@/lib/route";
import { AIRPORT, COASTLINE, FERRY, MAP_BOUNDS, MAP_H, MAP_W, REGION_GLOW, RING_ROAD_NAME, ROADS, ROUTE_REGIONS, SPOT_SCHEDULES, TRAILS } from "@/lib/routeData";

const xy = (p: LatLng) => project(p, MAP_BOUNDS, MAP_W, MAP_H);
const toPath = (pts: LatLng[], close = false) => pts.map((p, i) => `${i ? "L" : "M"}${xy(p).x},${xy(p).y}`).join(" ") + (close ? " Z" : "");
const coastPath = toPath(COASTLINE, true);
// 일주도로: 해안선을 섬 가운데 쪽으로 조금(4.5%) 당겨서 그립니다.
const MID = { lat: 33.38, lng: 126.55 };
const ringPath = toPath(COASTLINE.map((p) => ({ lat: MID.lat + (p.lat - MID.lat) * 0.955, lng: MID.lng + (p.lng - MID.lng) * 0.955 })), true);
// 권역 경계 바깥 끝(이 끝에 닿은 권역은 바탕을 지도 밖까지 늘립니다)
const EDGE = {
  minLat: Math.min(...ROUTE_REGIONS.map((r) => r.box.minLat)),
  maxLat: Math.max(...ROUTE_REGIONS.map((r) => r.box.maxLat)),
  minLng: Math.min(...ROUTE_REGIONS.map((r) => r.box.minLng)),
  maxLng: Math.max(...ROUTE_REGIONS.map((r) => r.box.maxLng)),
};
const ROAD_FILL = "color-mix(in srgb, var(--color-primary) 30%, white)";
// 입장 상태 색: 가능(청록) · 곧 마감(주황) · 마감/열기 전(회색) · 휴무(경고)
const STATE_COLOR: Record<OpenState, string> = {
  open: "var(--color-secondary)",
  closing: "var(--color-primary)",
  before: "var(--color-muted)",
  after: "var(--color-muted)",
  dayoff: "var(--color-alert)",
};
const pad = (n: number) => String(n).padStart(2, "0");
const toDateInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function RouteMap() {
  const { picked, toggle, clear, fromAirport, setFromAirport, optimize, setOptimize, returnHome, setReturnHome, when, setWhen, group, setGroup, topic, setTopic, region, pickRegion, move, route, legs, returnLeg, km, minutes, saved } = useRoutePlanner();
  const statusOf = (id: string) => statusAt(SPOT_SCHEDULES[id], when);
  const setDay = (v: string) => {
    const [y, m, dd] = v.split("-").map(Number);
    if (y) setWhen(new Date(y, m - 1, dd, when.getHours(), when.getMinutes()));
  };
  const setHour = (h: number) => setWhen(new Date(when.getFullYear(), when.getMonth(), when.getDate(), h, 0));
  const start = fromAirport ? AIRPORT : null;
  // route[i] 로 들어오는 구간(출발점이 없으면 첫 명소는 구간이 없음)
  // 권역 경계(box)를 지도 위 네모로. 바깥 끝 권역은 지도 밖까지 늘려 흐리게 번질 때 가장자리가 비지 않게.
  const boxRect = (box: (typeof ROUTE_REGIONS)[number]["box"]) => {
    const tl = xy({ lat: box.maxLat, lng: box.minLng });
    const br = xy({ lat: box.minLat, lng: box.maxLng });
    const x = box.minLng <= EDGE.minLng ? -MAP_W : tl.x;
    const y = box.maxLat >= EDGE.maxLat ? -MAP_H : tl.y;
    const x2 = box.maxLng >= EDGE.maxLng ? MAP_W * 2 : br.x;
    const y2 = box.minLat <= EDGE.minLat ? MAP_H * 2 : br.y;
    return { x, y, width: x2 - x, height: y2 - y };
  };
  const legTo = (i: number): Leg | undefined => (start ? legs[i] : i > 0 ? legs[i - 1] : undefined);
  // 지도에 그을 선 조각: 차(주황)와 배(파랑). 섬으로 가는 구간은 항구에서 차 → 배로 나뉩니다.
  // 한라산 정상은 들머리(성판악)에서 차 → 걷기(초록 점선)로 나뉩니다.
  const segments: { a: LatLng; b: LatLng; ferry: boolean; hike?: boolean }[] = [];
  route.forEach((s, i) => {
    const prev = i ? route[i - 1] : start;
    const leg = legTo(i);
    if (!prev || !leg) return;
    if (leg.hike && leg.via) {
      if (s.hike) segments.push({ a: prev, b: leg.via, ferry: false }, { a: leg.via, b: s, ferry: false, hike: true });
      else segments.push({ a: prev, b: leg.via, ferry: false, hike: true }, { a: leg.via, b: s, ferry: false });
    } else if (leg.ferry && leg.via) {
      if (s.ferry) segments.push({ a: prev, b: leg.via, ferry: false }, { a: leg.via, b: s, ferry: true });
      else segments.push({ a: prev, b: leg.via, ferry: true }, { a: leg.via, b: s, ferry: false });
    } else segments.push({ a: prev, b: s, ferry: false });
  });
  // 공항으로 돌아오는 구간
  const lastStop = route[route.length - 1];
  if (returnLeg && lastStop) {
    if (returnLeg.hike && returnLeg.via) segments.push({ a: lastStop, b: returnLeg.via, ferry: false, hike: true }, { a: returnLeg.via, b: AIRPORT, ferry: false });
    else if (returnLeg.ferry && returnLeg.via) segments.push({ a: lastStop, b: returnLeg.via, ferry: true }, { a: returnLeg.via, b: AIRPORT, ferry: false });
    else segments.push({ a: lastStop, b: AIRPORT, ferry: false });
  }
  const usesFerry = segments.some((g) => g.ferry);
  const orderOf = (id: string) => route.findIndex((s) => s.id === id);
  // 주제를 눌렀을 때만 그 장소들을 띄웁니다(평소엔 비어 있음 → 기존 지도 그대로).
  const focus = focusIds(topic);

  return (
    <div className="space-y-3">
    <ThemePicker group={group} setGroup={setGroup} topic={topic} setTopic={setTopic} />
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <div className="overflow-hidden rounded-card bg-[var(--section-regions)] ring-1 ring-line">
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="block w-full touch-manipulation select-none" role="group" aria-label={ROUTE_PAGE_COPY.mapLabel}>
          <defs>
            <clipPath id="island">
              <path d={coastPath} />
            </clipPath>
            {/* 권역 바탕을 흐리게 번지게: 둥근 색 사이 빈 곳을 이웃 권역 색으로 채웁니다 */}
            <filter id="region-soft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={25} />
            </filter>
            {/* 권역 중심에서 바깥으로 옅어지는 색 */}
            {ROUTE_REGIONS.map((r) => (
              <radialGradient key={r.id} id={`glow-${r.id}`}>
                <stop offset="0%" style={{ stopColor: r.color, stopOpacity: 1 }} />
                <stop offset="65%" style={{ stopColor: r.color, stopOpacity: 0.85 }} />
                <stop offset="100%" style={{ stopColor: r.color, stopOpacity: 0 }} />
              </radialGradient>
            ))}
          </defs>

          {/* 섬 바탕 + 권역 색(중심에서 둥글게) — 섬 모양으로 잘라 냅니다 */}
          <g clipPath="url(#island)">
            <rect x={0} y={0} width={MAP_W} height={MAP_H} fill="var(--color-sand)" />
            {/* 취향으로 찾기(주제)를 고르면 권역 색을 빼고, 그 활동이 어디 있는지만 보여 줍니다 */}
            {/* 권역 바탕: 권역 경계(box)대로 칠하고 흐리게. 바깥 끝 권역은 지도 밖까지 늘려 가장자리가 비지 않게 */}
            {!topic && (
              <g filter="url(#region-soft)">
                {ROUTE_REGIONS.map((r) => {
                  const look = regionLook(region, r.id);
                  return (
                    <rect
                      key={r.id}
                      {...boxRect(r.box)}
                      fill={r.color}
                      style={{ opacity: look === "dim" ? 0.25 * 0.75 : 0.75, transition: "opacity 300ms ease" }}
                    />
                  );
                })}
              </g>
            )}
            {/* 권역을 누르면 그 권역은 밝아지며 솟아오르고(크게·그림자), 나머지는 반투명. 고른 권역은 맨 위에 그립니다. */}
            {!topic &&
              [...ROUTE_REGIONS]
                .sort((a, b) => Number(a.id === region) - Number(b.id === region))
                .map((r) => {
                  const g = REGION_GLOW[r.id];
                  const p = xy(g.center);
                  const look = regionLook(region, r.id);
                  return (
                    <ellipse
                      key={r.id}
                      cx={p.x}
                      cy={p.y}
                      rx={g.rx}
                      ry={g.ry}
                      fill={`url(#glow-${r.id})`}
                      onClick={() => pickRegion(r.id)}
                      className="cursor-pointer"
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                        transition: "transform 300ms ease, opacity 300ms ease, filter 300ms ease",
                        transform: look === "raised" ? "scale(1.08)" : "scale(1)",
                        opacity: look === "dim" ? 0.25 : 1,
                        filter: look === "raised" ? "brightness(1.12) saturate(1.5) drop-shadow(0 8px 10px rgba(0,0,0,0.35))" : "none",
                      }}
                    />
                  );
                })}
            {/* 고른 권역은 칠해진 바탕 전체가 진해지며 위로 떠오릅니다(가운데 타원만이 아니라). 누르기는 아래 타원이 받습니다. */}
            {!topic &&
              ROUTE_REGIONS.map((r) => {
                const g = REGION_GLOW[r.id];
                const p = xy(g.center);
                const up = regionLook(region, r.id) === "raised";
                return (
                  <g
                    key={r.id}
                    pointerEvents="none"
                    style={{
                      opacity: up ? 1 : 0,
                      transform: up ? "translateY(-6px)" : "none",
                      transition: "opacity 300ms ease, transform 300ms ease",
                      filter: "saturate(1.6) brightness(1.04) drop-shadow(0 6px 6px rgba(0,0,0,0.22))",
                    }}
                  >
                    <g filter="url(#region-soft)">
                      <rect {...boxRect(r.box)} fill={r.color} />
                    </g>
                    <ellipse cx={p.x} cy={p.y} rx={g.rx} ry={g.ry} fill={`url(#glow-${r.id})`} />
                  </g>
                );
              })}
          </g>
          <path d={coastPath} fill="none" stroke="var(--color-ink)" strokeOpacity={0.35} strokeWidth={2} />

          {/* 큰길: 회색 테두리 위에 안쪽 색을 겹쳐 도로처럼 보이게 */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={ringPath} stroke="var(--color-muted)" strokeOpacity={0.45} strokeWidth={7} />
            <path d={ringPath} stroke="white" strokeWidth={4} />
            {ROADS.map((r) => (
              <g key={r.name}>
                <path d={toPath(r.points)} stroke="var(--color-muted)" strokeOpacity={0.5} strokeWidth={9} />
                <path d={toPath(r.points)} stroke={ROAD_FILL} strokeWidth={6} />
              </g>
            ))}
          </g>
          {ROADS.map((r) => {
            const p = xy(r.points[r.labelAt]);
            return (
              <text key={r.name} x={p.x + 10} y={p.y} fontSize={12} fontWeight={700} fill="var(--color-muted)" paintOrder="stroke" stroke="white" strokeWidth={4}>
                {r.name}
              </text>
            );
          })}
          <text x={xy(COASTLINE[8]).x + 6} y={xy(COASTLINE[8]).y + 26} fontSize={11} fontWeight={700} fill="var(--color-muted)" paintOrder="stroke" stroke="white" strokeWidth={4}>
            {RING_ROAD_NAME}
          </text>

          {/* 권역 이름: 권역 중심에 */}
          {/* 권역 이름도 단추: 누르면 그 권역을 띄우고, 다시 누르면 원래대로 */}
          {!topic && ROUTE_REGIONS.map((r) => {
            const p = xy(REGION_GLOW[r.id].label);
            const look = regionLook(region, r.id);
            return (
              <text
                key={r.id}
                x={p.x}
                y={p.y}
                textAnchor="middle"
                fontSize={24}
                fontWeight={800}
                fill="var(--color-ink)"
                paintOrder="stroke"
                stroke="white"
                strokeWidth={5}
                strokeOpacity={0.6}
                role="button"
                tabIndex={0}
                aria-pressed={look === "raised"}
                onClick={() => pickRegion(r.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && pickRegion(r.id)}
                className="cursor-pointer outline-none"
                style={{
                  transition: "transform 300ms ease, opacity 300ms ease",
                  transform: look === "raised" ? "translateY(-8px)" : "none",
                  opacity: look === "raised" ? 0.95 : look === "dim" ? 0.15 : 0.4,
                }}
              >
                {r.name}
              </text>
            );
          })}

          {/* 동선: 고른 순서대로 잇고, 점선이 흐르며 움직이게 합니다. 차는 주황, 배는 파랑. */}
          {/* 올레길 · 자전거길: 주제를 골랐을 때만. 번호는 코스 시작점 / 인증센터 */}
          {trailsFor(topic).map((k) => {
            const t = TRAILS[k];
            const marks = t.loopLabel ? [...t.marks, t.loopLabel] : t.marks;
            return (
              <g key={k} aria-label={t.name}>
                <path d={toPath(t.marks, true)} fill="none" stroke={t.color} strokeWidth={3.5} strokeDasharray="7 5" strokeLinejoin="round" />
                {t.loop && <path d={toPath(t.loop, true)} fill="none" stroke={t.color} strokeWidth={3} strokeDasharray="5 4" />}
                {marks.map((m) => {
                  const p = xy(m);
                  return (
                    <g key={m.label} transform={`translate(${p.x},${p.y})`}>
                      <circle r={m.label.length > 2 ? 12 : 9} fill="white" stroke={t.color} strokeWidth={2} />
                      <text y={3.5} textAnchor="middle" fontSize={9} fontWeight={800} fill={t.color}>
                        {m.label}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {segments.map((g, i) => {
            const a = xy(g.a);
            const b = xy(g.b);
            return (
              <path
                key={i}
                d={`M${a.x},${a.y} L${b.x},${b.y}`}
                fill="none"
                stroke={g.hike ? "var(--color-secondary)" : g.ferry ? "var(--chart-domestic)" : "var(--color-primary)"}
                strokeWidth={4}
                strokeLinecap="round"
                strokeDasharray={g.hike ? "2 6" : g.ferry ? "4 7" : "10 8"}
              >
                <animate attributeName="stroke-dashoffset" from="36" to="0" dur="1s" repeatCount="indefinite" />
              </path>
            );
          })}
          {/* 성산항(배 타는 곳): 배 구간이 있을 때만 */}
          {usesFerry && (
            <g transform={`translate(${xy(FERRY.port).x},${xy(FERRY.port).y})`}>
              <circle r={11} fill="var(--chart-domestic)" />
              <text y={5} textAnchor="middle" fontSize={13}>⛴</text>
              <text x={-10} y={-14} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--chart-domestic)" paintOrder="stroke" stroke="white" strokeWidth={4}>
                {FERRY.port.name}
              </text>
            </g>
          )}

          {/* 공항 */}
          {/* 공항: 누르면 "마지막에 공항으로 돌아오기" 를 켜고 끕니다 */}
          {(
            <g
              transform={`translate(${xy(AIRPORT).x},${xy(AIRPORT).y})`}
              role="button"
              tabIndex={0}
              aria-pressed={returnHome}
              aria-label={ROUTE_PAGE_COPY.returnHome}
              onClick={() => setReturnHome(!returnHome)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setReturnHome(!returnHome)}
              className="cursor-pointer outline-none"
            >
              <circle r={returnHome ? 20 : 16} fill="var(--color-ink)" stroke={returnHome ? "var(--color-primary)" : "white"} strokeWidth={3} />
              <text y={6} textAnchor="middle" fontSize={16} fill="white">✈</text>
              <text y={-22} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--color-ink)">{AIRPORT.name}</text>
            </g>
          )}

          {/* 명소: 누르면 고르고, 다시 누르면 뺍니다 */}
          {shownSpots(focus, picked).map((s) => {
            const p = xy(s);
            const n = orderOf(s.id);
            const on = n >= 0;
            // 주제를 골랐으면 그 장소를 주황 테두리로 띄웁니다.
            const inTopic = focus.includes(s.id);
            // 다른 권역을 띄웠으면 이 명소는 흐리게(고른 곳은 그대로)
            const dim = !topic && !on && regionLook(region, s.region) === "dim";
            return (
              <g
                key={s.id}
                transform={`translate(${p.x},${p.y})`}
                opacity={dim ? 0.3 : 1}
                style={{ transition: "opacity 300ms ease" }}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={`${s.name}${on ? ` (${n + 1}번째)` : ""}`}
                onClick={() => toggle(s.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && toggle(s.id)}
                className="cursor-pointer outline-none [&:focus-visible>circle]:stroke-ink"
              >
                {inTopic && <circle r={27} fill="color-mix(in srgb, var(--color-primary) 22%, white)" stroke="var(--color-primary)" strokeOpacity={0.6} strokeWidth={1.5} />}
                <circle r={on ? 19 : 16} fill={on ? "var(--color-primary)" : "white"} stroke={on ? "white" : s.ferry ? "var(--chart-domestic)" : "var(--color-line)"} strokeWidth={3} />
                {/* 입장 상태 점 */}
                <circle cx={-13} cy={-13} r={6} fill={STATE_COLOR[statusOf(s.id).state]} stroke="white" strokeWidth={2} />
                {s.ferry && (
                  <text x={16} y={-12} fontSize={14} aria-hidden="true">
                    ⛴
                  </text>
                )}
                <text y={6} textAnchor="middle" fontSize={on ? 16 : 15} fontWeight={800} fill={on ? "white" : "var(--color-ink)"}>
                  {on ? n + 1 : s.emoji}
                </text>
                <text
                  x={s.label === "left" ? -24 : 0}
                  y={s.label === "top" ? -26 : s.label === "left" ? 5 : 34}
                  textAnchor={s.label === "left" ? "end" : "middle"} fontSize={13} fontWeight={on ? 800 : 600} fill="var(--color-ink)" paintOrder="stroke" stroke="white" strokeWidth={4}>
                  {s.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* 오른쪽(좁은 화면은 아래): 고른 순서와 거리 */}
      <aside className="space-y-3 rounded-card bg-surface p-4 ring-1 ring-line">
        <div className="space-y-2 rounded-xl bg-sand p-3">
          <p className="flex items-center gap-1.5 text-xs font-bold">
            <Clock size={14} className="text-primary" aria-hidden="true" />
            {ROUTE_PAGE_COPY.whenTitle}
          </p>
          <div className="flex gap-1.5">
            <input type="date" value={toDateInput(when)} onChange={(e) => setDay(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-2 py-1 text-xs" />
            <select value={when.getHours()} onChange={(e) => setHour(Number(e.target.value))} className="rounded-lg border border-line bg-surface px-2 py-1 text-xs">
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>
                  {pad(h)}시
                </option>
              ))}
            </select>
            <button type="button" onClick={() => setWhen(new Date())} className="rounded-lg border border-line bg-surface px-2 py-1 text-xs font-semibold hover:bg-white">
              {ROUTE_PAGE_COPY.whenNow}
            </button>
          </div>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
            {([["open", "open"], ["closing", "closing"], ["after", "closed"], ["dayoff", "dayoff"]] as const).map(([st, key]) => (
              <li key={st} className="flex items-center gap-1">
                <span className="size-2.5 rounded-full" style={{ background: STATE_COLOR[st] }} />
                {ROUTE_PAGE_COPY.legend[key]}
              </li>
            ))}
          </ul>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={fromAirport} onChange={(e) => setFromAirport(e.target.checked)} className="size-4 accent-primary" />
          <Plane size={15} className="text-primary" aria-hidden="true" />
          {ROUTE_PAGE_COPY.fromAirport}
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={returnHome} onChange={(e) => setReturnHome(e.target.checked)} className="size-4 accent-primary" />
          <PlaneLanding size={15} className="text-primary" aria-hidden="true" />
          {ROUTE_PAGE_COPY.returnHome}
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={optimize} onChange={(e) => setOptimize(e.target.checked)} className="size-4 accent-primary" />
          <Sparkles size={15} className="text-primary" aria-hidden="true" />
          {ROUTE_PAGE_COPY.optimize}
        </label>
        {/* 누른 순서보다 짧은 순서가 있으면 얼마나 줄어드는지 알려 줍니다 */}
        {!optimize && saved > 0 && route.length > 1 && (
          <p className="rounded-xl bg-secondary/10 px-3 py-2 text-xs font-semibold text-secondary">{ROUTE_PAGE_COPY.canSave(saved)}</p>
        )}

        {route.length === 0 ? (
          <p className="rounded-xl bg-sand p-4 text-center text-sm text-muted">{ROUTE_PAGE_COPY.empty}</p>
        ) : (
          <>
            <ol className="space-y-1.5">
              {route.map((s, i) => {
                const leg = legTo(i);
                return (
                  <li key={s.id} className="space-y-0.5 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-white">{i + 1}</span>
                      <span className="flex-1 font-semibold">
                        {s.emoji} {s.name}
                      </span>
                      {/* 현장 QR 을 찍으면 열리는 안내 화면(손님 언어로 입장 가능 여부) */}
                      <Link href={`/place/${s.id}`} target="_blank" className="rounded-md p-1 text-muted hover:bg-sand hover:text-primary" aria-label={`${s.name} ${PLACE_PAGE_COPY.open}`} title={PLACE_PAGE_COPY.open}>
                        <QrCode size={15} aria-hidden="true" />
                      </Link>
                      {leg && (
                        <span className="text-xs text-muted tabular-nums">
                          {leg.hike ? "🥾 " : leg.ferry ? "⛴ " : leg.move === "walk" ? "🚶 " : leg.move === "bike" ? "🚲 " : ""}약 {leg.minutes}분
                        </span>
                      )}
                    </div>
                    {/* 입장 상태와 붐빔 정도 */}
                    {(() => {
                      const st = statusOf(s.id);
                      const note = SPOT_SCHEDULES[s.id].note;
                      return (
                        <p className="ml-8 flex flex-wrap items-center gap-1 text-[11px]">
                          <span className="rounded-pill px-1.5 py-0.5 font-bold text-white" style={{ background: STATE_COLOR[st.state] }}>
                            {st.message}
                          </span>
                          {st.crowd !== null && <span className="text-muted">· {CROWD_LABEL[st.crowd]}</span>}
                          {note && <span className="w-full text-muted">※ {note}</span>}
                        </p>
                      );
                    })()}
                    {/* 배로만 가는 섬: 차로 못 간다는 것과 배 시간을 알려 줍니다 */}
                    {/* 걸어서만 가는 정상: 들머리와 걷는 시간을 알려 줍니다 */}
                    {s.hike && <p className="ml-8 rounded-lg bg-secondary/10 px-2 py-1 text-[11px] text-secondary">{ROUTE_PAGE_COPY.hikeNote}</p>}
                    {s.ferry && <p className="ml-8 rounded-lg px-2 py-1 text-[11px]" style={{ background: "color-mix(in srgb, var(--chart-domestic) 10%, transparent)", color: "var(--chart-domestic)" }}>{ROUTE_PAGE_COPY.ferryNote}</p>}
                  </li>
                );
              })}
              {returnLeg && (
                <li className="flex items-center gap-2 text-sm">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-white">
                    <PlaneLanding size={13} aria-hidden="true" />
                  </span>
                  <span className="flex-1 font-semibold">{ROUTE_PAGE_COPY.returnRow}</span>
                  <span className="text-xs text-muted tabular-nums">
                    {returnLeg.hike ? "🥾 " : returnLeg.ferry ? "⛴ " : returnLeg.move === "walk" ? "🚶 " : returnLeg.move === "bike" ? "🚲 " : ""}약 {returnLeg.minutes}분
                  </span>
                </li>
              )}
            </ol>
            <div className="rounded-xl bg-primary/10 p-3 text-center">
              <p className="text-xs text-muted">{ROUTE_PAGE_COPY.totalBy[move]}</p>
              <p className="text-lg font-extrabold text-primary tabular-nums">
                약 {Math.floor(minutes / 60) ? `${Math.floor(minutes / 60)}시간 ` : ""}
                {minutes % 60}분 · {km}km
              </p>
              {/* 차·걷기·자전거·하이킹·배 시간을 따로 */}
              <p className="mt-1 flex flex-wrap justify-center gap-x-2 text-[11px] font-semibold text-muted tabular-nums">
                {Object.entries(splitMinutes(returnLeg ? [...legs, returnLeg] : legs))
                  .filter(([, m]) => m > 0)
                  .map(([k, m]) => (
                    <span key={k}>
                      {ROUTE_PAGE_COPY.moveLabel[k as keyof typeof ROUTE_PAGE_COPY.moveLabel]} {Math.floor(m / 60) ? `${Math.floor(m / 60)}시간 ` : ""}
                      {m % 60}분
                    </span>
                  ))}
              </p>
            </div>
            <button type="button" onClick={clear} className="inline-flex w-full items-center justify-center gap-1.5 rounded-pill border border-line py-2 text-sm font-semibold hover:bg-sand">
              <RotateCcw size={14} aria-hidden="true" />
              {ROUTE_PAGE_COPY.reset}
            </button>
          </>
        )}
        <p className="text-[11px] leading-relaxed text-muted">{move === "car" ? ROUTE_PAGE_COPY.note : ROUTE_PAGE_COPY.moveNote}</p>
        <p className="text-[11px] leading-relaxed text-alert">{ROUTE_PAGE_COPY.statusNote}</p>
        <p className="sr-only">{picked.length}</p>
      </aside>
    </div>
    </div>
  );
}

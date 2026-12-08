"use client";

// 동선 짜기: 제주 지도를 권역별 색으로 나누고, 가고 싶은 명소를 누르면(마우스·손가락) 누른 순서대로 길을 그어 줍니다.
// "가장 짧은 순서로 바꾸기" 를 켜면 같은 곳들을 가장 짧게 도는 순서로 바꿔 줍니다.
// 지도는 라이브러리 없이 SVG 로 그립니다. 권역 색은 권역 중심에서 둥글게 번지게 칠하고,
// 일주도로·5·16도로·평화로 같은 큰길을 흔한 도로 지도처럼(테두리 있는 흰·연주황 선) 대강 그립니다.
import Link from "next/link";
import { useRef, useState } from "react";
import { Clock, Plane, PlaneLanding, QrCode, RotateCcw, Sparkles } from "lucide-react";
import { useRoutePlanner } from "@/hooks/useRoutePlanner";
import { ThemePicker } from "@/components/route/ThemePicker";
import { TrailStamps } from "@/components/route/TrailStamps";
import { useTrailStamps } from "@/hooks/useTrailStamps";
import { useHoldPress } from "@/hooks/useHoldPress";
import { legCaption, stampPath } from "@/lib/trailStamps";
import { focusIds, regionLook, roadsFor, shownSpots, trailsFor } from "@/lib/routeTheme";
import { aboutMinutes, crowdLabel, pickRouteLang, routeCopy, spotName, tr, type RouteLang } from "@/lib/routeI18n";
import { statusText } from "@/lib/placeI18n";
import { statusAt, type OpenState } from "@/lib/openStatus";
import { markOverlaps, RING, roadPath } from "@/lib/roadRoute";
import { legArrows, legColorIndex, project, splitMinutes, spreadApart, type LatLng, type Leg } from "@/lib/route";
import { AIRPORT, COASTLINE, FERRY, MAP_BOUNDS, MAP_H, MAP_W, REGION_GLOW, REGION_SHAPE, RING_ROAD_NAME, type RegionId, ROADS, ROUTE_REGIONS, SPOT_SCHEDULES, TRAILS } from "@/lib/routeData";

const xy = (p: LatLng) => project(p, MAP_BOUNDS, MAP_W, MAP_H);
const toPath = (pts: LatLng[], close = false) => pts.map((p, i) => `${i ? "L" : "M"}${xy(p).x},${xy(p).y}`).join(" ") + (close ? " Z" : "");
const coastPath = toPath(COASTLINE, true);
// 일주도로: 해안선을 섬 가운데 쪽으로 조금(4.5%) 당겨서 그립니다.
const ringPath = toPath(RING, true);
// 권역 모양 → 그림 경로. 절벽이 솟는 높이(지도 픽셀)
const shapePath = (id: RegionId) => toPath(REGION_SHAPE[id], true);
const CLIFF = 24;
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

// mapOnly: 첫 화면 "권역별 지도" 용. 같은 지도에서 권역을 누르면 솟아오르는 것만 남기고, 제목·언어·취향 단추·오른쪽 패널·명소 고르기는 뺍니다.
export function RouteMap({ mapOnly = false, onRegionPick }: { mapOnly?: boolean; onRegionPick?: (id: RegionId, raised: boolean) => void } = {}) {
  const { picked, toggle, clear, fromAirport, setFromAirport, optimize, setOptimize, returnHome, setReturnHome, when, setWhen, group, setGroup, topic, setTopic, region, pickRegion, move, setMoveChoice, route, legs, returnLeg, km, minutes, saved } = useRoutePlanner();
  // 권역을 누르면 솟아오르고(켜짐/꺼짐), 첫 화면에서는 켜질 때 그 권역 소개로 넘어가도록 알려 줍니다.
  const pick = (id: RegionId) => {
    pickRegion(id);
    onRegionPick?.(id, region !== id);
  };
  const statusOf = (id: string) => statusAt(SPOT_SCHEDULES[id], when);
  // 화면 언어: 주소의 ?lang= 이 먼저, 없으면 휴대폰 언어(한국어가 아니면 영어). 이 화면은 브라우저에서만 그려서 바로 읽을 수 있어요.
  const [lang, setLang] = useState<RouteLang>(() => pickRouteLang(window.location.search, navigator.languages));
  const C = routeCopy(lang);
  const setDay = (v: string) => {
    const [y, m, dd] = v.split("-").map(Number);
    if (y) setWhen(new Date(y, m - 1, dd, when.getHours(), when.getMinutes()));
  };
  const setHour = (h: number) => setWhen(new Date(when.getFullYear(), when.getMonth(), when.getDate(), h, 0));
  const start = fromAirport ? AIRPORT : null;
  // route[i] 로 들어오는 구간(출발점이 없으면 첫 명소는 구간이 없음)
  const legTo = (i: number): Leg | undefined => (start ? legs[i] : i > 0 ? legs[i - 1] : undefined);
  // 지도에 그을 선 조각: 차(주황)와 배(파랑). 섬으로 가는 구간은 항구에서 차 → 배로 나뉩니다.
  // 한라산 정상은 들머리(성판악)에서 차 → 걷기(초록 점선)로 나뉩니다.
  const segments: { a: LatLng; b: LatLng; ferry: boolean; hike?: boolean }[] = [];
  const legOfSeg: number[] = []; // segments[k] 가 몇 번째 구간(누른 곳에서 다음 곳까지)인지
  let legNo = 0;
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
    while (legOfSeg.length < segments.length) legOfSeg.push(legNo);
    legNo++;
  });
  // 공항으로 돌아오는 구간
  const lastStop = route[route.length - 1];
  if (returnLeg && lastStop) {
    if (returnLeg.hike && returnLeg.via) segments.push({ a: lastStop, b: returnLeg.via, ferry: false, hike: true }, { a: returnLeg.via, b: AIRPORT, ferry: false });
    else if (returnLeg.ferry && returnLeg.via) segments.push({ a: lastStop, b: returnLeg.via, ferry: true }, { a: returnLeg.via, b: AIRPORT, ferry: false });
    else segments.push({ a: lastStop, b: AIRPORT, ferry: false });
    while (legOfSeg.length < segments.length) legOfSeg.push(legNo);
    legNo++;
  }
  // 구간이 3개 이상이면 동선 순서마다 선 색을 바꿉니다(0번은 기본 주황).
  const legStroke = (k: number) => {
    const n = legColorIndex(legOfSeg[k], legNo);
    return n === 0 ? "var(--color-primary)" : `var(--route-${n + 1})`;
  };
  const usesFerry = segments.some((g) => g.ferry);
  // 차·자전거로 가는 땅 구간은 그려 둔 큰길을 따라(배·한라산 걷기는 곧장). 앞서 지난 길을 다시 지나는 부분은 따로 표시합니다.
  const alongPaths = segments.map((g) => (g.ferry || g.hike ? [g.a, g.b] : roadPath(g.a, g.b)));
  const alongSegments = markOverlaps(alongPaths, segments.map((g) => !g.ferry && !g.hike));
  const hasOverlap = alongSegments.some((runs) => runs.some((r) => r.overlap));
  const onTrail = trailsFor(topic).length > 0;
  // 주제에 따라 숨길 큰길은 빼고 그립니다(길과 이름 모두).
  const roads = roadsFor(topic, ROADS);
  // 도장 찍기: 지금 보는 길(올레 또는 자전거) 하나만
  const stampBook = useTrailStamps();
  const stampTrail = trailsFor(topic)[0];
  // 꾹 눌러 찍기(지도 번호·칩 둘 다). 방금 찍은 칸은 도장이 번쩍 나타나고 선이 칠해집니다.
  const [fresh, setFresh] = useState<string | null>(null);
  // 도장판이 다 차면 지도 위에 축하 글씨를 계속 띄워 둡니다(오른쪽 카드의 단추로 끄고 켤 수 있음).
  const [showCongrats, setShowCongrats] = useState(true);
  const mapRef = useRef<SVGSVGElement>(null);
  const hold = useHoldPress((id) => {
    if (!stampTrail) return;
    const was = stampBook.stamps[stampTrail].includes(id);
    stampBook.toggle(stampTrail, id);
    if (!was) {
      setFresh(id);
      setTimeout(() => setFresh((f) => (f === id ? null : f)), 1200);
      // 다 채운 순간에는 켜서 보여 줍니다(전에 껐더라도 새로 완주하면 다시 축하)
      if (stampBook.stamps[stampTrail].length + 1 === stampBook.cellsOf(stampTrail).length) {
        setShowCongrats(true);
        // 마지막 칸은 아래 도장판에서 누르므로, 지도가 화면 밖이면 지도로 올라가 축하 표시를 보여 줍니다.
        mapRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  });
  const orderOf = (id: string) => route.findIndex((s) => s.id === id);
  // 주제를 눌렀을 때만 그 장소들을 띄웁니다(평소엔 비어 있음 → 기존 지도 그대로).
  const focus = focusIds(topic);
  // 아이콘이 겹치지 않게 그릴 자리만 살짝 벌립니다(공항이 0번, 명소가 그 뒤). 거리 계산은 실제 위치 그대로.
  // 올레·자전거를 볼 때는 코스 번호도 함께 벌려, 작아진 명소가 번호 밑에 숨지 않게 합니다.
  const shown = shownSpots(focus, picked);
  const trailMarks = trailsFor(topic).flatMap((k) => {
    const t = TRAILS[k];
    return (t.loopLabel ? [...t.marks, t.loopLabel] : t.marks).map((m) => ({ k, color: t.color, m }));
  });
  const [airportAt, ...rest] = spreadApart([xy(AIRPORT), ...shown.map(xy), ...trailMarks.map((t) => xy(t.m))], onTrail ? 36 : 40, { w: MAP_W, h: MAP_H });
  const spotAt = rest.slice(0, shown.length);
  const markAt = rest.slice(shown.length);
  // 글자 자리(x, y 는 글자 왼쪽 아래, w 는 너비)에 아이콘이 걸리는지. 걸리면 길 이름은 숨기고 공항 이름은 아래로 내립니다.
  const icons = [...spotAt, ...markAt];
  const blocked = (x: number, y: number, w: number) => icons.some((q) => q.x > x - 18 && q.x < x + w + 18 && q.y > y - 30 && q.y < y + 26);
  // 공항 이름은 위 → 왼쪽 → 아래 중 아이콘에 안 걸리는 첫 자리에(다 막히면 위)
  const AIRPORT_LABEL = [
    { x: 0, y: -22, anchor: "middle", box: [-30, -22] },
    { x: -22, y: 5, anchor: "end", box: [-84, 5] },
    { x: 0, y: 34, anchor: "middle", box: [-30, 34] },
  ] as const;
  const airportLabel = AIRPORT_LABEL.find((o) => !blocked(airportAt.x + o.box[0], airportAt.y + o.box[1], 60)) ?? AIRPORT_LABEL[0];

  return (
    <div className="space-y-3">
    {/* 제목·소개와 언어 단추: 언어에 따라 바뀌어야 해서 page.tsx 가 아니라 여기서 그립니다. */}
    {!mapOnly && <div className="relative space-y-1 text-center">
      <h1 className="text-2xl font-extrabold">{C.title}</h1>
      <p className="text-sm text-muted">{C.intro}</p>
      <button type="button" onClick={() => setLang(lang === "ko" ? "en" : "ko")} lang={lang === "ko" ? "en" : "ko"} className="absolute right-0 top-0 rounded-pill border border-line bg-surface px-3 py-1 text-xs font-semibold hover:bg-sand">
        🌐 {C.langSwitch}
      </button>
    </div>}
    {!mapOnly && <ThemePicker lang={lang} group={group} setGroup={setGroup} topic={topic} setTopic={setTopic} />}
    <div className={mapOnly ? "grid gap-4" : "grid gap-4 lg:grid-cols-[1fr_300px]"}>
      <div className="relative self-start overflow-hidden rounded-card bg-[var(--section-regions)] ring-1 ring-line">
        <p className="pointer-events-none absolute left-3 top-2 z-10 text-lg font-black text-ink">{C.mapTitle}</p>
        <svg ref={mapRef} viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="block w-full touch-manipulation select-none" role="group" aria-label={C.mapLabel}>
          <defs>
            <clipPath id="island">
              <path d={coastPath} />
            </clipPath>
          </defs>

          {/* 섬 바탕 + 권역 색(그려 둔 경계선대로) — 섬 모양으로 잘라 냅니다 */}
          <g clipPath="url(#island)">
            <rect x={0} y={0} width={MAP_W} height={MAP_H} fill="var(--color-sand)" />
            {/* 취향으로 찾기(주제)를 고르면 권역 색을 빼고, 그 활동이 어디 있는지만 보여 줍니다 */}
            {!topic &&
              ROUTE_REGIONS.map((r) => (
                <path
                  key={r.id}
                  d={shapePath(r.id)}
                  fill={r.color}
                  onClick={() => pick(r.id)}
                  className="cursor-pointer"
                  style={{ opacity: regionLook(region, r.id) === "dim" ? 0.3 : 0.85, transition: "opacity 300ms ease" }}
                />
              ))}
          </g>
          <path d={coastPath} fill="none" stroke="var(--color-ink)" strokeOpacity={0.35} strokeWidth={2} />

          {/* 큰길: 짙은 테두리 위에 아스팔트 색, 가운데에 노란 점선을 겹쳐 도로처럼 */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* 일주도로: 회색 테두리 위에 흰색(큰길과 다르게) */}
            <path d={ringPath} stroke="var(--color-muted)" strokeOpacity={0.45} strokeWidth={7} />
            <path d={ringPath} stroke="white" strokeWidth={4} />
            {roads.map((r) => (
              <g key={r.name}>
                <path d={toPath(r.points)} stroke="var(--map-road-edge)" strokeWidth={9} />
                <path d={toPath(r.points)} stroke="var(--map-road)" strokeWidth={6.5} />
                <path d={toPath(r.points)} stroke="var(--map-road-line)" strokeWidth={1.5} strokeDasharray="9 6" />
              </g>
            ))}
          </g>
          {/* 고른 권역은 절벽처럼 솟아오릅니다: 같은 모양을 조금씩 위로 겹쳐 쌓아 옆면(벽)을 만들고, 맨 위에 밝은 윗면.
              섬 밖(바다 쪽)으로도 솟아 보이게 섬 자르기 바깥에 그립니다. 길보다 위에 그려 솟은 땅이 길을 덮습니다. 누르기는 아래 권역 색이 받습니다. */}
          {!topic &&
            ROUTE_REGIONS.map((r) => {
              const up = regionLook(region, r.id) === "raised";
              const steps = Array.from({ length: CLIFF / 2 + 1 }, (_, i) => i * 2);
              return (
                <g key={r.id} pointerEvents="none" style={{ opacity: up ? 1 : 0, transition: "opacity 300ms ease" }}>
                  {steps.map((h) => (
                    <g key={h} style={{ transform: `translateY(${up ? -h : 0}px)`, transition: "transform 300ms ease" }}>
                      <path
                        d={shapePath(r.id)}
                        clipPath="url(#island)"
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
          {/* 큰길 이름: 길의 노란 가운데 선과 같은 색, 짙은 테두리로 또렷하게 */}
          {roads.map((r) => {
            // 길 오른쪽에 쓰고, 아이콘에 걸리면 왼쪽에 씁니다. 정해 둔 자리가 양쪽 다 걸리면(5·16도로는 한라산 아이콘이 가까움)
            // 길을 따라 다른 점으로 옮겨 가며 빈 자리를 찾고, 어디에도 없으면 숨깁니다.
            const w = tr(r.name, lang).length * (lang === "en" ? 8 : 13);
            const order = [r.labelAt, ...r.points.map((_, i) => i).filter((i) => i !== r.labelAt)];
            let spot: { p: { x: number; y: number }; right: boolean } | null = null;
            // 자리를 직접 정한 길은 그대로 씁니다(아이콘 이름 바로 밑 등).
            if (r.label) {
              const q = xy(r.label);
              const a = r.label.anchor ?? "start";
              return (
                <text key={r.name} x={q.x + (r.label.dx ?? 0)} y={q.y + (r.label.dy ?? 0)} textAnchor={a} fontSize={13} fontWeight={800} fill="var(--map-road-line)" paintOrder="stroke" stroke="var(--map-road-edge)" strokeWidth={4} strokeLinejoin="round">
                  {tr(r.name, lang)}
                </text>
              );
            }
            for (const i of order) {
              const q = xy(r.points[i]);
              if (!blocked(q.x + 10, q.y, w)) { spot = { p: q, right: true }; break; }
              if (!blocked(q.x - 10 - w, q.y, w)) { spot = { p: q, right: false }; break; }
            }
            if (!spot) return null;
            const { p, right } = spot;
            return (
              <text key={r.name} x={right ? p.x + 10 : p.x - 10} y={p.y} textAnchor={right ? "start" : "end"} fontSize={13} fontWeight={800} fill="var(--map-road-line)" paintOrder="stroke" stroke="var(--map-road-edge)" strokeWidth={4} strokeLinejoin="round">
                {tr(r.name, lang)}
              </text>
            );
          })}
          {!blocked(xy(COASTLINE[8]).x + 6, xy(COASTLINE[8]).y + 26, RING_ROAD_NAME.length * 12) && (
          <text x={xy(COASTLINE[8]).x + 6} y={xy(COASTLINE[8]).y + 26} fontSize={12} fontWeight={800} fill="var(--color-ink)" paintOrder="stroke" stroke="white" strokeWidth={4} strokeLinejoin="round">
              {tr(RING_ROAD_NAME, lang)}
            </text>
          )}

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
                onClick={() => pick(r.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && pick(r.id)}
                className="cursor-pointer outline-none"
                // 이름은 제자리에 둡니다(솟은 땅과 같이 올리면 바로 위 명소 아이콘에 걸려서)
                style={{
                  transition: "opacity 300ms ease",
                  opacity: look === "raised" ? 0.95 : look === "dim" ? 0.15 : 0.4,
                }}
              >
                {tr(r.name, lang)}
              </text>
            );
          })}

          {/* 동선: 고른 순서대로 잇고, 점선이 흐르며 움직이게 합니다. 차는 주황, 배는 파랑. */}
          {/* 올레길 · 자전거길: 주제를 골랐을 때만. 번호는 코스 시작점 / 인증센터 */}
          {trailsFor(topic).map((k) => {
            const t = TRAILS[k];
            return (
              <g key={k} aria-label={tr(t.name, lang)}>
                <path d={toPath(t.marks, true)} fill="none" stroke={t.color} strokeWidth={3.5} strokeDasharray="7 5" strokeLinejoin="round" />
                {t.loop && <path d={toPath(t.loop, true)} fill="none" stroke={t.color} strokeWidth={3} strokeDasharray="5 4" />}
                {/* 찍은 칸은 그 구간 선을 길 색으로 굵게 칠합니다(방금 찍은 칸은 선이 그려지듯) */}
                {stampBook.stamps[k].map((id) => (
                  <path
                    key={id}
                    d={toPath(stampPath(k, id), id === t.loopLabel?.label)}
                    // 누르는 동안 이미 차오른 선이 그대로 남도록, 찍힌 뒤 다시 그리는 효과는 쓰지 않습니다
                    fill="none"
                    stroke={t.color}
                    strokeWidth={7}
                    strokeOpacity={0.85}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
                {/* 누르는 동안: 찍기 전인 칸의 구간 선이 출발 쪽부터 길 색으로 차오릅니다 */}
                {hold.holding && !stampBook.stamps[k].includes(hold.holding.id) && stampPath(k, hold.holding.id).length > 0 && (
                  <path
                    d={toPath(stampPath(k, hold.holding.id), hold.holding.id === t.loopLabel?.label)}
                    pathLength={1}
                    fill="none"
                    stroke={t.color}
                    strokeWidth={7}
                    strokeOpacity={0.85}
                    strokeLinecap="butt"
                    strokeLinejoin="round"
                    // 둥근 끝이 앞서 보이지 않게 butt, 원과 속도를 맞추려고 처음엔 살짝 느리게(끝은 같이 1)
                    strokeDasharray={`${hold.holding.ratio ** 1.3} 1`}
                  />
                )}
                {/* 정석 이동 방향: 구간 한가운데 화살표(올레는 1코스부터 시계 방향, 자전거는 용두암부터 시계 반대 방향) */}
                {legArrows(t.marks.map(xy), true).map((a, i) => (
                  <path key={i} d="M-7,-8 L9,0 L-7,8 L-3,0 Z" transform={`translate(${a.x},${a.y}) rotate(${a.deg})`} fill={t.color} stroke="white" strokeWidth={1.5} strokeLinejoin="round" aria-hidden="true" />
                ))}
              </g>
            );
          })}

          {alongSegments.flatMap((runs, i) => {
            const g = segments[i];
            // 한 줄 점선(차 · 자전거 · 걷기)으로 이어 가고, 같은 길을 다시 지나는 부분만 실선으로 덧그립니다. 배와 산 걷기는 자기 점선.
            return runs.map((run, j) => (
              <g key={`${i}-${j}`} fill="none" strokeLinejoin="round" strokeLinecap="round">
                <path
                  d={toPath(run.pts)}
                  stroke={g.hike ? "var(--color-secondary)" : g.ferry ? "var(--chart-domestic)" : legStroke(i)}
                  strokeWidth={4}
                  strokeDasharray={g.hike ? "2 6" : g.ferry ? "4 7" : run.overlap ? undefined : "10 8"}
                />
              </g>
            ));
          })}
          {/* 성산항(배 타는 곳): 배 구간이 있을 때만 */}
          {usesFerry && (
            <g transform={`translate(${xy(FERRY.port).x},${xy(FERRY.port).y})`}>
              <circle r={11} fill="var(--chart-domestic)" />
              <text y={5} textAnchor="middle" fontSize={13}>⛴</text>
              <text x={-10} y={-14} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--chart-domestic)" paintOrder="stroke" stroke="white" strokeWidth={4}>
                {tr(FERRY.port.name, lang)}
              </text>
            </g>
          )}

          {/* 공항 */}
          {/* 공항: 누르면 "마지막에 공항으로 돌아오기" 를 켜고 끕니다 */}
          {(
            <g
              transform={`translate(${airportAt.x},${airportAt.y})`}
              role="button"
              tabIndex={0}
              aria-pressed={returnHome}
              aria-label={C.returnHome}
              onClick={mapOnly ? undefined : () => setReturnHome(!returnHome)}
              onKeyDown={mapOnly ? undefined : (e) => (e.key === "Enter" || e.key === " ") && setReturnHome(!returnHome)}
              className={mapOnly ? "pointer-events-none" : "cursor-pointer outline-none"}
            >
              <circle r={returnHome ? 20 : 16} fill="var(--color-ink)" stroke={returnHome ? "var(--color-primary)" : "white"} strokeWidth={3} />
              <text y={6} textAnchor="middle" fontSize={16} fill="white">✈</text>
              <text x={airportLabel.x} y={airportLabel.y} textAnchor={airportLabel.anchor} fontSize={13} fontWeight={700} fill="var(--color-ink)" paintOrder="stroke" stroke="white" strokeWidth={4}>{tr(AIRPORT.name, lang)}</text>
            </g>
          )}

          {/* 명소: 누르면 고르고, 다시 누르면 뺍니다 */}
          {shown.map((s, i) => {
            const p = spotAt[i];
            const n = orderOf(s.id);
            const on = n >= 0;
            // 주제를 골랐으면 그 장소를 주황 테두리로 띄웁니다.
            const inTopic = focus.includes(s.id);
            // 다른 권역을 띄웠으면 이 명소는 흐리게(고른 곳은 그대로)
            const dim = !topic && !on && regionLook(region, s.region) === "dim";
            // 올레길·자전거길을 볼 때는 코스 번호(도장 자리)가 주인공: 명소는 작고 옅게(고른 곳은 그대로)
            const small = onTrail && !on;
            return (
              <g
                key={s.id}
                transform={`translate(${p.x},${p.y})${small ? " scale(0.6)" : ""}`}
                opacity={dim ? 0.3 : small ? 0.4 : 1}
                style={{ transition: "opacity 300ms ease" }}
                {...(mapOnly ? { pointerEvents: "none" as const } : {
                  role: "button",
                  tabIndex: 0,
                  "aria-pressed": on,
                  "aria-label": `${spotName(s.id, s.name, lang)}${on ? ` (${C.nth(n + 1)})` : ""}`,
                  onClick: () => toggle(s.id),
                  onKeyDown: (e: React.KeyboardEvent) => (e.key === "Enter" || e.key === " ") && toggle(s.id),
                })}
                className={mapOnly ? undefined : "cursor-pointer outline-none [&:focus-visible>circle]:stroke-ink"}
              >
                {inTopic && <circle r={27} fill="color-mix(in srgb, var(--color-primary) 22%, white)" stroke="var(--color-primary)" strokeOpacity={0.6} strokeWidth={1.5} />}
                <circle r={on ? 19 : 16} fill={on ? "var(--color-primary)" : "white"} stroke={on ? "white" : s.ferry ? "var(--chart-domestic)" : "var(--color-line)"} strokeWidth={3} />
                {/* 입장 상태 점(올레길·자전거는 길을 따라 자유롭게 다니니 뺍니다) */}
                {!onTrail && !mapOnly && <circle cx={-13} cy={-13} r={6} fill={STATE_COLOR[statusOf(s.id).state]} stroke="white" strokeWidth={2} />}
                {s.ferry && (
                  <text x={16} y={-12} fontSize={14} aria-hidden="true">
                    ⛴
                  </text>
                )}
                {!on && s.icon ? (
                  // 이모티콘에 없는 그림(예: 흰 하늘의 오름)은 작은 그림 파일로 대신합니다.
                  <image href={`/${s.icon}`} x={-11} y={-11} width={22} height={22} aria-hidden="true" />
                ) : (
                  <text y={6} textAnchor="middle" fontSize={on ? 16 : 15} fontWeight={800} fill={on ? "white" : "var(--color-ink)"}>
                    {on ? n + 1 : s.emoji}
                  </text>
                )}
                {!small && <text
                  x={s.label === "left" ? -24 : 0}
                  y={s.label === "top" ? -26 : s.label === "left" ? 5 : 34}
                  textAnchor={s.label === "left" ? "end" : "middle"} fontSize={13} fontWeight={on ? 800 : 600} fill="var(--color-ink)" paintOrder="stroke" stroke="white" strokeWidth={4}>
                  {spotName(s.id, s.name, lang)}
                </text>}
              </g>
            );
          })}

          {/* 올레길 · 자전거길 번호(코스 시작점 / 인증센터 = 도장 자리): 명소보다 위에, 크게 */}
          <g>
            {trailMarks.map(({ k, color, m }, i) => {
              const p = markAt[i];
              // 찍은 칸(이 번호에서 시작하는 코스·구간)은 도장처럼 길 색으로 채우고 빨간 인주 테를 두릅니다.
              const stamped = stampBook.stamps[k].includes(m.label);
              const r = m.label.length > 2 ? 17 : 14;
              const ratio = hold.holding?.id === m.label ? hold.holding.ratio : 0;
              return (
                <g key={`${k}-${m.label}`} transform={`translate(${p.x},${p.y})`} {...hold.bind(m.label)} style={{ cursor: "pointer", touchAction: "none" }} role="button" aria-label={`${m.label} ${tr(m.name, lang)} ${C.stamps.stampWord}`} aria-pressed={stamped}>
                  {/* 누르는 동안 둘레가 시계 방향으로 차오릅니다 */}
                  {ratio > 0 && <circle r={r + 6} fill="none" stroke={color} strokeWidth={4} pathLength={1} strokeDasharray={`${ratio} 1`} transform="rotate(-90)" />}
                  {stamped && (
                    <g className={m.label === fresh ? "stamp-pop" : undefined}>
                      <circle r={r + 5} fill="none" stroke="var(--stamp-ink)" strokeWidth={2.5} strokeDasharray="5 2" opacity={0.9} />
                    </g>
                  )}
                  <circle r={r} fill={stamped ? color : "white"} stroke={color} strokeWidth={3} />
                  <text y={5} textAnchor="middle" fontSize={14} fontWeight={800} fill={stamped ? "white" : color}>
                    {m.label}
                  </text>
                  {/* 이 번호에서 시작하는 코스·구간: 출발→도착 줄임말과 길이(공식 거리) */}
                  {(() => {
                    const cell = stampBook.cellsOf(k).find((c) => c.id === m.label);
                    if (!cell) return null;
                    return (
                      <text textAnchor="middle" fontSize={8.5} fontWeight={700} fill="var(--color-ink)" stroke="white" strokeWidth={2.5} paintOrder="stroke" style={{ pointerEvents: "none" }} aria-hidden="true">
                        <tspan x={0} y={r + 12}>{legCaption(tr(cell.from, lang), tr(cell.to, lang), lang)}</tspan>
                        <tspan x={0} y={r + 22} fill={color}>{cell.km}km</tspan>
                      </text>
                    );
                  })()}
                </g>
              );
            })}
          </g>
          {/* 도장판을 다 채웠을 때: 축하 글씨를 지도에 고정(끄고 켜기는 오른쪽 카드) */}
          {showCongrats && stampTrail && stampBook.progressOf(stampTrail).count === stampBook.progressOf(stampTrail).total && (
            <g transform={`translate(${MAP_W / 2},${MAP_H / 2})`} role="status" aria-label={C.stamps.congrats} style={{ pointerEvents: "none" }}>
              <g className="stamp-pop">
                <rect x={-190} y={-44} width={380} height={88} rx={22} fill="white" stroke={TRAILS[stampTrail].color} strokeWidth={5} />
                <text y={4} textAnchor="middle" fontSize={34} fontWeight={800} fill={TRAILS[stampTrail].color}>🎉 {C.stamps.congrats} 🎉</text>
                <text y={30} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-ink)">{C.stamps.complete}</text>
              </g>
            </g>
          )}
        </svg>
      </div>

      {/* 오른쪽(좁은 화면은 아래): 고른 순서와 거리 */}
      {!mapOnly && <aside className="space-y-3 rounded-card bg-surface p-4 ring-1 ring-line">
        {stampTrail && (
          <TrailStamps
            lang={lang}
            k={stampTrail}
            cells={stampBook.cellsOf(stampTrail)}
            done={stampBook.stamps[stampTrail]}
            progress={stampBook.progressOf(stampTrail)}
            onToggle={(id) => stampBook.toggle(stampTrail, id)}
            hold={hold}
            fresh={fresh}
            mapCongrats={showCongrats}
            onToggleMapCongrats={() => setShowCongrats((v) => !v)}
            onClear={() => stampBook.clear(stampTrail)}
          />
        )}
        {/* 언제 가나요: 입장 시간을 보는 칸. 올레길·자전거 섬 일주는 문 닫는 곳 없이 자유롭게 다녀서 숨깁니다 */}
        {!onTrail && <div className="space-y-2 rounded-xl bg-sand p-3">
          <p className="flex items-center gap-1.5 text-xs font-bold">
            <Clock size={14} className="text-primary" aria-hidden="true" />
            {C.whenTitle}
          </p>
          <div className="flex gap-1.5">
            <input type="date" value={toDateInput(when)} onChange={(e) => setDay(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-2 py-1 text-xs" />
            <select value={when.getHours()} onChange={(e) => setHour(Number(e.target.value))} className="rounded-lg border border-line bg-surface px-2 py-1 text-xs">
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>
                  {C.hour(pad(h))}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => setWhen(new Date())} className="rounded-lg border border-line bg-surface px-2 py-1 text-xs font-semibold hover:bg-white">
              {C.whenNow}
            </button>
          </div>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
            {([["open", "open"], ["closing", "closing"], ["after", "closed"], ["dayoff", "dayoff"]] as const).map(([st, key]) => (
              <li key={st} className="flex items-center gap-1">
                <span className="size-2.5 rounded-full" style={{ background: STATE_COLOR[st] }} />
                {C.legend[key]}
              </li>
            ))}
          </ul>
        </div>}
        {/* 이동 수단: 고르면 구간 시간이 그에 맞게 다시 계산됩니다(공항에서 첫 장소까지와 돌아오는 길은 늘 차). */}
        <div role="group" aria-label={C.moveTitle} className="space-y-1">
          <p className="text-xs font-semibold text-muted">{C.moveTitle}</p>
          <div className="grid grid-cols-2 gap-1">
            {(["car", "bus", "walk", "bike"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={move === k} onClick={() => setMoveChoice(k)}
                className={`rounded-pill border px-2 py-1.5 text-sm font-semibold ${move === k ? "border-primary bg-primary text-white" : "border-line bg-surface hover:bg-sand"}`}>
                {C.moveNames[k]}
              </button>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={fromAirport} onChange={(e) => setFromAirport(e.target.checked)} className="size-4 accent-primary" />
          <Plane size={15} className="text-primary" aria-hidden="true" />
          {C.fromAirport}
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={returnHome} onChange={(e) => setReturnHome(e.target.checked)} className="size-4 accent-primary" />
          <PlaneLanding size={15} className="text-primary" aria-hidden="true" />
          {C.returnHome}
        </label>
        {legNo >= 2 && <p className="text-xs text-muted">{C.legColorNote}</p>}
        {hasOverlap && (
          <p role="status" className="text-xs font-semibold text-primary">
            {C.overlapNote}
          </p>
        )}
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={optimize} onChange={(e) => setOptimize(e.target.checked)} className="size-4 accent-primary" />
          <Sparkles size={15} className="text-primary" aria-hidden="true" />
          {C.optimize}
        </label>
        {/* 누른 순서보다 짧은 순서가 있으면 얼마나 줄어드는지 알려 줍니다 */}
        {!optimize && saved > 0 && route.length > 1 && (
          <p className="rounded-xl bg-secondary/10 px-3 py-2 text-xs font-semibold text-secondary">{C.canSave(saved)}</p>
        )}

        {route.length === 0 ? (
          <p className="rounded-xl bg-sand p-4 text-center text-sm text-muted">{C.empty}</p>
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
                        {s.emoji} {spotName(s.id, s.name, lang)}
                      </span>
                      {/* 현장 QR 을 찍으면 열리는 안내 화면(손님 언어로 입장 가능 여부) */}
                      <Link href={`/place/${s.id}`} target="_blank" className="rounded-md p-1 text-muted hover:bg-sand hover:text-primary" aria-label={`${spotName(s.id, s.name, lang)} ${tr("QR 안내 보기", lang)}`} title={tr("QR 안내 보기", lang)}>
                        <QrCode size={15} aria-hidden="true" />
                      </Link>
                      {leg && (
                        <span className="text-xs text-muted tabular-nums">
                          {leg.hike ? "🥾 " : leg.ferry ? "⛴ " : leg.move === "walk" ? "🚶 " : leg.move === "bike" ? "🚲 " : leg.move === "bus" ? "🚌 " : ""}{aboutMinutes(leg.minutes, lang)}
                        </span>
                      )}
                    </div>
                    {/* 입장 상태와 붐빔 정도(올레길·자전거에서는 뺌) */}
                    {!onTrail && (() => {
                      const st = statusOf(s.id);
                      const note = SPOT_SCHEDULES[s.id].note;
                      return (
                        <p className="ml-8 flex flex-wrap items-center gap-1 text-[11px]">
                          <span className="rounded-pill px-1.5 py-0.5 font-bold text-white" style={{ background: STATE_COLOR[st.state] }}>
                            {lang === "ko" ? st.message : statusText(st, SPOT_SCHEDULES[s.id], lang)}
                          </span>
                          <span className="text-muted">{lang === "ko" ? "(예시)" : "(sample)"}</span>
                          {st.crowd !== null && <span className="text-muted">· {crowdLabel(st.crowd, lang)}</span>}
                          {note && <span className="w-full text-muted">※ {tr(note, lang)}</span>}
                        </p>
                      );
                    })()}
                    {/* 배로만 가는 섬: 차로 못 간다는 것과 배 시간을 알려 줍니다 */}
                    {/* 걸어서만 가는 정상: 들머리와 걷는 시간을 알려 줍니다 */}
                    {s.hike && <p className="ml-8 rounded-lg bg-secondary/10 px-2 py-1 text-[11px] text-secondary">{C.hikeNote}</p>}
                    {s.ferry && <p className="ml-8 rounded-lg px-2 py-1 text-[11px]" style={{ background: "color-mix(in srgb, var(--chart-domestic) 10%, transparent)", color: "var(--chart-domestic)" }}>{C.ferryNote}</p>}
                  </li>
                );
              })}
              {returnLeg && (
                <li className="flex items-center gap-2 text-sm">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-white">
                    <PlaneLanding size={13} aria-hidden="true" />
                  </span>
                  <span className="flex-1 font-semibold">{C.returnRow}</span>
                  <span className="text-xs text-muted tabular-nums">
                    {returnLeg.hike ? "🥾 " : returnLeg.ferry ? "⛴ " : returnLeg.move === "walk" ? "🚶 " : returnLeg.move === "bike" ? "🚲 " : returnLeg.move === "bus" ? "🚌 " : ""}{aboutMinutes(returnLeg.minutes, lang)}
                  </span>
                </li>
              )}
            </ol>
            <div className="rounded-xl bg-primary/10 p-3 text-center">
              <p className="text-xs text-muted">{C.totalBy[move]}</p>
              <p className="text-lg font-extrabold text-primary tabular-nums">
                {aboutMinutes(minutes, lang)} · {km}km
              </p>
              {/* 차·걷기·자전거·하이킹·배 시간을 따로 */}
              <p className="mt-1 flex flex-wrap justify-center gap-x-2 text-[11px] font-semibold text-muted tabular-nums">
                {Object.entries(splitMinutes(returnLeg ? [...legs, returnLeg] : legs))
                  .filter(([, m]) => m > 0)
                  .map(([k, m]) => (
                    <span key={k}>
                      {C.moveLabel[k as keyof typeof C.moveLabel]} {aboutMinutes(m, lang).replace(/^(약 |about )/, "")}
                    </span>
                  ))}
              </p>
            </div>
            <button type="button" onClick={clear} className="inline-flex w-full items-center justify-center gap-1.5 rounded-pill border border-line py-2 text-sm font-semibold hover:bg-sand">
              <RotateCcw size={14} aria-hidden="true" />
              {C.reset}
            </button>
          </>
        )}
        <p className="text-[11px] leading-relaxed text-muted">{move === "car" ? C.note : C.moveNote}</p>
        {/* 입장 시간 안내 문구: 입장 시간 칸을 숨기는 올레길·자전거에서는 같이 숨깁니다 */}
        {!onTrail && <p className="text-[11px] leading-relaxed text-alert">{C.statusNote}</p>}
        <p className="sr-only">{picked.length}</p>
      </aside>}
    </div>
    </div>
  );
}

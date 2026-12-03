"use client";

// 동선 짜기 화면의 상태: 고른 명소(누른 순서 그대로), 공항에서 출발할지, 가장 짧은 순서로 바꿀지.
// 기본은 손님이 누른 순서대로 길을 긋고, "가장 짧은 순서로 바꾸기" 를 켰을 때만 순서를 다시 계산합니다.
// 우도처럼 배로만 가는 섬은 구간마다 항구(성산항)를 거쳐 차 + 배 시간으로 계산합니다.
import { useMemo, useState } from "react";
import { bestOrder, legBetween, type LatLng, type Leg } from "@/lib/route";
import { AIRPORT, FERRY, ROUTE_SPOTS, type RouteSpot } from "@/lib/routeData";

type Stop = LatLng & { ferry?: boolean };

function legsOf(start: Stop | null, stops: Stop[]): Leg[] {
  const legs: Leg[] = [];
  let prev = start;
  for (const s of stops) {
    if (prev) legs.push(legBetween(prev, s, FERRY, Boolean(prev.ferry), Boolean(s.ferry)));
    prev = s;
  }
  return legs;
}
const sum = (legs: Leg[], key: "minutes" | "km") => legs.reduce((n, l) => n + l[key], 0);

export function useRoutePlanner() {
  const [picked, setPicked] = useState<string[]>([]);
  const [fromAirport, setFromAirport] = useState(true);
  const [optimize, setOptimize] = useState(false);

  const result = useMemo(() => {
    const spots = picked.map((id) => ROUTE_SPOTS.find((s) => s.id === id)).filter((s): s is RouteSpot => Boolean(s));
    const start = fromAirport ? AIRPORT : null;
    const bestRoute = bestOrder(start, spots).map((i) => spots[i]);
    const route = optimize ? bestRoute : spots;
    const legs = legsOf(start, route);
    // 누른 순서 대비 가장 짧은 순서로 줄어드는 시간(분)
    const saved = sum(legsOf(start, spots), "minutes") - sum(legsOf(start, bestRoute), "minutes");
    return { route, legs, km: Math.round(sum(legs, "km") * 10) / 10, minutes: sum(legs, "minutes"), saved };
  }, [picked, fromAirport, optimize]);

  return {
    picked,
    toggle: (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])),
    clear: () => setPicked([]),
    fromAirport,
    setFromAirport,
    optimize,
    setOptimize,
    ...result,
  };
}

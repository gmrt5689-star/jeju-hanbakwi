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
  // 마지막에 공항으로 돌아올지: 돌아가는 비행기 시간을 맞추려면 돌아오는 길까지 계산해야 합니다.
  const [returnHome, setReturnHome] = useState(false);
  // 상태를 볼 시각: 기본은 지금. 발표·계획용으로 날짜와 시간을 바꿔 볼 수 있습니다.
  const [when, setWhen] = useState<Date>(() => new Date());

  const result = useMemo(() => {
    const spots = picked.map((id) => ROUTE_SPOTS.find((s) => s.id === id)).filter((s): s is RouteSpot => Boolean(s));
    const start = fromAirport ? AIRPORT : null;
    const end = returnHome ? AIRPORT : null;
    const bestRoute = bestOrder(start, spots, end).map((i) => spots[i]);
    const route = optimize ? bestRoute : spots;
    // 공항으로 돌아오는 마지막 구간(우도에서 바로 돌아오면 배 구간 포함)
    const backOf = (r: Stop[]) => {
      const last = r[r.length - 1];
      return end && last ? legBetween(last, end, FERRY, Boolean(last.ferry), false) : null;
    };
    const legs = legsOf(start, route);
    const returnLeg = backOf(route);
    const all = returnLeg ? [...legs, returnLeg] : legs;
    const total = (r: Stop[]) => {
      const back = backOf(r);
      return sum(legsOf(start, r), "minutes") + (back ? back.minutes : 0);
    };
    // 누른 순서 대비 가장 짧은 순서로 줄어드는 시간(분)
    const saved = total(spots) - total(bestRoute);
    return { route, legs, returnLeg, km: Math.round(sum(all, "km") * 10) / 10, minutes: sum(all, "minutes"), saved };
  }, [picked, fromAirport, optimize, returnHome]);

  return {
    picked,
    toggle: (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])),
    clear: () => setPicked([]),
    fromAirport,
    setFromAirport,
    optimize,
    setOptimize,
    returnHome,
    setReturnHome,
    when,
    setWhen,
    ...result,
  };
}

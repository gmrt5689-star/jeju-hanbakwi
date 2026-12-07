"use client";

// 동선 짜기 화면의 상태: 고른 명소(누른 순서 그대로), 공항에서 출발할지, 가장 짧은 순서로 바꿀지.
// 기본은 손님이 누른 순서대로 길을 긋고, "가장 짧은 순서로 바꾸기" 를 켰을 때만 순서를 다시 계산합니다.
// 우도처럼 배로만 가는 섬은 구간마다 항구(성산항)를 거쳐 차 + 배 시간으로 계산합니다.
import { useMemo, useState } from "react";
import { roadKm } from "@/lib/roadRoute";
import { bestOrder, stopLeg, type Leg, type Move, type Stop } from "@/lib/route";
import { moveOf } from "@/lib/routeTheme";
import { AIRPORT, FERRY, ROUTE_SPOTS, TRAIL, type RegionId, type RouteSpot } from "@/lib/routeData";

// 공항에서 첫 장소까지는 차로, 장소와 장소 사이는 주제에 맞는 수단(걷기·자전거·차)으로 계산합니다.
// 공항 쪽 구간은 기본 차, 이동 수단을 직접 골랐으면 그 수단으로 (골랐는데 시간이 안 바뀌면 이상하니까)
function legsOf(start: Stop | null, stops: Stop[], move: Move, airportMove: Move): Leg[] {
  const legs: Leg[] = [];
  let prev = start;
  for (const s of stops) {
    if (prev) legs.push(stopLeg(prev, s, FERRY, TRAIL, prev === start ? airportMove : move));
    prev = s;
  }
  return legs;
}
const sum = (legs: Leg[], key: "minutes" | "km") => legs.reduce((n, l) => n + l[key], 0);

export function useRoutePlanner() {
  const [picked, setPicked] = useState<string[]>([]);
  const [fromAirport, setFromAirport] = useState(false); // 기본: 표시한 첫 곳부터 길을 그음(공항 출발은 켜서 쓰기)
  const [optimize, setOptimize] = useState(false);
  // 마지막에 공항으로 돌아올지: 돌아가는 비행기 시간을 맞추려면 돌아오는 길까지 계산해야 합니다.
  const [returnHome, setReturnHome] = useState(false);
  // 상태를 볼 시각: 기본은 지금. 발표·계획용으로 날짜와 시간을 바꿔 볼 수 있습니다.
  const [when, setWhen] = useState<Date>(() => new Date());
  // 취향으로 찾기: 고른 묶음(걷고 달리기 …)과 주제(한라산 등반 …). 주제의 장소를 지도에 보여 줍니다.
  const [group, setGroup] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  // 지도에서 누른 권역: 그 권역이 솟아오르고 나머지는 흐려집니다. 취향 주제와는 하나만(둘 다 지도를 좁히니까).
  const [region, setRegion] = useState<RegionId | null>(null);
  // 올레길은 걷기, 자전거 섬 일주는 자전거 시간으로(공항에서 첫 장소까지와 돌아오는 길은 차)
  // 이동 수단을 직접 고르면 그것으로, 안 골랐으면 주제에 맞게(주제를 바꾸면 다시 주제 기준으로)
  const [moveChoice, setMoveChoice] = useState<Move | null>(null);
  const move = moveChoice ?? moveOf(topic);

  const result = useMemo(() => {
    const spots = picked.map((id) => ROUTE_SPOTS.find((s) => s.id === id)).filter((s): s is RouteSpot => Boolean(s));
    const start = fromAirport ? AIRPORT : null;
    const airportMove: Move = moveChoice ?? "car";
    const end = returnHome ? AIRPORT : null;
    const bestRoute = bestOrder(start, spots, end, roadKm).map((i) => spots[i]);
    const route = optimize ? bestRoute : spots;
    // 공항으로 돌아오는 마지막 구간(우도에서 바로 돌아오면 배 구간 포함)
    const backOf = (r: Stop[]) => {
      const last = r[r.length - 1];
      return end && last ? stopLeg(last, end, FERRY, TRAIL, airportMove) : null;
    };
    const legs = legsOf(start, route, move, airportMove);
    const returnLeg = backOf(route);
    const all = returnLeg ? [...legs, returnLeg] : legs;
    const total = (r: Stop[]) => {
      const back = backOf(r);
      return sum(legsOf(start, r, move, airportMove), "minutes") + (back ? back.minutes : 0);
    };
    // 누른 순서 대비 가장 짧은 순서로 줄어드는 시간(분)
    const saved = total(spots) - total(bestRoute);
    return { route, legs, returnLeg, km: Math.round(sum(all, "km") * 10) / 10, minutes: sum(all, "minutes"), saved };
  }, [picked, fromAirport, optimize, returnHome, move, moveChoice]);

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
    group,
    setGroup,
    topic,
    moveChoice,
    setMoveChoice,
    setTopic: (t: string | null) => {
      setTopic(t);
      setMoveChoice(null);
      if (t) setRegion(null);
    },
    region,
    pickRegion: (id: RegionId) => {
      setRegion((r) => (r === id ? null : id));
      setGroup(null);
      setTopic(null);
    },
    move,
    ...result,
  };
}

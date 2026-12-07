import { describe, expect, it } from "vitest";
import { MAP_BOUNDS, REGION_GLOW, ROADS, ROUTE_REGIONS, ROUTE_SPOTS, SPOT_SCHEDULES } from "./routeData";
import { bestOrder, distanceKm, legArrows, spreadApart, driveMinutes, legBetween, moveMinutes, project, splitMinutes, stopLeg, tourLength, type LatLng } from "./route";
import { FERRY, TRAILS } from "./routeData";

const airport: LatLng = { lat: 33.5113, lng: 126.493 };
const seongsan: LatLng = { lat: 33.4581, lng: 126.9425 };
const sanbang: LatLng = { lat: 33.2389, lng: 126.311 };

describe("거리", () => {
  it("제주공항 → 성산일출봉 은 직선 약 42km", () => {
    expect(distanceKm(airport, seongsan)).toBeGreaterThan(40);
    expect(distanceKm(airport, seongsan)).toBeLessThan(44);
  });

  it("같은 곳은 0, 순서를 바꿔도 같다", () => {
    expect(distanceKm(airport, airport)).toBe(0);
    expect(distanceKm(airport, sanbang)).toBeCloseTo(distanceKm(sanbang, airport), 6);
  });
});

describe("가장 짧은 순서", () => {
  it("한 줄로 놓인 점은 가까운 쪽부터 차례로 간다", () => {
    const line = [3, 1, 4, 2].map((x) => ({ lat: 33.4, lng: 126.0 + x * 0.1 }));
    const start = { lat: 33.4, lng: 126.0 };
    expect(bestOrder(start, line).map((i) => line[i].lng)).toEqual([126.1, 126.2, 126.3, 126.4]);
  });

  it("모든 순서를 따져 본 결과가 입력 순서보다 길지 않다", () => {
    const pts = [seongsan, sanbang, { lat: 33.2447, lng: 126.5594 }, { lat: 33.4887, lng: 126.8095 }];
    const best = bestOrder(airport, pts);
    expect(tourLength(airport, pts, best)).toBeLessThanOrEqual(tourLength(airport, pts, [0, 1, 2, 3]));
    expect([...best].sort()).toEqual([0, 1, 2, 3]);
  });

  it("9곳 이상이어도 모든 곳을 한 번씩 들른다", () => {
    const pts = Array.from({ length: 10 }, (_, i) => ({ lat: 33.3 + (i % 3) * 0.05, lng: 126.2 + i * 0.07 }));
    const order = bestOrder(airport, pts);
    expect([...order].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("0곳·1곳도 깨지지 않는다", () => {
    expect(bestOrder(airport, [])).toEqual([]);
    expect(bestOrder(airport, [seongsan])).toEqual([0]);
  });
});

describe("시간과 지도 좌표", () => {
  it("45km 를 1.3배 돌아가면 약 78분", () => {
    expect(driveMinutes(45)).toBe(78);
  });

  it("범위의 왼쪽 위는 (0,0), 오른쪽 아래는 (width,height)", () => {
    const b = { minLat: 33, maxLat: 34, minLng: 126, maxLng: 127 };
    expect(project({ lat: 34, lng: 126 }, b, 100, 50)).toEqual({ x: 0, y: 0 });
    expect(project({ lat: 33, lng: 127 }, b, 100, 50)).toEqual({ x: 100, y: 50 });
  });
});

describe("동선 지도 데이터", () => {
  it("모든 명소가 지도 범위 안에 있고, 자기 권역 상자 안에 있다", () => {
    for (const s of ROUTE_SPOTS) {
      expect(s.lat >= MAP_BOUNDS.minLat && s.lat <= MAP_BOUNDS.maxLat && s.lng >= MAP_BOUNDS.minLng && s.lng <= MAP_BOUNDS.maxLng, s.id).toBe(true);
      const box = ROUTE_REGIONS.find((r) => r.id === s.region)!.box;
      expect(s.lat >= box.minLat && s.lat <= box.maxLat && s.lng >= box.minLng && s.lng <= box.maxLng, s.id).toBe(true);
    }
  });

  it("명소 id 가 겹치지 않는다", () => {
    expect(new Set(ROUTE_SPOTS.map((s) => s.id)).size).toBe(ROUTE_SPOTS.length);
  });
});

describe("배로 가는 섬(우도)", () => {
  const udo = { lat: 33.5003, lng: 126.955 };
  it("섬으로 가는 구간은 항구까지 차 + 배 15분 + 대기 30분, 차 거리는 항구까지만", () => {
    const leg = legBetween(seongsan, udo, FERRY, false, true);
    expect(leg.ferry).toBe(true);
    expect(leg.km).toBeCloseTo(distanceKm(seongsan, FERRY.port), 6);
    expect(leg.minutes).toBe(driveMinutes(distanceKm(seongsan, FERRY.port)) + 45);
    expect(leg.via).toEqual(FERRY.port);
  });

  it("섬에서 나오는 구간도 똑같이 배를 탄다", () => {
    expect(legBetween(udo, airport, FERRY, true, false).ferry).toBe(true);
  });

  it("섬이 아닌 구간은 차로만", () => {
    const leg = legBetween(airport, seongsan, FERRY, false, false);
    expect(leg.ferry).toBe(false);
    expect(leg.minutes).toBe(driveMinutes(distanceKm(airport, seongsan)));
  });
});

describe("큰길·권역 색 데이터", () => {
  const inside = (p: LatLng) => p.lat >= MAP_BOUNDS.minLat && p.lat <= MAP_BOUNDS.maxLat && p.lng >= MAP_BOUNDS.minLng && p.lng <= MAP_BOUNDS.maxLng;
  it("큰길은 두 점 이상이고 모두 지도 안, 이름표 위치가 점 범위 안", () => {
    for (const r of ROADS) {
      expect(r.points.length, r.name).toBeGreaterThan(1);
      expect(r.points.every(inside), r.name).toBe(true);
      expect(r.labelAt < r.points.length, r.name).toBe(true);
    }
    expect(ROADS.map((r) => r.name)).toEqual(expect.arrayContaining(["5·16도로", "평화로"]));
  });

  it("권역 색 중심은 그 권역 상자 안에 있다", () => {
    for (const r of ROUTE_REGIONS) {
      const c = REGION_GLOW[r.id].center;
      expect(c.lat >= r.box.minLat && c.lat <= r.box.maxLat && c.lng >= r.box.minLng && c.lng <= r.box.maxLng, r.id).toBe(true);
    }
  });
});

describe("입장 정보 데이터", () => {
  it("모든 명소에 입장 정보가 있고, 정해진 시간이 있는 곳은 여는 시간과 마지막 입장이 있다", () => {
    for (const s of ROUTE_SPOTS) {
      const sc = SPOT_SCHEDULES[s.id];
      expect(sc, s.id).toBeTruthy();
      if (!sc.always) expect(Boolean(sc.open && sc.lastEntry), s.id).toBe(true);
      expect(sc.crowd, s.id).toHaveLength(24);
    }
  });
});

describe("공항으로 돌아오기", () => {
  it("돌아오는 길을 총거리에 더한다", () => {
    const pts = [seongsan];
    expect(tourLength(airport, pts, [0], airport)).toBeCloseTo(2 * distanceKm(airport, seongsan), 6);
  });

  it("돌아올 때는 돌아오는 길까지 짧은 순서를 고른다", () => {
    // 공항 서쪽과 동쪽에 하나씩: 돌아오는 길이 있으면 어느 쪽을 먼저 가도 같거나, 더 짧은 쪽을 고른다
    const pts = [sanbang, seongsan, { lat: 33.2447, lng: 126.5594 }];
    const withReturn = bestOrder(airport, pts, airport);
    expect(tourLength(airport, pts, withReturn, airport)).toBeLessThanOrEqual(tourLength(airport, pts, [0, 1, 2], airport));
  });
});

describe("걸어서만 가는 한라산 정상", () => {
  const trail = { trailhead: { lat: 33.3849, lng: 126.6196 }, upMinutes: 270, downMinutes: 210 };
  const ferry = { port: { lat: 33.4744, lng: 126.9341 }, sailMinutes: 15, waitMinutes: 30 };
  const top = { lat: 33.3617, lng: 126.5292, hike: true };
  const airport = { lat: 33.5113, lng: 126.493 };

  it("오를 때는 들머리까지 차 + 오르기, 내려올 때는 내려오기 시간", () => {
    const drive = legBetween(airport, trail.trailhead, ferry, false, false);
    const up = stopLeg(airport, top, ferry, trail);
    expect(up).toMatchObject({ hike: true, ferry: false, via: trail.trailhead, km: drive.km });
    expect(up.minutes).toBe(drive.minutes + 270);
    expect(stopLeg(top, airport, ferry, trail).minutes).toBe(drive.minutes + 210);
  });

  it("우도에서 바로 가면 배 시간도 더한다", () => {
    const udo = { lat: 33.5, lng: 126.95, ferry: true };
    const fromUdo = stopLeg(udo, top, ferry, trail);
    expect(fromUdo.minutes).toBe(legBetween(udo, trail.trailhead, ferry, true, false).minutes + 270);
  });

  it("정상이 끼지 않으면 지금까지와 같다", () => {
    const a = { lat: 33.45, lng: 126.9 };
    expect(stopLeg(airport, a, ferry, trail)).toEqual(legBetween(airport, a, ferry, false, false));
  });
});

describe("이동 수단별 시간", () => {
  it("같은 거리라도 걷기 > 자전거 > 차 순으로 오래 걸린다", () => {
    expect(moveMinutes(10, "car")).toBe(17); // 13km / 45
    expect(moveMinutes(10, "bike")).toBe(52); // 13km / 15
    expect(moveMinutes(10, "bus")).toBe(31); // 13km / 25
    expect(moveMinutes(10, "walk")).toBe(195); // 13km / 4
    expect(driveMinutes(10)).toBe(moveMinutes(10, "car"));
  });

  it("차 · 걷기 · 하이킹 · 배 시간을 따로 나눈다", () => {
    const parts = splitMinutes([
      { minutes: 40, km: 20, ferry: false, move: "car" },
      { minutes: 100, km: 4, ferry: false, move: "walk" },
      { minutes: 300, km: 15, ferry: false, move: "car", hike: true, hikeMin: 270 },
      { minutes: 55, km: 5, ferry: true, move: "car", ferryMin: 45 },
    ]);
    expect(parts).toEqual({ car: 80, walk: 100, bike: 0, bus: 0, hike: 270, ferry: 45 });
  });
});

describe("spreadApart (지도 아이콘 겹침 풀기)", () => {
  it("가까운 두 점은 minDist 만큼 벌어지고, 먼 점은 그대로", () => {
    const [a, b, c] = spreadApart([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 200, y: 200 }], 30);
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo(30, 1);
    expect((a.x + b.x) / 2).toBeCloseTo(5, 5); // 가운데는 그대로
    expect(c).toEqual({ x: 200, y: 200 });
  });

  it("같은 자리의 점도 벌리고, 원래 배열은 바꾸지 않는다", () => {
    const pts = [{ x: 5, y: 5 }, { x: 5, y: 5 }];
    const [a, b] = spreadApart(pts, 20);
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeGreaterThanOrEqual(19.9);
    expect(pts[0]).toEqual({ x: 5, y: 5 });
  });

  it("box 를 주면 가장자리 밖으로 밀려 나가지 않는다", () => {
    const out = spreadApart([{ x: 98, y: 50 }, { x: 99, y: 50 }], 20, { w: 100, h: 100 });
    for (const p of out) expect(p.x).toBeLessThanOrEqual(90);
    expect(Math.hypot(out[1].x - out[0].x, out[1].y - out[0].y)).toBeGreaterThan(19);
  });

  it("여럿이 몰려 있어도 모두 minDist 가까이 벌어진다", () => {
    const out = spreadApart([{ x: 0, y: 0 }, { x: 4, y: 2 }, { x: 2, y: 5 }, { x: 6, y: 6 }], 20);
    for (let i = 0; i < out.length; i++)
      for (let j = i + 1; j < out.length; j++) expect(Math.hypot(out[j].x - out[i].x, out[j].y - out[i].y)).toBeGreaterThan(19);
  });
});

describe("길 방향 화살표", () => {
  it("두 점 사이 한가운데에 진행 방향으로, 닫힌 길은 마지막 → 처음도", () => {
    const pts = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }];
    expect(legArrows(pts, false)).toEqual([{ x: 5, y: 0, deg: 0 }, { x: 10, y: 5, deg: 90 }]);
    const closed = legArrows(pts, true);
    expect(closed).toHaveLength(3);
    expect(closed[2].deg).toBeCloseTo(-135);
    expect(legArrows([{ x: 1, y: 1 }, { x: 1, y: 1 }], false)).toEqual([]);
  });

  it("정석 방향: 올레는 1코스부터 시계 방향, 자전거는 용두암부터 시계 반대 방향", () => {
    // 화면 좌표(아래로 y 증가)에서 신발끈 넓이가 양수면 시계 방향
    const turn = (k: "olle" | "bike") => {
      const p = TRAILS[k].marks.map((m) => project(m, MAP_BOUNDS, 800, 560));
      return p.reduce((sum, a, i) => { const b = p[(i + 1) % p.length]; return sum + a.x * b.y - b.x * a.y; }, 0);
    };
    expect(turn("olle")).toBeGreaterThan(0);
    expect(turn("bike")).toBeLessThan(0);
  });
});

import { legColorIndex } from "./route";
describe("legColorIndex: 구간이 많으면 구간마다 색을 바꾼다", () => {
  it("구간이 하나뿐이면 기본색(0)", () => {
    expect([0].map((i) => legColorIndex(i, 1))).toEqual([0]);
  });
  it("2개 이상이면 구간마다 다른 색, 10개를 넘으면 처음부터 다시", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => legColorIndex(i, 11))).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0]);
  });
});

import { offsetRight } from "./route";
describe("offsetRight: 가는 방향의 오른쪽으로 비켜 놓기", () => {
  it("동쪽으로 가면 남쪽(화면 아래)으로, 서쪽으로 가면 북쪽(화면 위)으로 비킨다", () => {
    expect(offsetRight([{ x: 0, y: 0 }, { x: 10, y: 0 }], 4)).toEqual([{ x: 0, y: 4 }, { x: 10, y: 4 }]);
    expect(offsetRight([{ x: 10, y: 0 }, { x: 0, y: 0 }], 4)).toEqual([{ x: 10, y: -4 }, { x: 0, y: -4 }]);
  });
});

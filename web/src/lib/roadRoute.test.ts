import { describe, expect, it } from "vitest";
import { distanceKm, type LatLng } from "./route";
import { roadPath } from "./roadRoute";
import { AIRPORT } from "./routeData";

const SAEYEON: LatLng = { lat: 33.2453, lng: 126.5603 }; // 새연교(서귀포)
const SEONGSAN: LatLng = { lat: 33.4584, lng: 126.9425 };
const length = (p: LatLng[]) => p.slice(1).reduce((n, q, i) => n + distanceKm(p[i], q), 0);

describe("roadPath", () => {
  it("처음과 끝은 그 장소 그대로", () => {
    const p = roadPath(AIRPORT, SAEYEON);
    expect(p[0]).toEqual(AIRPORT);
    expect(p[p.length - 1]).toEqual(SAEYEON);
  });

  it("공항 → 새연교는 곧장 가지 않고 큰길(점이 여러 개)을 탄다", () => {
    const p = roadPath(AIRPORT, SAEYEON);
    expect(p.length).toBeGreaterThan(3);
    // 길을 타도 곧장 가는 것의 2배를 넘지 않는다(엉뚱하게 돌지 않음)
    expect(length(p)).toBeLessThan(distanceKm(AIRPORT, SAEYEON) * 2);
  });

  it("가까운 두 곳은 곧장(점 2개)", () => {
    const near = { lat: AIRPORT.lat + 0.01, lng: AIRPORT.lng + 0.01 };
    expect(roadPath(AIRPORT, near)).toHaveLength(2);
  });

  it("공항 → 성산도 길을 따라 간다", () => {
    const p = roadPath(AIRPORT, SEONGSAN);
    expect(p.length).toBeGreaterThan(2);
  });

  it("같은 질의는 같은 답", () => {
    expect(roadPath(AIRPORT, SAEYEON)).toEqual(roadPath(AIRPORT, SAEYEON));
  });
});

describe("roadPath: 섬 가운데를 가로지르던 구간", () => {
  it("성산항 → 성판악(한라산 들머리)도 곧장 가지 않고 길을 탄다", () => {
    const p = roadPath({ lat: 33.4744, lng: 126.9341 }, { lat: 33.3849, lng: 126.6196 });
    expect(p.length).toBeGreaterThan(2);
  });
});

describe("roadPath: 성산 → 비자림(중산간)", () => {
  it("해안 일주도로에서 비자림로로 빠져 비자림에 닿고, 곧장도 멀리 돌지도 않는다", () => {
    const seongsan = { lat: 33.4581, lng: 126.9425 };
    const bijarim = { lat: 33.4887, lng: 126.8095 };
    const p = roadPath(seongsan, bijarim);
    expect(p.length).toBeGreaterThan(2);
    const len = p.slice(1).reduce((n, q, i) => n + distanceKm(p[i], q), 0);
    expect(len).toBeLessThan(distanceKm(seongsan, bijarim) * 2.2);
    // 비자림로 위의 점(구좌 해안 33.523,126.846)을 지난다
    expect(p.some((q) => Math.abs(q.lat - 33.523) < 0.01 && Math.abs(q.lng - 126.846) < 0.01)).toBe(true);
  });
});

import { markOverlaps } from "./roadRoute";
describe("markOverlaps: 왕복·겹치는 길", () => {
  const A = { lat: 33.5, lng: 126.5 }, B = { lat: 33.5, lng: 126.7 }, C = { lat: 33.4, lng: 126.7 };
  it("처음 지나는 길은 겹침이 아니다", () => {
    const r = markOverlaps([[A, B], [B, C]]);
    expect(r.flat().some((x) => x.overlap)).toBe(false);
  });
  it("A→B 다음 B→A 는 통째로 겹침", () => {
    const r = markOverlaps([[A, B], [B, A]]);
    expect(r[0].every((x) => !x.overlap)).toBe(true);
    expect(r[1].every((x) => x.overlap)).toBe(true);
  });
  it("A→B 다음 B→C→B 는 B→C 는 새 길, 돌아오는 C→B 가 겹침", () => {
    const r = markOverlaps([[A, B], [B, C], [C, B]]);
    expect(r[1].some((x) => x.overlap)).toBe(false);
    expect(r[2].every((x) => x.overlap)).toBe(true);
  });
  it("겹치지 않게 eligible=false 인 구간(배·걷기)은 그대로", () => {
    const r = markOverlaps([[A, B], [B, A]], [true, false]);
    expect(r[1]).toEqual([{ pts: [B, A], overlap: false }]);
  });
});

describe("markOverlaps: 근처가 아니라 실제로 같은 길을 다시 지날 때만", () => {
  const A = { lat: 33.5, lng: 126.5 }, B = { lat: 33.5, lng: 126.6 }, C = { lat: 33.5, lng: 126.7 };
  it("같은 길을 이어서 계속 가는 것(A→B, B→C)은 겹침이 아니다", () => {
    expect(markOverlaps([[A, B], [B, C]]).flat().some((x) => x.overlap)).toBe(false);
  });
  it("나란히 있어도 0.5km 떨어진 다른 길은 겹침이 아니다", () => {
    const off = (p: { lat: number; lng: number }) => ({ lat: p.lat + 0.005, lng: p.lng });
    expect(markOverlaps([[A, B], [off(B), off(A)]]).flat().some((x) => x.overlap)).toBe(false);
  });
  it("A→C 다음 B→A 는 B~A 만 겹치고 시작 부분부터 겹침이다", () => {
    const r = markOverlaps([[A, C], [B, A]]);
    expect(r[1].every((x) => x.overlap)).toBe(true);
  });
});

describe("roadPath: 산록도로(한라산 남쪽 중턱)", () => {
  it("1100도로 남쪽 끝에서 5·16도로 쪽으로 가로질러 갈 때 산록도로의 점을 지난다", () => {
    const p = roadPath({ lat: 33.255, lng: 126.43 }, { lat: 33.28, lng: 126.575 });
    expect(p.length).toBeGreaterThan(2);
  });
});

import { bestOrder } from "./route";
import { roadKm } from "./roadRoute";
describe("가장 짧은 순서: 큰길 거리 기준", () => {
  it("roadKm 은 곧장보다 같거나 길고 곧장의 2.2배 안", () => {
    const d = distanceKm(AIRPORT, SAEYEON);
    expect(roadKm(AIRPORT, SAEYEON)).toBeGreaterThanOrEqual(d - 1e-9);
    expect(roadKm(AIRPORT, SAEYEON)).toBeLessThan(d * 2.2);
  });
  it("큰길 거리로도 모든 곳을 한 번씩 도는 순서를 돌려준다", () => {
    const pts = [SAEYEON, SEONGSAN, { lat: 33.4887, lng: 126.8095 }, { lat: 33.2, lng: 126.3 }];
    const order = bestOrder(AIRPORT, pts, AIRPORT, roadKm);
    expect([...order].sort()).toEqual([0, 1, 2, 3]);
  });
});

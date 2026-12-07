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

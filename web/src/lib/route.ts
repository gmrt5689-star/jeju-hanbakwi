// 동선 짜기 계산(화면 없이 테스트하는 순수 함수).
// 고른 명소를 출발점(공항)에서 시작해 모두 한 번씩 들르는 가장 짧은 순서를 찾습니다.
// 명소가 8곳 이하면 모든 순서를 다 따져 보고(정답), 더 많으면 "가까운 곳부터 + 2-opt 다듬기" 로 충분히 짧은 순서를 찾습니다.

export type LatLng = { lat: number; lng: number };

/** 두 지점 사이의 직선 거리(km). 지구를 공으로 보고 계산합니다(하버사인 공식). */
export function distanceKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** 출발점에서 points 를 order 순서로 도는 총거리(km). end 가 있으면 마지막에 end 로 돌아오는 길도 더합니다. */
export function tourLength(start: LatLng | null, points: LatLng[], order: number[], end: LatLng | null = null): number {
  let total = 0;
  let prev = start;
  for (const i of order) {
    if (prev) total += distanceKm(prev, points[i]);
    prev = points[i];
  }
  if (end && prev) total += distanceKm(prev, end);
  return total;
}

function permutations(n: number): number[][] {
  if (n === 0) return [[]];
  const out: number[][] = [];
  for (const rest of permutations(n - 1)) {
    for (let i = 0; i <= rest.length; i++) out.push([...rest.slice(0, i), n - 1, ...rest.slice(i)]);
  }
  return out;
}

/** 가장 짧은 방문 순서(points 의 번호 목록). start 가 없으면 아무 곳에서나 시작하고, end 가 있으면 돌아오는 길까지 따집니다. */
export function bestOrder(start: LatLng | null, points: LatLng[], end: LatLng | null = null): number[] {
  const n = points.length;
  if (n <= 1) return points.map((_, i) => i);
  if (n <= 8) {
    let best: number[] = [];
    let bestLen = Infinity;
    for (const p of permutations(n)) {
      const len = tourLength(start, points, p, end);
      if (len < bestLen) [best, bestLen] = [p, len];
    }
    return best;
  }
  // 많으면: 가까운 곳부터 차례로 → 2-opt(선이 꼬인 곳을 뒤집어 풀기)로 다듬기
  const left = new Set(points.map((_, i) => i));
  const order: number[] = [];
  let cur = start ?? points[0];
  if (!start) {
    order.push(0);
    left.delete(0);
  }
  while (left.size) {
    let pick = -1;
    let d = Infinity;
    for (const i of left) {
      const di = distanceKm(cur, points[i]);
      if (di < d) [pick, d] = [i, di];
    }
    order.push(pick);
    left.delete(pick);
    cur = points[pick];
  }
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < n - 1; i++) {
      for (let k = i + 1; k < n; k++) {
        const next = [...order.slice(0, i), ...order.slice(i, k + 1).reverse(), ...order.slice(k + 1)];
        if (tourLength(start, points, next, end) + 1e-9 < tourLength(start, points, order, end)) {
          order.splice(0, n, ...next);
          improved = true;
        }
      }
    }
  }
  return order;
}

/** 대략의 차 이동 시간(분): 길은 직선보다 약 1.3배 돌아가고, 평균 시속 45km 로 봅니다. */
export function driveMinutes(km: number): number {
  return Math.round(((km * 1.3) / 45) * 60);
}

/** 위경도를 지도 그림(가로 width × 세로 height)의 x, y 로 바꿉니다. bounds 는 지도에 담을 범위. */
export function project(
  p: LatLng,
  bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number },
  width: number,
  height: number,
): { x: number; y: number } {
  const x = ((p.lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * width;
  const y = ((bounds.maxLat - p.lat) / (bounds.maxLat - bounds.minLat)) * height;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

export type Ferry = { port: LatLng; sailMinutes: number; waitMinutes: number };
export type Leg = { minutes: number; km: number; ferry: boolean; via?: LatLng };

/**
 * 한 구간(a → b)의 이동. 둘 중 하나가 배로만 가는 섬이면 항구까지는 차, 그다음은 배로 계산합니다.
 * km 는 차로 달리는 거리만 셉니다(배 구간 제외). via 는 지도에 그릴 항구 위치.
 */
export function legBetween(a: LatLng, b: LatLng, ferry: Ferry, aIsIsland: boolean, bIsIsland: boolean): Leg {
  if (!aIsIsland && !bIsIsland) {
    const km = distanceKm(a, b);
    return { minutes: driveMinutes(km), km, ferry: false };
  }
  if (aIsIsland && bIsIsland) return { minutes: 0, km: 0, ferry: false };
  const land = aIsIsland ? b : a;
  const km = distanceKm(land, ferry.port);
  return { minutes: driveMinutes(km) + ferry.sailMinutes + ferry.waitMinutes, km, ferry: true, via: ferry.port };
}

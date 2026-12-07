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
export type Dist = (a: LatLng, b: LatLng) => number;
export function tourLength(start: LatLng | null, points: LatLng[], order: number[], end: LatLng | null = null, dist: Dist = distanceKm): number {
  let total = 0;
  let prev = start;
  for (const i of order) {
    if (prev) total += dist(prev, points[i]);
    prev = points[i];
  }
  if (end && prev) total += dist(prev, end);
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
export function bestOrder(start: LatLng | null, points: LatLng[], end: LatLng | null = null, dist: Dist = distanceKm): number[] {
  const n = points.length;
  if (n <= 1) return points.map((_, i) => i);
  if (n <= 8) {
    let best: number[] = [];
    let bestLen = Infinity;
    for (const p of permutations(n)) {
      const len = tourLength(start, points, p, end, dist);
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
      const di = dist(cur, points[i]);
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
        if (tourLength(start, points, next, end, dist) + 1e-9 < tourLength(start, points, order, end, dist)) {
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
  return moveMinutes(km, "car");
}

// 이동 수단별 통상적인 속도(시속 km). 걷기 4km, 자전거 15km, 차 45km, 버스 25km(정류장 기다림 포함). 길은 직선보다 1.3배 길게 칩니다.
export type Move = "car" | "walk" | "bike" | "bus";
export const MOVE_KMH: Record<Move, number> = { car: 45, walk: 4, bike: 15, bus: 25 };
export function moveMinutes(km: number, move: Move): number {
  return Math.round(((km * 1.3) / MOVE_KMH[move]) * 60);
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
// move: 땅 위를 무엇으로 갔는지. ferryMin · hikeMin: 그 구간 안의 배 시간 · 산을 걷는 시간(따로 보여 주려고).
export type Leg = { minutes: number; km: number; ferry: boolean; via?: LatLng; hike?: boolean; move?: Move; ferryMin?: number; hikeMin?: number };

/**
 * 한 구간(a → b)의 이동. 둘 중 하나가 배로만 가는 섬이면 항구까지는 차, 그다음은 배로 계산합니다.
 * km 는 차로 달리는 거리만 셉니다(배 구간 제외). via 는 지도에 그릴 항구 위치.
 */
export function legBetween(a: LatLng, b: LatLng, ferry: Ferry, aIsIsland: boolean, bIsIsland: boolean, move: Move = "car"): Leg {
  if (!aIsIsland && !bIsIsland) {
    const km = distanceKm(a, b);
    return { minutes: moveMinutes(km, move), km, ferry: false, move };
  }
  if (aIsIsland && bIsIsland) return { minutes: 0, km: 0, ferry: false, move };
  const land = aIsIsland ? b : a;
  const km = distanceKm(land, ferry.port);
  const ferryMin = ferry.sailMinutes + ferry.waitMinutes;
  return { minutes: moveMinutes(km, move) + ferryMin, km, ferry: true, via: ferry.port, move, ferryMin };
}

// 한라산 정상처럼 차로는 못 가고 걸어서만 가는 곳. 들머리(trailhead)까지는 차, 그다음은 걷기.
export type Stop = LatLng & { ferry?: boolean; hike?: boolean };
export type Trail = { trailhead: LatLng; upMinutes: number; downMinutes: number };

/**
 * 명소 두 곳 사이의 이동. 걸어서만 가는 곳이 끼면 들머리까지 차(우도에서 오면 배 포함) + 오르기(또는 내려오기) 시간.
 * km 는 차로 달리는 거리만 셉니다. via 는 지도에 그릴 들머리 위치.
 */
export function stopLeg(a: Stop, b: Stop, ferry: Ferry, trail: Trail, move: Move = "car"): Leg {
  if (!a.hike && !b.hike) return legBetween(a, b, ferry, Boolean(a.ferry), Boolean(b.ferry), move);
  if (a.hike && b.hike) return { minutes: 0, km: 0, ferry: false, move };
  const other = a.hike ? b : a;
  const drive = legBetween(other, trail.trailhead, ferry, Boolean(other.ferry), false, move);
  const walk = b.hike ? trail.upMinutes : trail.downMinutes;
  return { minutes: drive.minutes + walk, km: drive.km, ferry: false, hike: true, via: trail.trailhead, move, ferryMin: drive.ferryMin, hikeMin: walk };
}

/** 전체 이동 시간을 수단별로 나눕니다(차 · 걷기 · 자전거 · 하이킹 · 배). 화면에서 "따로" 보여 주려는 것. */
export function splitMinutes(legs: Leg[]): Record<Move | "hike" | "ferry", number> {
  const out = { car: 0, walk: 0, bike: 0, bus: 0, hike: 0, ferry: 0 };
  for (const l of legs) {
    const hike = l.hikeMin ?? 0;
    const boat = l.ferryMin ?? 0;
    out.hike += hike;
    out.ferry += boat;
    out[l.move ?? "car"] += l.minutes - hike - boat;
  }
  return out;
}

/**
 * 지도 위 아이콘이 서로 겹치지 않게 살짝 밀어 냅니다(화면에 그릴 자리만 바꾸고, 거리 계산은 실제 위치 그대로).
 * 두 점이 minDist 보다 가까우면 모자란 만큼 서로 반씩 반대쪽으로 밀기를 몇 번 되풀이합니다.
 * box 를 주면 밀린 아이콘이 그 네모(가장자리에서 minDist/2 안쪽) 밖으로 나가지 않게 합니다.
 */
export function spreadApart(points: { x: number; y: number }[], minDist: number, box?: { w: number; h: number }, rounds = 40): { x: number; y: number }[] {
  const out = points.map((p) => ({ ...p }));
  for (let r = 0; r < rounds; r++) {
    let moved = false;
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        let dx = out[j].x - out[i].x;
        let dy = out[j].y - out[i].y;
        let d = Math.hypot(dx, dy);
        if (d >= minDist) continue;
        // 같은 자리면 방향이 없으니 가로로 벌립니다.
        if (d < 0.01) [dx, dy, d] = [1, 0, 1];
        const push = (minDist - d) / 2;
        out[i].x -= (dx / d) * push;
        out[i].y -= (dy / d) * push;
        out[j].x += (dx / d) * push;
        out[j].y += (dy / d) * push;
        moved = true;
      }
    }
    if (box) {
      const pad = minDist / 2;
      for (const p of out) {
        p.x = Math.min(Math.max(p.x, pad), box.w - pad);
        p.y = Math.min(Math.max(p.y, pad), box.h - pad);
      }
    }
    if (!moved) break;
  }
  return out;
}

/** 길의 진행 방향을 보여 줄 화살표 자리: 이웃한 두 점의 한가운데와 그 방향(도, 오른쪽 0 · 아래 90).
 *  closed 면 마지막 점 → 첫 점 구간도 넣습니다(섬 한 바퀴). 같은 자리 두 점은 방향이 없어 뺍니다. */
export function legArrows(points: { x: number; y: number }[], closed: boolean): { x: number; y: number; deg: number }[] {
  const n = points.length;
  const out: { x: number; y: number; deg: number }[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    if (a.x === b.x && a.y === b.y) continue;
    out.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, deg: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI });
  }
  return out;
}

/** 동선 순서(구간)마다 색을 바꿉니다. 색 번호(0부터)를 돌려줍니다. 구간이 하나뿐이면 0(기본색). */
export const LEG_COLORS = 10;
export function legColorIndex(leg: number, totalLegs: number): number {
  return totalLegs >= 2 ? leg % LEG_COLORS : 0;
}

/**
 * 꺾은선을 가는 방향의 오른쪽으로 d(화면 점) 만큼 비켜 놓습니다. 같은 길을 다시 지날 때 점선이 먼저 그은 실선 옆에 나란히 보이게 하려는 것
 * (오던 길을 되돌아가면 방향이 반대라 반대쪽 옆으로 비켜서 왕복이 두 줄로 보입니다).
 */
export function offsetRight(points: { x: number; y: number }[], d: number): { x: number; y: number }[] {
  const unit = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
  };
  return points.map((p, i) => {
    const before = i > 0 ? unit(points[i - 1], p) : null;
    const after = i + 1 < points.length ? unit(p, points[i + 1]) : null;
    const dir = before && after ? { x: before.x + after.x, y: before.y + after.y } : (before ?? after ?? { x: 0, y: 0 });
    const len = Math.hypot(dir.x, dir.y) || 1;
    return { x: Math.round((p.x - (dir.y / len) * d) * 10) / 10, y: Math.round((p.y + (dir.x / len) * d) * 10) / 10 };
  });
}

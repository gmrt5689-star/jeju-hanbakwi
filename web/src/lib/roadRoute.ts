// 동선 구간을 지도에 그린 큰길(일주도로·5·16·1100·평화로·번영로)을 따라가는 최단 경로로 바꿉니다.
// 지도 위 그림만 바꾸는 것이라 거리·시간 계산은 그대로 둡니다(route.ts). 화면 없이 테스트하는 순수 함수입니다.
import { distanceKm, type LatLng } from "./route";
import { COASTLINE, ROADS } from "./routeData";

// 일주도로: 해안선을 섬 가운데 쪽으로 4.5% 당긴 닫힌 선(지도에 그리는 것과 같은 모양).
const MID = { lat: 33.38, lng: 126.55 };
export const RING: LatLng[] = COASTLINE.map((p) => ({ lat: MID.lat + (p.lat - MID.lat) * 0.955, lng: MID.lng + (p.lng - MID.lng) * 0.955 }));

const OFF_ROAD = 1.8; // 길 밖(명소 → 가장 가까운 길)은 이만큼 더 먼 것으로 쳐서, 되도록 길을 타게 합니다.
const MAX_DETOUR = 2.2; // 길을 타느라 곧장 가는 것보다 이 배수 넘게 돌면 그냥 곧장.
const JOIN_KM = 9; // 큰길의 끝이 다른 길에서 이 거리 안이면 이어진 것으로 봅니다.

type Seg = { poly: number; a: number; b: number }; // 길 조각: 점 번호 a → b
type Graph = { nodes: LatLng[]; segs: Seg[]; links: [number, number][] };

/** 점 p 에서 선분 a-b 위의 가장 가까운 점과 그 위치(0~1). 위경도를 km 로 맞춰 계산합니다. */
function nearestOnSegment(p: LatLng, a: LatLng, b: LatLng): { at: LatLng; t: number; km: number } {
  const k = Math.cos((p.lat * Math.PI) / 180);
  const ax = a.lng * k, ay = a.lat, bx = b.lng * k, by = b.lat, px = p.lng * k, py = p.lat;
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  const at = { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t };
  return { at, t, km: distanceKm(p, at) };
}

function nearestSeg(g: Graph, p: LatLng, skipPoly = -1) {
  let best: { seg: number; at: LatLng; km: number } | null = null;
  g.segs.forEach((s, i) => {
    if (s.poly === skipPoly) return;
    const r = nearestOnSegment(p, g.nodes[s.a], g.nodes[s.b]);
    if (!best || r.km < best.km) best = { seg: i, at: r.at, km: r.km };
  });
  return best as { seg: number; at: LatLng; km: number } | null;
}

/** 큰길 그래프: 점 = 길의 꺾이는 곳, 이음 = 길 조각. 길의 끝이 다른 길 가까이 있으면 그 길을 둘로 쪼개 이어 줍니다. */
function buildGraph(): Graph {
  const polys: LatLng[][] = [RING, ...ROADS.map((r) => r.points)];
  const g: Graph = { nodes: [], segs: [], links: [] };
  const ends: number[][] = [];
  polys.forEach((pts, pi) => {
    const first = g.nodes.length;
    g.nodes.push(...pts);
    for (let i = 0; i < pts.length - 1; i++) g.segs.push({ poly: pi, a: first + i, b: first + i + 1 });
    if (pi === 0) g.segs.push({ poly: 0, a: first + pts.length - 1, b: first }); // 일주도로는 한 바퀴
    ends.push([first, first + pts.length - 1]);
  });
  for (let pi = 1; pi < polys.length; pi++) {
    for (const e of ends[pi]) {
      const hit = nearestSeg(g, g.nodes[e], pi);
      if (!hit || hit.km > JOIN_KM) continue;
      g.links.push([e, splitAt(g, hit.seg, hit.at)]);
    }
  }
  return g;
}

/** 길 조각 하나를 at 에서 둘로 쪼개고 새 점 번호를 돌려줍니다. */
function splitAt(g: Graph, segIndex: number, at: LatLng): number {
  const s = g.segs[segIndex];
  const n = g.nodes.length;
  g.nodes.push(at);
  g.segs.splice(segIndex, 1, { poly: s.poly, a: s.a, b: n }, { poly: s.poly, a: n, b: s.b });
  return n;
}

let graph: Graph | null = null;
const cache = new Map<string, LatLng[]>();

/**
 * a → b 로 가는 길을 큰길을 따라 가는 점들로 돌려줍니다(a, b 포함).
 * 길을 타는 것이 곧장 가는 것의 2.2배를 넘게 돌아야 하면 곧장 가는 선(두 점)을 돌려줍니다.
 */
export function roadPath(a: LatLng, b: LatLng): LatLng[] {
  const key = `${a.lat},${a.lng}|${b.lat},${b.lng}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const out = compute(a, b);
  cache.set(key, out);
  return out;
}

function compute(a: LatLng, b: LatLng): LatLng[] {
  const direct = [a, b];
  const straight = distanceKm(a, b);
  if (straight < 4) return direct; // 가까우면 그냥 곧장
  // 이 질의만 쓰는 사본(원본 그래프는 그대로)
  graph ??= buildGraph();
  const g: Graph = { nodes: [...graph.nodes], segs: graph.segs.map((s) => ({ ...s })), links: [...graph.links] };
  const ha = nearestSeg(g, a);
  if (!ha) return direct;
  const na = splitAt(g, ha.seg, ha.at);
  const hb = nearestSeg(g, b);
  if (!hb) return direct;
  const nb = splitAt(g, hb.seg, hb.at);
  // 길 밖 구간(명소 ↔ 길)은 점으로 따로 달아 둡니다.
  const start = g.nodes.length;
  g.nodes.push(a, b);
  const off = [
    [start, na, ha.km],
    [start + 1, nb, hb.km],
  ] as const;
  // 인접 목록
  const adj: { to: number; w: number }[][] = g.nodes.map(() => []);
  const join = (x: number, y: number, w: number) => {
    adj[x].push({ to: y, w });
    adj[y].push({ to: x, w });
  };
  for (const s of g.segs) join(s.a, s.b, distanceKm(g.nodes[s.a], g.nodes[s.b]));
  for (const [x, y] of g.links) join(x, y, distanceKm(g.nodes[x], g.nodes[y]) * OFF_ROAD);
  for (const [x, y, km] of off) join(x, y, km * OFF_ROAD);
  // 다익스트라(점이 100개 안팎이라 배열로 충분)
  const dist = g.nodes.map(() => Infinity);
  const prev = g.nodes.map(() => -1);
  const done = g.nodes.map(() => false);
  dist[start] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < dist.length; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || u === start + 1) break;
    done[u] = true;
    for (const { to, w } of adj[u]) {
      if (dist[u] + w < dist[to]) {
        dist[to] = dist[u] + w;
        prev[to] = u;
      }
    }
  }
  if (!isFinite(dist[start + 1])) return direct;
  const path: LatLng[] = [];
  for (let u = start + 1; u >= 0; u = prev[u]) path.push(g.nodes[u]);
  path.reverse();
  // 실제로 달리는 길이가 곧장 가는 것의 MAX_DETOUR 배를 넘게 돌아가야 하면 곧장 갑니다.
  const real = path.slice(1).reduce((n, q, i) => n + distanceKm(path[i], q), 0);
  return real > straight * MAX_DETOUR ? direct : path;
}

/** a → b 를 큰길로 갈 때의 길이(km). 가장 짧은 순서를 고를 때 직선 대신 씁니다(결과는 roadPath 캐시를 따라 같은 질의는 한 번만 계산). */
const lengthCache = new Map<string, number>();
export function roadKm(a: LatLng, b: LatLng): number {
  const key = `${a.lat},${a.lng}|${b.lat},${b.lng}`;
  let n = lengthCache.get(key);
  if (n === undefined) {
    const p = roadPath(a, b);
    n = p.slice(1).reduce((s, q, i) => s + distanceKm(p[i], q), 0);
    lengthCache.set(key, n);
  }
  return n;
}

const PIECE_KM = 0.5; // 겹침을 볼 때 길을 이 길이 안팎의 짧은 조각으로 쪼갭니다.
const NEAR_KM = 0.1; // 앞서 지난 길 위(오차 0.1km 안)에 올라타 있어야 같은 길을 다시 지나는 것으로 봅니다. 그냥 근처에 있는 길은 겹침이 아닙니다.

/** 점 p 에서 꺾은선 line 까지의 가장 가까운 거리(km). */
function distToLine(p: LatLng, line: LatLng[]): number {
  let best = Infinity;
  for (let i = 0; i + 1 < line.length; i++) best = Math.min(best, nearestOnSegment(p, line[i], line[i + 1]).km);
  return best;
}

/** 꺾은선을 약 PIECE_KM 길이의 짧은 선분 조각들로 쪼갭니다. */
function pieces(line: LatLng[]): [LatLng, LatLng][] {
  const out: [LatLng, LatLng][] = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1];
    const n = Math.max(1, Math.ceil(distanceKm(a, b) / PIECE_KM));
    for (let k = 0; k < n; k++) {
      const f0 = k / n, f1 = (k + 1) / n;
      out.push([
        { lat: a.lat + (b.lat - a.lat) * f0, lng: a.lng + (b.lng - a.lng) * f0 },
        { lat: a.lat + (b.lat - a.lat) * f1, lng: a.lng + (b.lng - a.lng) * f1 },
      ]);
    }
  }
  return out;
}

export type PathRun = { pts: LatLng[]; overlap: boolean };

/**
 * 구간(paths)을 순서대로 보며, 앞서 지난 길과 겹치는 부분(왕복·되돌아오기)을 따로 나눕니다.
 * eligible[i] 가 false 인 구간(배·한라산 걷기)은 겹침을 따지지 않고 통째로 한 덩이로 돌려줍니다.
 * 같은 길을 지나는지는 조각의 한가운데가 앞선 구간의 길 위(NEAR_KM 안)에 있는지로 봅니다. 길이 큰길 그래프에서 나와 같은 길은 점이 똑같으므로, 가까이 지나기만 하는 것은 걸리지 않습니다.
 */
export function markOverlaps(paths: LatLng[][], eligible: boolean[] = paths.map(() => true)): PathRun[][] {
  return paths.map((path, idx) => {
    if (!eligible[idx]) return [{ pts: path, overlap: false }];
    const before = paths.slice(0, idx).filter((_, j) => eligible[j]);
    const runs: PathRun[] = [];
    for (const [a, b] of pieces(path)) {
      const mid = { lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2 };
      const overlap = before.some((line) => distToLine(mid, line) < NEAR_KM);
      const last = runs[runs.length - 1];
      if (last && last.overlap === overlap) last.pts.push(b);
      else runs.push({ pts: [a, b], overlap });
    }
    return runs.length ? runs : [{ pts: path, overlap: false }];
  });
}

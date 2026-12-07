// 동선 구간을 지도에 그린 큰길(일주도로·5·16·1100·평화로·번영로)을 따라가는 최단 경로로 바꿉니다.
// 웹 web/src/lib/roadRoute.ts 를 옮겼습니다. 그림만 바꾸고 거리·시간 계산은 그대로입니다.
import 'dart:math' as math;

import 'route_math.dart';
import 'models/route_content.dart';

const _offRoad = 1.8; // 길 밖(명소 → 가장 가까운 길)은 이만큼 더 먼 것으로 쳐서, 되도록 길을 타게 합니다.
const _maxDetour = 2.2; // 길을 타느라 곧장 가는 것보다 이 배수 넘게 돌면 그냥 곧장.
const _joinKm = 9.0; // 큰길의 끝이 다른 길에서 이 거리 안이면 이어진 것으로 봅니다.

class _Seg {
  _Seg(this.poly, this.a, this.b);
  final int poly;
  final int a;
  final int b;
}

class _G {
  _G(this.nodes, this.segs, this.links);
  final List<LatLng> nodes;
  final List<_Seg> segs;
  final List<(int, int)> links;
  _G copy() => _G([...nodes], [for (final s in segs) _Seg(s.poly, s.a, s.b)], [...links]);
}

({LatLng at, double km}) _nearestOnSegment(LatLng p, LatLng a, LatLng b) {
  final k = math.cos(p.lat * math.pi / 180);
  final ax = a.lng * k, ay = a.lat, bx = b.lng * k, by = b.lat, px = p.lng * k, py = p.lat;
  final dx = bx - ax, dy = by - ay;
  final len2 = dx * dx + dy * dy;
  final t = len2 == 0 ? 0.0 : (((px - ax) * dx + (py - ay) * dy) / len2).clamp(0.0, 1.0);
  final at = (lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t);
  return (at: at, km: distanceKm(p, at));
}

({int seg, LatLng at, double km})? _nearestSeg(_G g, LatLng p, [int skipPoly = -1]) {
  ({int seg, LatLng at, double km})? best;
  for (var i = 0; i < g.segs.length; i++) {
    final s = g.segs[i];
    if (s.poly == skipPoly) continue;
    final r = _nearestOnSegment(p, g.nodes[s.a], g.nodes[s.b]);
    if (best == null || r.km < best.km) best = (seg: i, at: r.at, km: r.km);
  }
  return best;
}

int _splitAt(_G g, int segIndex, LatLng at) {
  final s = g.segs[segIndex];
  final n = g.nodes.length;
  g.nodes.add(at);
  g.segs.replaceRange(segIndex, segIndex + 1, [_Seg(s.poly, s.a, n), _Seg(s.poly, n, s.b)]);
  return n;
}

/// 큰길 그래프와 최단 경로(웹 roadRoute.ts 와 같은 규칙).
class RoadNetwork {
  RoadNetwork(List<LatLng> coastline, List<List<LatLng>> roads) : _g = _build(coastline, roads);

  final _G _g;
  final _cache = <String, List<LatLng>>{};
  final _km = <String, double>{};

  /// a → b 를 큰길로 갈 때의 길이(km). 가장 짧은 순서를 고를 때 직선 대신 씁니다.
  double km(LatLng a, LatLng b) => _km['${a.lat},${a.lng}|${b.lat},${b.lng}'] ??= () {
        final p = path(a, b);
        var s = 0.0;
        for (var i = 1; i < p.length; i++) {
          s += distanceKm(p[i - 1], p[i]);
        }
        return s;
      }();

  static _G _build(List<LatLng> coastline, List<List<LatLng>> roads) {
    const mid = (lat: 33.38, lng: 126.55);
    final ring = [for (final p in coastline) (lat: mid.lat + (p.lat - mid.lat) * 0.955, lng: mid.lng + (p.lng - mid.lng) * 0.955)];
    final polys = [ring, ...roads];
    final g = _G([], [], []);
    final ends = <List<int>>[];
    for (var pi = 0; pi < polys.length; pi++) {
      final pts = polys[pi];
      final first = g.nodes.length;
      g.nodes.addAll(pts);
      for (var i = 0; i < pts.length - 1; i++) {
        g.segs.add(_Seg(pi, first + i, first + i + 1));
      }
      if (pi == 0) g.segs.add(_Seg(0, first + pts.length - 1, first)); // 일주도로는 한 바퀴
      ends.add([first, first + pts.length - 1]);
    }
    for (var pi = 1; pi < polys.length; pi++) {
      for (final e in ends[pi]) {
        final hit = _nearestSeg(g, g.nodes[e], pi);
        if (hit == null || hit.km > _joinKm) continue;
        g.links.add((e, _splitAt(g, hit.seg, hit.at)));
      }
    }
    return g;
  }

  /// a → b 로 가는 길을 큰길을 따라 가는 점들로(a, b 포함). 길 타는 것이 나을 게 없으면 곧장(두 점).
  List<LatLng> path(LatLng a, LatLng b) {
    final key = '${a.lat},${a.lng}|${b.lat},${b.lng}';
    return _cache[key] ??= _compute(a, b);
  }

  List<LatLng> _compute(LatLng a, LatLng b) {
    final direct = [a, b];
    final straight = distanceKm(a, b);
    if (straight < 4) return direct;
    final g = _g.copy();
    final ha = _nearestSeg(g, a);
    if (ha == null) return direct;
    final na = _splitAt(g, ha.seg, ha.at);
    final hb = _nearestSeg(g, b);
    if (hb == null) return direct;
    final nb = _splitAt(g, hb.seg, hb.at);
    final start = g.nodes.length;
    g.nodes.addAll([a, b]);
    final adj = [for (var i = 0; i < g.nodes.length; i++) <(int, double)>[]];
    void join(int x, int y, double w) {
      adj[x].add((y, w));
      adj[y].add((x, w));
    }

    for (final s in g.segs) {
      join(s.a, s.b, distanceKm(g.nodes[s.a], g.nodes[s.b]));
    }
    for (final (x, y) in g.links) {
      join(x, y, distanceKm(g.nodes[x], g.nodes[y]) * _offRoad);
    }
    join(start, na, ha.km * _offRoad);
    join(start + 1, nb, hb.km * _offRoad);
    final n = g.nodes.length;
    final dist = List<double>.filled(n, double.infinity);
    final prev = List<int>.filled(n, -1);
    final done = List<bool>.filled(n, false);
    dist[start] = 0;
    for (;;) {
      var u = -1;
      for (var i = 0; i < n; i++) {
        if (!done[i] && dist[i] < double.infinity && (u < 0 || dist[i] < dist[u])) u = i;
      }
      if (u < 0 || u == start + 1) break;
      done[u] = true;
      for (final (to, w) in adj[u]) {
        if (dist[u] + w < dist[to]) {
          dist[to] = dist[u] + w;
          prev[to] = u;
        }
      }
    }
    if (dist[start + 1].isInfinite) return direct;
    final out = <LatLng>[];
    for (var u = start + 1; u >= 0; u = prev[u]) {
      out.add(g.nodes[u]);
    }
    final path = out.reversed.toList();
    // 길을 타느라 곧장 가는 것의 _maxDetour 배를 넘게 돌아야 하면 곧장 갑니다.
    var real = 0.0;
    for (var i = 1; i < path.length; i++) {
      real += distanceKm(path[i - 1], path[i]);
    }
    return real > straight * _maxDetour ? direct : path;
  }
}

final _roadNets = Expando<RoadNetwork>();

/// 내용(content)마다 한 번만 만드는 큰길 그래프.
RoadNetwork roadNetworkOf(RouteContent content) => _roadNets[content] ??= RoadNetwork(content.coastline, [for (final r in content.roads) r.points]);

const _pieceKm = 0.5; // 겹침을 볼 때 길을 이 길이 안팎의 짧은 조각으로 쪼갭니다.
const _nearKm = 0.1; // 앞서 지난 길 위(오차 0.1km 안)에 있어야 같은 길을 다시 지나는 것으로 봅니다(웹과 같게).

typedef PathRun = ({List<LatLng> pts, bool overlap});

double _distToLine(LatLng p, List<LatLng> line) {
  var best = double.infinity;
  for (var i = 0; i + 1 < line.length; i++) {
    final d = _nearestOnSegment(p, line[i], line[i + 1]).km;
    if (d < best) best = d;
  }
  return best;
}

List<(LatLng, LatLng)> _pieces(List<LatLng> line) {
  final out = <(LatLng, LatLng)>[];
  for (var i = 0; i + 1 < line.length; i++) {
    final a = line[i], b = line[i + 1];
    final n = math.max(1, (distanceKm(a, b) / _pieceKm).ceil());
    for (var k = 0; k < n; k++) {
      final f0 = k / n, f1 = (k + 1) / n;
      out.add((
        (lat: a.lat + (b.lat - a.lat) * f0, lng: a.lng + (b.lng - a.lng) * f0),
        (lat: a.lat + (b.lat - a.lat) * f1, lng: a.lng + (b.lng - a.lng) * f1),
      ));
    }
  }
  return out;
}

/// 구간을 순서대로 보며 앞서 지난 길과 겹치는 부분(왕복·되돌아오기)을 따로 나눕니다. 웹 roadRoute.ts 의 markOverlaps 와 같은 규칙.
/// eligible[i] 가 false 인 구간(배·한라산 걷기)은 겹침을 따지지 않고 한 덩이로 돌려줍니다.
List<List<PathRun>> markOverlaps(List<List<LatLng>> paths, [List<bool>? eligible]) {
  final ok = eligible ?? [for (final _ in paths) true];
  return [
    for (var idx = 0; idx < paths.length; idx++)
      () {
        final path = paths[idx];
        if (!ok[idx]) return <PathRun>[(pts: path, overlap: false)];
        final before = [for (var j = 0; j < idx; j++) if (ok[j]) paths[j]];
        final runs = <({List<LatLng> pts, bool overlap})>[];
        for (final (a, b) in _pieces(path)) {
          final mid = (lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2);
          final overlap = before.any((line) => _distToLine(mid, line) < _nearKm);
          if (runs.isNotEmpty && runs.last.overlap == overlap) {
            runs.last.pts.add(b);
          } else {
            runs.add((pts: [a, b], overlap: overlap));
          }
        }
        return runs.isEmpty ? <PathRun>[(pts: path, overlap: false)] : runs;
      }(),
  ];
}

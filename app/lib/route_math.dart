// 동선 짜기 계산(화면 없이 테스트하는 순수 함수). 웹 web/src/lib/route.ts 를 그대로 옮겼습니다.
// 두 쪽 결과가 달라지지 않게, 고칠 때는 둘을 함께 고칩니다.

import 'dart:convert' show jsonDecode;
import 'dart:math' as math;
import 'dart:ui' show Offset, Size;

import 'models/content.dart';
import 'models/route_content.dart';

/// 두 지점 사이의 직선 거리(km). 지구를 공으로 보고 계산합니다(하버사인 공식).
double distanceKm(LatLng a, LatLng b) {
  const r = 6371.0;
  double rad(double d) => d * math.pi / 180;
  final dLat = rad(b.lat - a.lat);
  final dLng = rad(b.lng - a.lng);
  final h = math.pow(math.sin(dLat / 2), 2) + math.cos(rad(a.lat)) * math.cos(rad(b.lat)) * math.pow(math.sin(dLng / 2), 2);
  return 2 * r * math.asin(math.sqrt(h));
}

/// 출발점에서 [points] 를 [order] 순서로 도는 총거리(km). [end] 가 있으면 돌아오는 길도 더합니다.
double tourLength(LatLng? start, List<LatLng> points, List<int> order, [LatLng? end, double Function(LatLng, LatLng) dist = distanceKm]) {
  var total = 0.0;
  var prev = start;
  for (final i in order) {
    if (prev != null) total += dist(prev, points[i]);
    prev = points[i];
  }
  if (end != null && prev != null) total += dist(prev, end);
  return total;
}

List<List<int>> _permutations(int n) {
  if (n == 0) return [[]];
  final out = <List<int>>[];
  for (final rest in _permutations(n - 1)) {
    for (var i = 0; i <= rest.length; i++) {
      out.add([...rest.sublist(0, i), n - 1, ...rest.sublist(i)]);
    }
  }
  return out;
}

/// 가장 짧은 방문 순서. 8곳 이하면 모든 순서를 따지고, 더 많으면 "가까운 곳부터 + 2-opt 다듬기".
List<int> bestOrder(LatLng? start, List<LatLng> points, [LatLng? end, double Function(LatLng, LatLng) dist = distanceKm]) {
  final n = points.length;
  if (n <= 1) return List.generate(n, (i) => i);
  if (n <= 8) {
    var best = <int>[];
    var bestLen = double.infinity;
    for (final p in _permutations(n)) {
      final len = tourLength(start, points, p, end, dist);
      if (len < bestLen) {
        best = p;
        bestLen = len;
      }
    }
    return best;
  }
  final left = {for (var i = 0; i < n; i++) i};
  final order = <int>[];
  var cur = start ?? points[0];
  if (start == null) {
    order.add(0);
    left.remove(0);
  }
  while (left.isNotEmpty) {
    var pick = -1;
    var d = double.infinity;
    for (final i in left) {
      final di = dist(cur, points[i]);
      if (di < d) {
        pick = i;
        d = di;
      }
    }
    order.add(pick);
    left.remove(pick);
    cur = points[pick];
  }
  var improved = true;
  while (improved) {
    improved = false;
    for (var i = 0; i < n - 1; i++) {
      for (var k = i + 1; k < n; k++) {
        final next = [...order.sublist(0, i), ...order.sublist(i, k + 1).reversed, ...order.sublist(k + 1)];
        if (tourLength(start, points, next, end, dist) + 1e-9 < tourLength(start, points, order, end, dist)) {
          order.setAll(0, next);
          improved = true;
        }
      }
    }
  }
  return order;
}

/// 이동 시간(분): 길은 직선보다 1.3배 돌아간다고 보고, 수단별 시속(kmh)으로 나눕니다.
int moveMinutes(double km, int kmh) => (km * 1.3 / kmh * 60).round();

/// 위경도를 지도 그림(width × height)의 x, y 로.
({double x, double y}) project(LatLng p, Bounds b, double width, double height) => (
      x: (p.lng - b.minLng) / (b.maxLng - b.minLng) * width,
      y: (b.maxLat - p.lat) / (b.maxLat - b.minLat) * height,
    );

/// 한 구간. [ferryMin] · [hikeMin] 은 그 안의 배 시간 · 산을 걷는 시간, [via] 는 지도에 그릴 항구·들머리.
typedef Leg = ({int minutes, double km, String move, int ferryMin, int hikeMin, LatLng? via});

/// 두 곳 사이의 이동. 우도가 끼면 성산항까지 차 + 배, 백록담이 끼면 들머리까지 + 오르기(내려오기).
Leg legBetween(RouteSpotStop a, RouteSpotStop b, RouteContent c, String move) {
  final kmh = c.moveKmh[move] ?? 45;
  if (a.hike != b.hike) {
    final other = a.hike ? b : a;
    final drive = legBetween(other, (at: c.hikeTrail.trailhead, ferry: false, hike: false), c, move);
    final walk = b.hike ? c.hikeTrail.upMinutes : c.hikeTrail.downMinutes;
    return (minutes: drive.minutes + walk, km: drive.km, move: move, ferryMin: drive.ferryMin, hikeMin: walk, via: c.hikeTrail.trailhead);
  }
  if (a.hike && b.hike) return (minutes: 0, km: 0, move: move, ferryMin: 0, hikeMin: 0, via: null);
  if (a.ferry == b.ferry) {
    if (a.ferry) return (minutes: 0, km: 0, move: move, ferryMin: 0, hikeMin: 0, via: null);
    final km = distanceKm(a.at, b.at);
    return (minutes: moveMinutes(km, kmh), km: km, move: move, ferryMin: 0, hikeMin: 0, via: null);
  }
  final land = a.ferry ? b.at : a.at;
  final km = distanceKm(land, c.ferry.port);
  final boat = c.ferry.sailMinutes + c.ferry.waitMinutes;
  return (minutes: moveMinutes(km, kmh) + boat, km: km, move: move, ferryMin: boat, hikeMin: 0, via: c.ferry.port);
}

/// 구간 계산에 쓰는 지점(명소 또는 공항).
typedef RouteSpotStop = ({LatLng at, bool ferry, bool hike});

RouteSpotStop stopOf(RouteSpot s) => (at: s.at, ferry: s.ferry, hike: s.hike);

/// 전체 이동 시간을 수단별로 나눕니다(car · walk · bike · hike · ferry).
Map<String, int> splitMinutes(List<Leg> legs) {
  final out = {'car': 0, 'walk': 0, 'bike': 0, 'bus': 0, 'hike': 0, 'ferry': 0};
  for (final l in legs) {
    out['hike'] = out['hike']! + l.hikeMin;
    out['ferry'] = out['ferry']! + l.ferryMin;
    out[l.move] = (out[l.move] ?? 0) + l.minutes - l.hikeMin - l.ferryMin;
  }
  return out;
}

/// 주제에 맞는 이동 수단: 올레길은 걷기, 자전거 섬 일주는 자전거, 나머지는 차.
String moveOf(String? topic) => switch (topic) {
      '올레길' => 'walk',
      '자전거 섬 일주' => 'bike',
      _ => 'car',
    };

/// 지도에 그릴 길(섬을 도는 길이 있는 주제만).
String? trailOf(String? topic) => switch (topic) {
      '올레길' => 'olle',
      '자전거 섬 일주' => 'bike',
      _ => null,
    };

// 주제마다 숨길 큰길(일주도로는 roads 에 없고 따로 그려서 늘 남습니다). 웹 routeTheme.ts 의 HIDE_ROADS 와 같게.
// 한라산 등반은 산을 가로지르는 1100도로·5·16도로만, 올레길·자전거는 해안을 도니까 큰길을 모두 숨깁니다.
const _hideRoads = <String, List<String>?>{'한라산 등반': ['평화로', '번영로', '비자림로', '산록도로'], '올레길': null, '자전거 섬 일주': null};

/// 지도에 그릴 큰길: 주제에 따라 몇 개를 숨깁니다(null 이면 모두 숨김).
List<T> roadsFor<T extends ({String name, List<LatLng> points})>(String? topic, List<T> roads) {
  if (topic == null || !_hideRoads.containsKey(topic)) return roads;
  final hide = _hideRoads[topic];
  return hide == null ? [] : roads.where((r) => !hide.contains(r.name)).toList();
}

/// 지도에 그릴 명소. 주제를 골랐으면 그 주제의 장소만(이미 고른 곳은 남김), 평소엔 숨김(extra) 빼고.
List<RouteSpot> shownSpots(List<RouteSpot> all, List<String> focus, List<String> picked) {
  if (focus.isNotEmpty) return all.where((s) => focus.contains(s.id) || picked.contains(s.id)).toList();
  return all.where((s) => !s.extra || picked.contains(s.id)).toList();
}

/// 한 권역의 관광지(지도 점 순서 그대로).
List<RouteSpot> spotsInRegion(List<RouteSpot> all, String region) => all.where((s) => s.region == region).toList();

/// 권역 소개: 홈 자료의 권역 소개(legend)에서 찾습니다. 지도는 "city", 소개는 "north" 라 이름이 달라 이어 줍니다.
/// 소개가 없는 권역(한라산)은 null.
LegendGroup? regionIntro(List<LegendGroup> legend, String region) {
  final id = region == 'city' ? 'north' : region;
  for (final g in legend) {
    if (g.id == id) return g;
  }
  return null;
}

/// 도장을 찍으려면 이만큼(ms) 꾹 눌러야 합니다. 웹 STAMP_HOLD_MS 와 같은 값.
const stampHoldMs = 1200; // 2초는 길고 1초는 스크롤하다 실수로 찍히기 쉬워 그 사이로

/// 누른 지 [elapsedMs] 지났을 때 채워진 정도(0~1).
double holdRatio(int elapsedMs, [int ms = stampHoldMs]) => ms <= 0 ? 1 : (elapsedMs / ms).clamp(0.0, 1.0);

/// 찍은 칸을 지도에 칠할 선: 그 도장에서 다음 도장까지(우도 1-1 은 섬을 도는 고리). 모르는 칸은 빈 목록.
List<LatLng> stampPath(RouteTrail t, String id) {
  if (t.loopLabel?.label == id) return t.loop;
  final i = t.marks.indexWhere((m) => m.label == id);
  return i < 0 ? const [] : [t.marks[i].at, t.marks[(i + 1) % t.marks.length].at];
}

/// 지도 번호 밑에 작게 붙이는 장소 줄임말: 괄호 안은 빼고, 한글 이름은 앞 3글자, 그 밖의 언어는 첫 낱말.
String shortPlace(String name) {
  final base = name.replaceAll(RegExp(r'\(.*?\)'), '').trim();
  if (RegExp(r'[가-힣]').hasMatch(base)) return String.fromCharCodes(base.runes.take(3));
  return base.split(RegExp(r'\s+')).first;
}

/// 지도 글씨: 출발→도착 줄임말 한 줄. 출발=도착(우도 1-1코스)이면 이름 하나만.
String legCaption(String from, String to) {
  final a = shortPlace(from), b = shortPlace(to);
  return a == b ? a : '$a→$b';
}

/// 도장 칸: 도장과 도장 사이(올레는 코스 하나, 자전거는 인증센터 사이 한 구간).
/// id 는 시작 도장의 번호(올레 "1"…"21", "1-1" / 자전거 "①"…"⑩"). 마지막 칸은 첫 도장으로 돌아옵니다.
typedef StampCell = ({String id, String label, String from, String to, double km, double lo, double hi, int level});

List<StampCell> stampCells(String key, RouteTrail trail) {
  final marks = trail.marks;
  final cells = <StampCell>[
    for (var i = 0; i < marks.length && i < trail.legs.length; i++)
      (
        id: marks[i].label,
        label: key == 'olle' ? '${marks[i].label}코스' : '${marks[i].label}→${marks[(i + 1) % marks.length].label}',
        from: marks[i].name,
        to: marks[(i + 1) % marks.length].name,
        km: trail.legs[i].km,
        lo: trail.legs[i].lo,
        hi: trail.legs[i].hi,
        level: trail.legs[i].level,
      ),
  ];
  // 우도 1-1코스: 섬을 한 바퀴 도는 길이라 시작과 끝이 같습니다.
  final m = trail.loopLabel, l = trail.loopLeg;
  if (m != null && l != null) {
    cells.add((id: m.label, label: '${m.label}코스', from: m.name, to: m.name, km: l.km, lo: l.lo, hi: l.hi, level: l.level));
  }
  return cells;
}

/// 찍은 칸으로 본 전체 진행. 출발 위치가 사람마다 달라 순서와 상관없이 찍은 칸만 더합니다.
/// percent 는 거리 기준(0~100 정수).
typedef StampProgress = ({
  int count,
  int total,
  double doneKm,
  double totalKm,
  int percent,
  double doneLo,
  double doneHi,
  double leftLo,
  double leftHi,
});

double _round1(double n) => (n * 10).roundToDouble() / 10;

StampProgress stampProgress(List<StampCell> cells, List<String> done) {
  double sum(Iterable<StampCell> cs, double Function(StampCell) f) => _round1(cs.fold(0.0, (s, c) => s + f(c)));
  final on = cells.where((c) => done.contains(c.id));
  final off = cells.where((c) => !done.contains(c.id));
  final doneKm = sum(on, (c) => c.km);
  final totalKm = sum(cells, (c) => c.km);
  return (
    count: on.length,
    total: cells.length,
    doneKm: doneKm,
    totalKm: totalKm,
    percent: totalKm > 0 ? (doneKm / totalKm * 100).round() : 0,
    doneLo: sum(on, (c) => c.lo),
    doneHi: sum(on, (c) => c.hi),
    leftLo: sum(off, (c) => c.lo),
    leftHi: sum(off, (c) => c.hi),
  );
}

/// 찍었으면 지우고, 안 찍었으면 찍습니다.
List<String> toggleStamp(List<String> done, String id) =>
    done.contains(id) ? done.where((x) => x != id).toList() : [...done, id];

/// 저장해 둔 글자를 읽습니다. 깨졌거나 모르는 칸이면 버립니다(앱이 죽지 않게).
List<String> parseStamps(String? raw, List<String> ids) {
  if (raw == null || raw.isEmpty) return [];
  try {
    final v = jsonDecode(raw);
    if (v is! List) return [];
    return v.whereType<String>().where(ids.contains).toSet().toList();
  } catch (_) {
    return [];
  }
}

/// 권역을 골랐을 때 지도에서의 모양: 고른 권역은 솟아오르고(raised), 나머지는 흐리게(dim).
enum RegionLook { normal, raised, dim }

RegionLook regionLook(String? selected, String id) =>
    selected == null ? RegionLook.normal : (selected == id ? RegionLook.raised : RegionLook.dim);

/// 지도를 누른 자리(화면 픽셀)가 어느 권역 안인지. 권역 모양(regionShape)이 있으면 그 다각형 안인지로 봅니다.
/// 모양이 없으면 권역 색 타원으로: 여러 권역이 겹치면 타원 중심에 더 가까운 권역.
/// 권역 색의 크기는 자료 지도(mapW 픽셀) 기준이라, 화면 지도 너비 / mapW 만큼 늘려 맞춥니다.
String? regionAtPoint(RouteContent c, Size size, Offset at) {
  if (c.regionShape.isNotEmpty) {
    List<({double x, double y})> px(List<LatLng> pts) => [for (final p in pts) project(p, c.bounds, size.width, size.height)];
    // 바다를 누르면 권역이 아닙니다(권역 모양은 바다 쪽으로 넉넉히 늘려 두었기 때문).
    if (!_inside(px(c.coastline), at)) return null;
    for (final e in c.regionShape.entries) {
      if (_inside(px(e.value), at)) return e.key;
    }
    return null;
  }
  final scale = size.width / c.mapW;
  String? best;
  var bestD = 1.0;
  for (final e in c.regionGlow.entries) {
    final p = project(e.value.center, c.bounds, size.width, size.height);
    final dx = (at.dx - p.x) / (e.value.rx * scale);
    final dy = (at.dy - p.y) / (e.value.ry * scale);
    final d = dx * dx + dy * dy;
    if (d <= bestD) {
      bestD = d;
      best = e.key;
    }
  }
  return best;
}

/// 점이 다각형 안인지: 점에서 오른쪽으로 그은 선이 변을 홀수 번 지나면 안쪽.
bool _inside(List<({double x, double y})> pts, Offset at) {
  var inside = false;
  for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    final a = pts[i], b = pts[j];
    if ((a.y > at.dy) != (b.y > at.dy) && at.dx < (b.x - a.x) * (at.dy - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/// 지도 위 아이콘이 서로 겹치지 않게 살짝 밀어 냅니다(화면에 그릴 자리만 바꾸고, 거리 계산은 실제 위치 그대로).
/// 두 점이 minDist 보다 가까우면 모자란 만큼 서로 반씩 반대쪽으로 밀기를 몇 번 되풀이합니다. 웹 spreadApart 와 같은 방법.
/// box 를 주면 밀린 아이콘이 그 네모(가장자리에서 minDist/2 안쪽) 밖으로 나가지 않게 합니다.
List<({double x, double y})> spreadApart(List<({double x, double y})> points, double minDist, {Size? box, int rounds = 40}) {
  final xs = [for (final p in points) p.x];
  final ys = [for (final p in points) p.y];
  for (var r = 0; r < rounds; r++) {
    var moved = false;
    for (var i = 0; i < xs.length; i++) {
      for (var j = i + 1; j < xs.length; j++) {
        var dx = xs[j] - xs[i];
        var dy = ys[j] - ys[i];
        var d = math.sqrt(dx * dx + dy * dy);
        if (d >= minDist) continue;
        // 같은 자리면 방향이 없으니 가로로 벌립니다.
        if (d < 0.01) {
          dx = 1;
          dy = 0;
          d = 1;
        }
        final push = (minDist - d) / 2;
        xs[i] -= dx / d * push;
        ys[i] -= dy / d * push;
        xs[j] += dx / d * push;
        ys[j] += dy / d * push;
        moved = true;
      }
    }
    if (box != null) {
      final pad = minDist / 2;
      for (var i = 0; i < xs.length; i++) {
        xs[i] = xs[i].clamp(pad, box.width - pad);
        ys[i] = ys[i].clamp(pad, box.height - pad);
      }
    }
    if (!moved) break;
  }
  return [for (var i = 0; i < xs.length; i++) (x: xs[i], y: ys[i])];
}

/// 길의 진행 방향을 보여 줄 화살표 자리: 이웃한 두 점의 한가운데와 그 방향(라디안, 오른쪽 0 · 아래 +). 웹 legArrows 와 같은 계산.
/// [closed] 면 마지막 점 → 첫 점 구간도 넣습니다(섬 한 바퀴). 같은 자리 두 점은 방향이 없어 뺍니다.
List<({double x, double y, double angle})> legArrows(List<({double x, double y})> points, {required bool closed}) {
  final n = points.length;
  final out = <({double x, double y, double angle})>[];
  for (var i = 0; i < (closed ? n : n - 1); i++) {
    final a = points[i];
    final b = points[(i + 1) % n];
    if (a.x == b.x && a.y == b.y) continue;
    out.add((x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, angle: math.atan2(b.y - a.y, b.x - a.x)));
  }
  return out;
}

/// QR 길 안내가 있는 주제 → 웹 화면 주소(/trail/길). 웹 lib/trailGuide.ts 의 TOPIC_GUIDE 와 같은 짝.
/// 웹 화면이 휴대폰 언어로 자동으로 열리므로, 앱은 주소만 만들어 브라우저로 엽니다. 다른 주제는 null.
String? trailGuideUrl(String webUrl, String? topic) {
  const keys = {'한라산 등반': 'hallasan', '올레길': 'olle', '자전거 섬 일주': 'bike'};
  final key = keys[topic];
  return key == null ? null : '$webUrl/trail/$key';
}

/// 동선 순서(구간)마다 색을 바꿉니다. 색 번호(0부터), 구간이 하나뿐이면 0(기본색). 웹 route.ts 의 legColorIndex 와 같게.
const legColors = 10;
int legColorIndex(int leg, int totalLegs) => totalLegs >= 2 ? leg % legColors : 0;

/// 점들을 가는 방향의 오른쪽으로 d 만큼 옮긴 점들(화면 좌표). 같은 길을 다시 지나는 점선을 실선 곁에 나란히 그리려고. 웹 route.ts 의 offsetRight 와 같게.
List<Offset> offsetRight(List<Offset> points, double d) {
  Offset unit(Offset a, Offset b) {
    final len = (b - a).distance;
    return len == 0 ? Offset.zero : (b - a) / len;
  }

  return [
    for (var i = 0; i < points.length; i++)
      () {
        final before = i > 0 ? unit(points[i - 1], points[i]) : null;
        final after = i + 1 < points.length ? unit(points[i], points[i + 1]) : null;
        final dir = before != null && after != null ? before + after : (before ?? after ?? Offset.zero);
        final len = dir.distance == 0 ? 1.0 : dir.distance;
        return Offset(points[i].dx - dir.dy / len * d, points[i].dy + dir.dx / len * d);
      }(),
  ];
}

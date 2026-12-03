// 동선 짜기 지도 자료(GET /content/route). 웹 routeData.ts · routeTheme.ts 와 같은 자료입니다.

typedef LatLng = ({double lat, double lng});
typedef Bounds = ({double minLat, double maxLat, double minLng, double maxLng});

LatLng _pt(Object? j) {
  final m = j as Map<String, dynamic>;
  return (lat: (m['lat'] as num).toDouble(), lng: (m['lng'] as num).toDouble());
}

Bounds _box(Object? j) {
  final m = j as Map<String, dynamic>;
  double v(String k) => (m[k] as num).toDouble();
  return (minLat: v('minLat'), maxLat: v('maxLat'), minLng: v('minLng'), maxLng: v('maxLng'));
}

/// 지도 위 명소 한 곳. [ferry] 는 배로만 가는 섬(우도), [hike] 는 걸어서만 가는 곳(백록담),
/// [extra] 는 평소엔 숨기고 주제를 골랐을 때만 보이는 곳.
class RouteSpot {
  final String id;
  final String name;
  final String region;
  final String emoji;
  final LatLng at;
  final bool ferry;
  final bool hike;
  final bool extra;

  const RouteSpot({
    required this.id,
    required this.name,
    required this.region,
    required this.emoji,
    required this.at,
    this.ferry = false,
    this.hike = false,
    this.extra = false,
  });

  factory RouteSpot.fromJson(Map<String, dynamic> j) => RouteSpot(
        id: j['id'] as String,
        name: j['name'] as String,
        region: j['region'] as String,
        emoji: (j['emoji'] ?? '📍') as String,
        at: _pt(j),
        ferry: j['ferry'] == true,
        hike: j['hike'] == true,
        extra: j['extra'] == true,
      );
}

/// 섬을 도는 길(올레길·자전거길). 웹처럼 번호 지점(marks)을 차례로 잇고,
/// 우도처럼 따로 도는 작은 고리(loop)와 그 번호(loopLabel)는 있을 때만 더 그립니다.
class RouteTrail {
  final String name;
  final List<({String label, LatLng at})> marks;
  final List<LatLng> loop;
  final ({String label, LatLng at})? loopLabel;

  const RouteTrail({required this.name, required this.marks, this.loop = const [], this.loopLabel});

  /// 지도에 번호를 붙일 지점 모두(고리 번호 포함).
  List<({String label, LatLng at})> get labels => [...marks, ?loopLabel];

  factory RouteTrail.fromJson(Map<String, dynamic> j) {
    ({String label, LatLng at}) mark(Object? m) => (label: (m as Map<String, dynamic>)['label'] as String, at: _pt(m));
    return RouteTrail(
      name: j['name'] as String,
      marks: (j['marks'] as List).map(mark).toList(),
      loop: j['loop'] is List ? (j['loop'] as List).map(_pt).toList() : const [],
      loopLabel: j['loopLabel'] == null ? null : mark(j['loopLabel']),
    );
  }
}

class RouteContent {
  final Map<String, dynamic> copy;
  final Bounds bounds;
  final List<LatLng> coastline;
  final List<({String id, String name, Bounds box})> regions;
  final List<({String name, List<LatLng> points})> roads;
  final Map<String, RouteTrail> trails;
  final ({String name, LatLng at}) airport;
  final ({LatLng port, int sailMinutes, int waitMinutes}) ferry;
  final ({LatLng trailhead, int upMinutes, int downMinutes}) hikeTrail;
  final List<RouteSpot> spots;
  final Map<String, int> moveKmh;
  final List<({String emoji, String title, List<String> items, String? note})> themeGroups;
  final Map<String, List<String>> topicSpots;
  final Map<String, String> topicHints;

  const RouteContent({
    required this.copy,
    required this.bounds,
    required this.coastline,
    required this.regions,
    required this.roads,
    required this.trails,
    required this.airport,
    required this.ferry,
    required this.hikeTrail,
    required this.spots,
    required this.moveKmh,
    required this.themeGroups,
    required this.topicSpots,
    required this.topicHints,
  });

  /// 문구 하나(중첩 키는 "moveLabel.car"). 없으면 빈 글.
  String text(String key) {
    Object? v = copy;
    for (final k in key.split('.')) {
      v = v is Map ? v[k] : null;
    }
    return (v ?? '').toString();
  }

  factory RouteContent.fromJson(Map<String, dynamic> j) {
    final ferry = j['ferry'] as Map<String, dynamic>;
    final hike = j['hikeTrail'] as Map<String, dynamic>;
    final airport = j['airport'] as Map<String, dynamic>;
    return RouteContent(
      copy: j['copy'] as Map<String, dynamic>,
      bounds: _box(j['bounds']),
      coastline: (j['coastline'] as List).map(_pt).toList(),
      regions: [
        for (final r in j['regions'] as List)
          (id: (r as Map<String, dynamic>)['id'] as String, name: r['name'] as String, box: _box(r['box'])),
      ],
      roads: [
        for (final r in j['roads'] as List)
          (name: (r as Map<String, dynamic>)['name'] as String, points: (r['points'] as List).map(_pt).toList()),
      ],
      trails: {
        for (final e in (j['trails'] as Map<String, dynamic>).entries) e.key: RouteTrail.fromJson(e.value as Map<String, dynamic>),
      },
      airport: (name: airport['name'] as String, at: _pt(airport)),
      ferry: (
        port: _pt(ferry['port']),
        sailMinutes: (ferry['sailMinutes'] as num).toInt(),
        waitMinutes: (ferry['waitMinutes'] as num).toInt(),
      ),
      hikeTrail: (
        trailhead: _pt(hike['trailhead']),
        upMinutes: (hike['upMinutes'] as num).toInt(),
        downMinutes: (hike['downMinutes'] as num).toInt(),
      ),
      spots: (j['spots'] as List).map((e) => RouteSpot.fromJson(e as Map<String, dynamic>)).toList(),
      moveKmh: {for (final e in (j['moveKmh'] as Map<String, dynamic>).entries) e.key: (e.value as num).toInt()},
      themeGroups: [
        for (final g in j['themeGroups'] as List)
          (
            emoji: (g as Map<String, dynamic>)['emoji'] as String,
            title: g['title'] as String,
            items: [for (final i in g['items'] as List) (i as Map<String, dynamic>)['name'] as String],
            note: g['note'] as String?,
          ),
      ],
      topicSpots: {
        for (final e in (j['topicSpots'] as Map<String, dynamic>).entries) e.key: (e.value as List).cast<String>(),
      },
      topicHints: {for (final e in (j['topicHints'] as Map<String, dynamic>).entries) e.key: e.value as String},
    );
  }
}

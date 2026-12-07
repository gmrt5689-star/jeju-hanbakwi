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
  final String? icon; // 이모티콘 대신 쓰는 그림(assets/ 아래 경로). 없으면 emoji
  final LatLng at;
  final bool ferry;
  final bool hike;
  final bool extra;

  const RouteSpot({
    required this.id,
    required this.name,
    required this.region,
    required this.emoji,
    this.icon,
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
        icon: j['icon'] as String?,
        at: _pt(j),
        ferry: j['ferry'] == true,
        hike: j['hike'] == true,
        extra: j['extra'] == true,
      );
}

/// 섬을 도는 길(올레길·자전거길). 웹처럼 번호 지점(marks)을 차례로 잇고,
/// 우도처럼 따로 도는 작은 고리(loop)와 그 번호(loopLabel)는 있을 때만 더 그립니다.
/// 길 위의 번호 점(올레 n코스 시작점, 자전거길 인증센터).
typedef TrailMark = ({String label, String name, LatLng at});

/// 한 구간(marks[i] → 다음 점)의 길이와 보통 걸리는 시간(시간, 짧게~길게).
/// level: 난이도 1 쉬움 · 2 보통 · 3 어려움(올레는 제주올레 공식 ★ 개수, 자전거는 대략값), 없으면 0.
typedef TrailLeg = ({double km, double lo, double hi, int level});

class RouteTrail {
  final String name;
  final List<TrailMark> marks;
  final List<LatLng> loop;
  final TrailMark? loopLabel;
  final List<TrailLeg> legs;
  final TrailLeg? loopLeg; // 올레 우도 1-1코스(본섬 한 바퀴와 따로)
  final String legsNote;

  const RouteTrail({
    required this.name,
    required this.marks,
    this.loop = const [],
    this.loopLabel,
    this.legs = const [],
    this.loopLeg,
    this.legsNote = '',
  });

  /// 지도에 번호를 붙일 지점 모두(고리 번호 포함).
  List<TrailMark> get labels => [...marks, ?loopLabel];

  factory RouteTrail.fromJson(Map<String, dynamic> j) {
    TrailMark mark(Object? m) {
      final o = m as Map<String, dynamic>;
      return (label: o['label'] as String, name: (o['name'] ?? '') as String, at: _pt(o));
    }

    TrailLeg leg(Object? l) {
      final o = l as Map<String, dynamic>;
      final h = o['hours'] as List;
      return (km: (o['km'] as num).toDouble(), lo: (h[0] as num).toDouble(), hi: (h[1] as num).toDouble(), level: (o['level'] as num?)?.toInt() ?? 0);
    }

    return RouteTrail(
      name: j['name'] as String,
      marks: (j['marks'] as List).map(mark).toList(),
      loop: j['loop'] is List ? (j['loop'] as List).map(_pt).toList() : const [],
      loopLabel: j['loopLabel'] == null ? null : mark(j['loopLabel']),
      legs: j['legs'] is List ? (j['legs'] as List).map(leg).toList() : const [],
      loopLeg: j['loopLeg'] == null ? null : leg(j['loopLeg']),
      legsNote: (j['legsNote'] ?? '') as String,
    );
  }
}

typedef RegionGlow = ({LatLng center, double rx, double ry, LatLng label});

class RouteContent {
  final Map<String, dynamic> copy;
  final Bounds bounds;
  final List<LatLng> coastline;
  final List<({String id, String name, Bounds box})> regions;
  /// 권역 색을 칠할 자리: 중심·가로/세로 반지름(mapW·mapH 기준 픽셀)·이름 자리.
  final Map<String, RegionGlow> regionGlow;
  /// 권역 모양: 경계선을 따라 그린 다각형(섬 해안선으로 잘라 칠합니다).
  final Map<String, List<LatLng>> regionShape;
  final double mapW;
  final double mapH;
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
    this.regionGlow = const {},
    this.regionShape = const {},
    this.mapW = 1000,
    this.mapH = 560,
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
      regionGlow: {
        for (final e in ((j['regionGlow'] ?? const {}) as Map<String, dynamic>).entries)
          e.key: (
            center: _pt((e.value as Map<String, dynamic>)['center']),
            rx: (e.value['rx'] as num).toDouble(),
            ry: (e.value['ry'] as num).toDouble(),
            label: _pt(e.value['label']),
          ),
      },
      regionShape: {
        for (final e in ((j['regionShape'] ?? const {}) as Map<String, dynamic>).entries)
          e.key: (e.value as List).map(_pt).toList(),
      },
      mapW: ((j['mapSize'] as Map<String, dynamic>?)?['w'] as num? ?? 1000).toDouble(),
      mapH: ((j['mapSize'] as Map<String, dynamic>?)?['h'] as num? ?? 560).toDouble(),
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

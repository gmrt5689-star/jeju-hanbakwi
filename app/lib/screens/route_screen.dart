import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/content_controllers.dart';
import '../models/content.dart';
import '../models/route_content.dart';
import '../route_math.dart';
import '../theme.dart';
import '../widgets/state_views.dart';

/// 동선 짜기: 지도에서 명소를 누른 순서대로 길을 긋고, 이동 시간을 보여 줍니다(웹 /route 와 같은 규칙).
/// 상태와 계산은 [RouteController] 와 route_math.dart 가 하고, 이 화면은 그리기만 합니다.
class RouteScreen extends StatefulWidget {
  const RouteScreen({super.key});

  static Future<void> open(BuildContext context) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const RouteScreen()));

  @override
  State<RouteScreen> createState() => _RouteScreenState();
}

class _RouteScreenState extends State<RouteScreen> {
  RouteController? _controller;
  HomeContentController? _intro; // 권역 소개 글(홈 자료). 못 받으면 소개만 빠집니다.

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _controller ??= RouteController(api: AppScope.of(context).api)..load();
    _intro ??= HomeContentController(api: AppScope.of(context).api)..load();
  }

  @override
  void dispose() {
    _controller?.dispose();
    _intro?.dispose();
    super.dispose();
  }

  /// 다시 시도: 지도 자료와 함께, 못 받았던 권역 소개도 다시 받습니다.
  void _retry() {
    _controller!.load();
    if (_intro!.content == null) _intro!.load();
  }

  @override
  Widget build(BuildContext context) {
    final c = _controller!;
    return Scaffold(
      appBar: AppBar(title: Text(c.content?.text('title') ?? '동선 짜기')),
      body: ListenableBuilder(
        listenable: c,
        builder: (context, _) {
          if (c.loading) return const LoadingView();
          if (c.error != null) return ErrorView(message: c.error!, onRetry: _retry);
          final content = c.content!;
          return CenteredBody(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text(content.text('intro'), style: const TextStyle(color: AppColors.muted)),
                const SizedBox(height: 12),
                RouteMap(controller: c),
                const SizedBox(height: 8),
                _Options(controller: c),
                _Summary(controller: c),
                const SizedBox(height: 16),
                ListenableBuilder(
                  listenable: _intro!,
                  builder: (context, _) => _Regions(controller: c, legend: _intro!.content?.legend ?? const []),
                ),
                const SizedBox(height: 16),
                _Themes(controller: c),
                const SizedBox(height: 12),
                Text(content.text('note'), style: const TextStyle(fontSize: 12, color: AppColors.muted)),
              ],
            ),
          );
        },
      ),
    );
  }
}

/// 지도: 해안선·권역·(주제의) 길·명소 점·고른 길. 점을 누르면 고르기/빼기.
/// 홈에서는 미리 보기로 쓰고, [onTap] 을 주면 점을 고르지 않고 그 동작(동선 짜기 열기)을 합니다.
class RouteMap extends StatelessWidget {
  const RouteMap({super.key, required this.controller, this.onTap});
  final RouteController controller;
  final VoidCallback? onTap;

  static const _tapRadius = 22.0;

  @override
  Widget build(BuildContext context) {
    final content = controller.content!;
    final b = content.bounds;
    // 위도 1도와 경도 1도의 실제 길이 비(제주 위도에서 약 0.84)를 맞춰 섬 모양이 눌리지 않게.
    final aspect = (b.maxLng - b.minLng) * 0.84 / (b.maxLat - b.minLat);
    return Semantics(
      label: content.text('mapLabel'),
      child: AspectRatio(
        aspectRatio: aspect,
        child: LayoutBuilder(
          builder: (context, box) {
            final size = box.biggest;
            final spots = controller.shown;
            // 아이콘이 겹치지 않게 그릴 자리만 벌립니다(올레·자전거를 볼 때는 코스 번호도 함께). 누르기도 이 자리로.
            final key = trailOf(controller.topic);
            final marks = key == null ? const <TrailMark>[] : content.trails[key]?.labels ?? const <TrailMark>[];
            final at = spreadApart([
              for (final s in spots) project(s.at, b, size.width, size.height),
              for (final m in marks) project(m.at, b, size.width, size.height),
            ], 26, box: size);
            final spotAt = at.sublist(0, spots.length);
            final markAt = at.sublist(spots.length);
            return GestureDetector(
              onTapUp: (d) {
                if (onTap != null) return onTap!();
                RouteSpot? hit;
                var best = _tapRadius;
                for (var i = 0; i < spots.length; i++) {
                  final s = spots[i];
                  final p = spotAt[i];
                  final dist = (Offset(p.x, p.y) - d.localPosition).distance;
                  if (dist < best) {
                    best = dist;
                    hit = s;
                  }
                }
                if (hit != null) return controller.toggle(hit.id);
                // 명소가 아니면 권역 색을 누른 것인지 봅니다(취향 주제를 골랐을 땐 권역 색이 없음).
                if (controller.topic != null) return;
                final region = regionAtPoint(content, size, d.localPosition);
                if (region != null) controller.pickRegion(region);
              },
              child: Container(
                decoration: BoxDecoration(
                  color: const Color(0xFFDCEFF5),
                  borderRadius: BorderRadius.circular(AppRadius.card),
                ),
                clipBehavior: Clip.antiAlias,
                // 권역을 바꿀 때마다 0→1 로 0.3초: 고른 권역이 솟아오르고 나머지가 흐려지는 정도.
                child: TweenAnimationBuilder<double>(
                  key: ValueKey(controller.region),
                  tween: Tween(begin: 0, end: 1),
                  duration: const Duration(milliseconds: 300),
                  curve: Curves.easeOut,
                  builder: (context, t, _) => Stack(
                    children: [
                      Positioned.fill(child: CustomPaint(painter: _MapPainter(controller, t))),
                      for (var i = 0; i < spots.length; i++) _label(spots[i], spotAt[i], t),
                      // 올레·자전거 코스 번호(도장 자리)는 명소보다 위에, 크게
                      Positioned.fill(child: IgnorePointer(child: CustomPaint(painter: _TrailMarks(controller, marks, markAt)))),
                    ],
                  ),
                ),
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _label(RouteSpot s, ({double x, double y}) p, double t) {
    final order = controller.route.indexWhere((r) => r.id == s.id);
    // 다른 권역을 띄웠으면 이 명소는 흐리게(고른 곳은 그대로)
    final dim = controller.topic == null && order < 0 && regionLook(controller.region, s.region) == RegionLook.dim;
    // 올레길·자전거길을 볼 때는 코스 번호가 주인공: 명소는 작고 옅게(고른 곳은 그대로)
    final small = trailOf(controller.topic) != null && order < 0;
    final d = small ? 16.0 : 24.0;
    return Positioned(
      left: p.x - d / 2,
      top: p.y - d / 2,
      child: Opacity(
        opacity: dim ? 1 - 0.7 * t : small ? 0.4 : 1,
        child: IgnorePointer(
        child: Container(
          width: d,
          height: d,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: order >= 0 ? AppColors.primary : Colors.white,
            shape: BoxShape.circle,
            border: Border.all(color: order >= 0 ? Colors.white : AppColors.line, width: 2),
          ),
          child: Text(
            order >= 0 ? '${order + 1}' : s.emoji,
            style: TextStyle(fontSize: order >= 0 ? 11 : small ? 8 : 12, color: Colors.white, fontWeight: FontWeight.w800),
          ),
        ),
      ),
      ),
    );
  }
}

/// 올레·자전거 코스 번호(코스 시작점 / 인증센터 = 도장 자리). 명소 위에 크게 그립니다.
class _TrailMarks extends CustomPainter {
  _TrailMarks(this.c, this.marks, this.at);
  final RouteController c;
  final List<TrailMark> marks;
  final List<({double x, double y})> at; // 겹치지 않게 벌린 자리

  @override
  void paint(Canvas canvas, Size size) {
    final key = trailOf(c.topic);
    if (key == null) return;
    final color = key == 'bike' ? const Color(0xFFD9467A) : AppColors.secondary;
    for (var i = 0; i < marks.length; i++) {
      final m = marks[i];
      final at = Offset(this.at[i].x, this.at[i].y);
      final r = m.label.length > 2 ? 14.0 : 12.0;
      canvas.drawCircle(at, r, Paint()..color = Colors.white);
      canvas.drawCircle(
        at,
        r,
        Paint()
          ..color = color
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2.5,
      );
      final tp = TextPainter(
        text: TextSpan(text: m.label, style: TextStyle(color: color, fontSize: 11, fontWeight: FontWeight.w800)),
        textDirection: TextDirection.ltr,
      )..layout();
      tp.paint(canvas, at - Offset(tp.width / 2, tp.height / 2));
    }
  }

  @override
  bool shouldRepaint(covariant _TrailMarks old) => true;
}

class _MapPainter extends CustomPainter {
  _MapPainter(this.c, [this.t = 1]);
  final RouteController c;
  final double t; // 권역 띄우기 진행(0→1)

  @override
  void paint(Canvas canvas, Size size) {
    final content = c.content!;
    final b = content.bounds;
    Offset o(LatLng p) {
      final x = project(p, b, size.width, size.height);
      return Offset(x.x, x.y);
    }

    Path line(List<LatLng> pts, {bool close = false}) {
      final path = Path();
      for (var i = 0; i < pts.length; i++) {
        i == 0 ? path.moveTo(o(pts[i]).dx, o(pts[i]).dy) : path.lineTo(o(pts[i]).dx, o(pts[i]).dy);
      }
      if (close) path.close();
      return path;
    }

    // 섬(해안선 안을 땅색으로)
    canvas.drawPath(line(content.coastline, close: true), Paint()..color = const Color(0xFFF1EEE4));
    // 권역 색(취향 주제를 골랐을 땐 빼고 그 활동 자리만). 섬 모양으로 잘라 칠합니다.
    final island = line(content.coastline, close: true);
    if (c.topic == null) _regions(canvas, island, line);
    canvas.drawPath(
      line(content.coastline, close: true),
      Paint()
        ..color = AppColors.line
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5,
    );
    // 길: 큰길은 테두리 → 아스팔트 → 가운데 점선 순서로 겹쳐 도로처럼. 일주도로는 해안선을 섬 가운데 쪽으로 4.5% 당겨 웹처럼 회색 테두리 + 흰색.
    final k = size.width / content.mapW;
    Paint stroke(Color color, double width) => Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = math.max(0.8, width * k)
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    const mid = (lat: 33.38, lng: 126.55);
    final ring = line([
      for (final p in content.coastline) (lat: mid.lat + (p.lat - mid.lat) * 0.955, lng: mid.lng + (p.lng - mid.lng) * 0.955),
    ], close: true);
    canvas.drawPath(ring, stroke(AppColors.muted.withValues(alpha: 0.45), 7));
    canvas.drawPath(ring, stroke(Colors.white, 4));
    for (final r in content.roads) {
      final p = line(r.points);
      canvas.drawPath(p, stroke(AppColors.roadEdge, 9));
      canvas.drawPath(p, stroke(AppColors.road, 6.5));
      canvas.drawPath(_dashed(p, 9 * k, 6 * k), stroke(AppColors.roadLine, 1.5));
    }
    if (c.topic == null) {
      _cliff(canvas, size, island, line);
      _regionNames(canvas, size, o);
    }
    // 주제의 길(올레길·자전거길)
    final key = trailOf(c.topic);
    final trail = key == null ? null : content.trails[key];
    if (trail != null) {
      final stroke = Paint()
        ..color = (key == 'bike' ? const Color(0xFFD9467A) : AppColors.secondary).withValues(alpha: 0.75)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..strokeJoin = StrokeJoin.round;
      canvas.drawPath(line([for (final m in trail.marks) m.at], close: true), stroke);
      if (trail.loop.isNotEmpty) canvas.drawPath(line(trail.loop, close: true), stroke);
    }
    // 고른 길: 공항 → 명소들 → (공항). 배·들머리를 거치는 구간은 그 점을 지나게.
    final route = c.route;
    if (route.isNotEmpty) {
      final pts = <LatLng>[if (c.fromAirport) content.airport.at];
      final legs = c.legs;
      var li = 0;
      for (final s in route) {
        if (pts.isNotEmpty && li < legs.length) {
          final via = legs[li++].via;
          if (via != null) pts.add(via);
        }
        pts.add(s.at);
      }
      if (c.returnHome && li < legs.length) {
        final via = legs[li].via;
        if (via != null) pts.add(via);
        pts.add(content.airport.at);
      }
      canvas.drawPath(
        line(pts),
        Paint()
          ..color = AppColors.primary
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3
          ..strokeJoin = StrokeJoin.round,
      );
    }
    // 공항(검은 점)
    canvas.drawCircle(o(content.airport.at), 7, Paint()..color = AppColors.ink);
  }

  /// 점선: 경로를 따라 on 만큼 긋고 off 만큼 띄우기를 되풀이합니다(캔버스에는 점선 붓이 없어서).
  static Path _dashed(Path source, double on, double off) {
    final out = Path();
    for (final m in source.computeMetrics()) {
      for (var d = 0.0; d < m.length; d += on + off) {
        out.addPath(m.extractPath(d, math.min(d + on, m.length)), Offset.zero);
      }
    }
    return out;
  }

  /// 절벽 높이(지도 픽셀 기준). 화면이 작아도 벽이 보이게 최소 10.
  double _cliffHeight(Size size) => math.max(10, 24 * size.width / c.content!.mapW);

  /// 권역 색: 그려 둔 경계선 모양대로 칠합니다. 하나를 고르면 나머지는 흐려집니다.
  void _regions(Canvas canvas, Path island, Path Function(List<LatLng>, {bool close}) line) {
    final content = c.content!;
    canvas.save();
    canvas.clipPath(island);
    for (final r in content.regions) {
      final dim = regionLook(c.region, r.id) == RegionLook.dim;
      final color = (AppColors.regions[r.id] ?? AppColors.line).withValues(alpha: dim ? 0.85 - 0.55 * t : 0.85);
      canvas.drawPath(line(content.regionShape[r.id] ?? const [], close: true), Paint()..color = color);
    }
    canvas.restore();
  }

  /// 고른 권역은 절벽처럼 솟아오릅니다: 같은 모양을 1px 씩 위로 겹쳐 옆면(벽)을 만들고, 맨 위에 진한 윗면.
  /// 길보다 위에 그려 솟은 땅이 길을 덮습니다.
  void _cliff(Canvas canvas, Size size, Path island, Path Function(List<LatLng>, {bool close}) line) {
    final content = c.content!;
    final id = c.region;
    final points = id == null ? null : content.regionShape[id];
    if (points == null || points.isEmpty) return;
    final shape = Path.combine(PathOperation.intersect, line(points, close: true), island);
    final h = _cliffHeight(size) * t;
    final base = AppColors.regions[id] ?? AppColors.line;
    final hsl = HSLColor.fromColor(base);
    final strong = hsl.withSaturation(math.min(1, hsl.saturation * 1.8)).withLightness(hsl.lightness * 0.9).toColor();
    // 바닥 그림자
    canvas.drawPath(
      shape.shift(Offset(0, 3 * t)),
      Paint()
        ..color = Colors.black.withValues(alpha: 0.3 * t)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4),
    );
    final wall = Paint()..color = Color.lerp(strong, Colors.black, 0.3)!;
    for (var y = 0.0; y < h; y += 1) {
      canvas.drawPath(shape.shift(Offset(0, -y)), wall);
    }
    final top = shape.shift(Offset(0, -h));
    canvas.drawPath(top, Paint()..color = Color.lerp(base, strong, t)!);
    canvas.drawPath(
      top,
      Paint()
        ..color = Colors.white.withValues(alpha: 0.7 * t)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5,
    );
  }

  /// 권역 이름: 고른 권역은 진하게, 나머지는 옅게.
  void _regionNames(Canvas canvas, Size size, Offset Function(LatLng) o) {
    final content = c.content!;
    final scale = size.width / content.mapW;
    for (final r in content.regions) {
      final g = content.regionGlow[r.id];
      if (g == null) continue;
      final look = regionLook(c.region, r.id);
      final opacity = switch (look) {
        RegionLook.raised => 0.4 + 0.55 * t,
        RegionLook.dim => 0.4 - 0.25 * t,
        RegionLook.normal => 0.4,
      };
      final style = TextStyle(
        fontSize: math.max(11, 24 * scale),
        fontWeight: FontWeight.w800,
        color: AppColors.ink.withValues(alpha: opacity),
      );
      final tp = TextPainter(text: TextSpan(text: r.name, style: style), textDirection: TextDirection.ltr)..layout();
      // 이름은 제자리에(솟은 땅과 같이 올리면 바로 위 명소 아이콘에 걸려서)
      tp.paint(canvas, o(g.label) - Offset(tp.width / 2, tp.height / 2));
    }
  }

  @override
  bool shouldRepaint(covariant _MapPainter old) => true;
}

class _Options extends StatelessWidget {
  const _Options({required this.controller});
  final RouteController controller;

  @override
  Widget build(BuildContext context) {
    final c = controller;
    final content = c.content!;
    return Wrap(
      spacing: 8,
      runSpacing: 4,
      children: [
        FilterChip(
          label: Text(content.text('fromAirport')),
          selected: c.fromAirport,
          onSelected: (v) => c.set(fromAirport: v),
        ),
        FilterChip(
          label: Text(content.text('returnHome')),
          selected: c.returnHome,
          onSelected: (v) => c.set(returnHome: v),
        ),
        FilterChip(
          label: Text(content.text('optimize')),
          selected: c.optimize,
          onSelected: (v) => c.set(optimize: v),
        ),
        if (c.picked.isNotEmpty) ActionChip(label: Text(content.text('reset')), onPressed: c.clear),
      ],
    );
  }
}

class _Summary extends StatelessWidget {
  const _Summary({required this.controller});
  final RouteController controller;

  @override
  Widget build(BuildContext context) {
    final c = controller;
    final content = c.content!;
    if (c.picked.length + (c.fromAirport ? 1 : 0) < 2) {
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 12),
        child: Text(content.text('empty'), style: const TextStyle(color: AppColors.muted)),
      );
    }
    final split = splitMinutes(c.legs);
    final names = [
      if (c.fromAirport) content.airport.name,
      ...c.route.map((s) => s.name),
      if (c.returnHome) content.airport.name,
    ];
    return Card(
      margin: const EdgeInsets.only(top: 8),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(content.text('totalBy.${c.move}'), style: const TextStyle(color: AppColors.muted)),
            Text(_hm(c.minutes), style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: AppColors.primary)),
            Text('${c.km} km', style: const TextStyle(color: AppColors.muted)),
            const SizedBox(height: 6),
            Wrap(spacing: 10, children: [
              for (final e in split.entries)
                if (e.value > 0) Text('${content.text('moveLabel.${e.key}')} ${_hm(e.value)}'),
            ]),
            if (!c.optimize && c.saved > 0) ...[
              const SizedBox(height: 6),
              Text('${content.text('optimize')}: ${_hm(c.saved)} 줄어요',
                  style: const TextStyle(color: AppColors.secondary, fontWeight: FontWeight.w700)),
            ],
            const SizedBox(height: 8),
            Text(names.join(' → ')),
            if (c.route.any((s) => s.ferry)) _note(content.text('ferryNote')),
            if (c.route.any((s) => s.hike)) _note(content.text('hikeNote')),
          ],
        ),
      ),
    );
  }

  Widget _note(String text) =>
      Padding(padding: const EdgeInsets.only(top: 6), child: Text(text, style: const TextStyle(fontSize: 12, color: AppColors.muted)));

  /// 95 → "1시간 35분"
  static String _hm(int m) => m >= 60 ? '${m ~/ 60}시간${m % 60 > 0 ? ' ${m % 60}분' : ''}' : '$m분';
}

/// 취향으로 찾기: 묶음 → 주제 → 지도에 그 주제의 장소만.
class _Themes extends StatelessWidget {
  const _Themes({required this.controller});
  final RouteController controller;

  @override
  Widget build(BuildContext context) {
    final c = controller;
    final content = c.content!;
    final group = content.themeGroups.where((g) => g.title == c.group).firstOrNull;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(content.text('themeTitle'), style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
        Text(content.text('themeNote'), style: const TextStyle(fontSize: 12, color: AppColors.muted)),
        const SizedBox(height: 8),
        Wrap(spacing: 8, runSpacing: 4, children: [
          for (final g in content.themeGroups)
            ChoiceChip(label: Text('${g.emoji} ${g.title}'), selected: c.group == g.title, onSelected: (_) => c.pickGroup(g.title)),
        ]),
        if (group != null) ...[
          const SizedBox(height: 8),
          Wrap(spacing: 8, runSpacing: 4, children: [
            for (final t in group.items) ChoiceChip(label: Text(t), selected: c.topic == t, onSelected: (_) => c.pickTopic(t)),
          ]),
        ],
        if (c.topic != null) ...[
          const SizedBox(height: 8),
          Text(content.topicHints[c.topic] ?? (c.focus.isEmpty ? '지도에는 아직 넣지 않았어요.' : ''),
              style: const TextStyle(color: AppColors.muted)),
          if (content.trails[trailOf(c.topic)] case final trail? when trail.legs.isNotEmpty)
            _TrailProgress(controller: c, trail: trail),
        ],
      ],
    );
  }
}

/// 위의 _Summary._hm 을 테스트에서 쓰려고 밖으로 꺼낸 것.
String hoursMinutes(int m) => _Summary._hm(m);

/// 권역별로 둘러보기: 권역 칩 → 소개 한 단락 + 그 권역 관광지(누르면 동선에 담기).
class _Regions extends StatelessWidget {
  const _Regions({required this.controller, required this.legend});
  final RouteController controller;
  final List<LegendGroup> legend;

  @override
  Widget build(BuildContext context) {
    final c = controller;
    final content = c.content!;
    final region = c.region;
    final intro = region == null ? null : regionIntro(legend, region);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(Brand.regionTitle, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
        const SizedBox(height: 4),
        const Text(Brand.regionBody, style: TextStyle(color: AppColors.muted)),
        const SizedBox(height: 8),
        Wrap(spacing: 6, runSpacing: 4, children: [
          for (final r in content.regions)
            ChoiceChip(label: Text(r.name), selected: region == r.id, onSelected: (_) => c.pickRegion(r.id)),
        ]),
        if (region != null)
          Card(
            margin: const EdgeInsets.only(top: 8),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (intro != null) ...[
                    Text(intro.title, style: const TextStyle(fontWeight: FontWeight.w800)),
                    const SizedBox(height: 4),
                    Text(intro.description),
                    const SizedBox(height: 12),
                  ],
                  // 한라산은 홈 자료에 소개가 없어 동선 자료의 글을 씁니다.
                  if (intro == null && region == 'hallasan' && content.text('hallasanRegion').isNotEmpty) ...[
                    Text(content.text('hallasanRegion')),
                    const SizedBox(height: 12),
                  ],
                  Wrap(spacing: 6, runSpacing: 4, children: [
                    for (final s in spotsInRegion(content.spots, region))
                      FilterChip(
                        label: Text('${s.emoji} ${s.name}'),
                        selected: c.picked.contains(s.id),
                        onSelected: (_) => c.toggle(s.id),
                      ),
                  ]),
                ],
              ),
            ),
          ),
      ],
    );
  }
}

/// 올레길·자전거길: 한 바퀴 완주 거리·시간, 그리고 어디까지 왔는지 밀면 지난 만큼 / 남은 만큼.
class _TrailProgress extends StatelessWidget {
  const _TrailProgress({required this.controller, required this.trail});
  final RouteController controller;
  final RouteTrail trail;

  /// 시간 범위: 짧게~길게(같으면 하나). 시간 단위를 분으로 바꿔 "4시간 30분" 처럼.
  static String _hours(double lo, double hi) {
    String one(double h) => hoursMinutes((h * 60).round());
    return (hi - lo).abs() < 0.05 ? '약 ${one(lo)}' : '약 ${one(lo)} ~ ${one(hi)}';
  }

  static String _km(double km) => '${km.toStringAsFixed(km >= 100 ? 0 : 1)}km';

  @override
  Widget build(BuildContext context) {
    final c = controller;
    final legs = trail.legs;
    final done = c.trailDone.clamp(0, legs.length);
    final p = trailProgress(legs, done);
    final ratio = p.totalKm == 0 ? 0.0 : p.doneKm / p.totalKm;
    // 지금 있는 점: 마친 구간 수번째 점(한 바퀴 돌면 처음 점으로 돌아옴).
    final here = trail.marks[done % trail.marks.length];
    final where = done == legs.length ? '${Brand.trailTotal}! (${here.label} ${here.name})' : '지금 ${here.label} ${here.name}';
    final loop = trail.loopLeg;
    return Card(
      margin: const EdgeInsets.only(top: 8),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('${trail.name} ${Brand.trailTotal}', style: const TextStyle(fontWeight: FontWeight.w800)),
            Text('${_km(p.totalKm)} · ${_hours(p.totalLo, p.totalHi)}'),
            if (loop != null && trail.loopLabel != null)
              Text('+ ${trail.loopLabel!.label} ${trail.loopLabel!.name}: ${_km(loop.km)} · ${_hours(loop.lo, loop.hi)} (따로)',
                  style: const TextStyle(fontSize: 12, color: AppColors.muted)),
            const SizedBox(height: 12),
            Text(Brand.trailWhere, style: const TextStyle(fontWeight: FontWeight.w700)),
            Slider(
              value: done.toDouble(),
              max: legs.length.toDouble(),
              divisions: legs.length,
              label: '$done/${legs.length}',
              onChanged: (v) => c.setTrailDone(v.round()),
            ),
            Text(where),
            const SizedBox(height: 8),
            LinearProgressIndicator(value: ratio, minHeight: 8, borderRadius: BorderRadius.circular(4)),
            const SizedBox(height: 8),
            Text('${Brand.trailDoneKm} ${_km(p.doneKm)} / ${_km(p.totalKm)} (${(ratio * 100).round()}%) · '
                '${Brand.trailLeftKm} ${_km(p.totalKm - p.doneKm)}'),
            Text('${Brand.trailDoneTime} ${_hours(p.doneLo, p.doneHi)} / ${_hours(p.totalLo, p.totalHi)} · '
                '${Brand.trailLeftTime} ${_hours(p.totalLo - p.doneLo, p.totalHi - p.doneHi)}'),
            if (trail.legsNote.isNotEmpty) ...[
              const SizedBox(height: 6),
              Text(trail.legsNote, style: const TextStyle(fontSize: 11, color: AppColors.muted)),
            ],
          ],
        ),
      ),
    );
  }
}

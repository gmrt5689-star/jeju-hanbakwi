import 'dart:math' as math;
import 'dart:ui' as ui;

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
            return GestureDetector(
              onTapUp: (d) {
                if (onTap != null) return onTap!();
                RouteSpot? hit;
                var best = _tapRadius;
                for (final s in spots) {
                  final p = project(s.at, b, size.width, size.height);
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
                      for (final s in spots) _label(s, size, content, t),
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

  Widget _label(RouteSpot s, Size size, RouteContent content, double t) {
    final p = project(s.at, content.bounds, size.width, size.height);
    final order = controller.route.indexWhere((r) => r.id == s.id);
    // 다른 권역을 띄웠으면 이 명소는 흐리게(고른 곳은 그대로)
    final dim = controller.topic == null && order < 0 && regionLook(controller.region, s.region) == RegionLook.dim;
    return Positioned(
      left: p.x - 12,
      top: p.y - 12,
      child: Opacity(
        opacity: dim ? 1 - 0.7 * t : 1,
        child: IgnorePointer(
        child: Container(
          width: 24,
          height: 24,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: order >= 0 ? AppColors.primary : Colors.white,
            shape: BoxShape.circle,
            border: Border.all(color: order >= 0 ? Colors.white : AppColors.line, width: 2),
          ),
          child: Text(
            order >= 0 ? '${order + 1}' : s.emoji,
            style: TextStyle(fontSize: order >= 0 ? 11 : 12, color: Colors.white, fontWeight: FontWeight.w800),
          ),
        ),
      ),
      ),
    );
  }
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
    if (c.topic == null && content.regionGlow.isNotEmpty) {
      _regions(canvas, size, line(content.coastline, close: true), o);
    }
    canvas.drawPath(
      line(content.coastline, close: true),
      Paint()
        ..color = AppColors.line
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5,
    );
    // 큰 길(가는 회색선)
    final road = Paint()
      ..color = Colors.black12
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2;
    for (final r in content.roads) {
      canvas.drawPath(line(r.points), road);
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
      // 코스 번호(올레 1·2·…, 자전거 ①·②·…)
      for (final m in trail.labels) {
        final at = o(m.at);
        canvas.drawCircle(at, 9, Paint()..color = stroke.color.withValues(alpha: 1));
        final tp = TextPainter(
          text: TextSpan(text: m.label, style: const TextStyle(color: Colors.white, fontSize: 8, fontWeight: FontWeight.w800)),
          textDirection: TextDirection.ltr,
        )..layout();
        tp.paint(canvas, at - Offset(tp.width / 2, tp.height / 2));
      }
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

  /// 권역 바탕: 권역 경계(box)대로 칠하고 흐리게 번지게 해서, 둥근 색 사이 빈 곳을 이웃 권역 색으로 채웁니다.
  /// 권역 경계(box)를 화면 위 네모로. 바깥쪽 끝 권역은 지도 밖까지 늘려, 흐리게 번질 때 가장자리가 비지 않게.
  Rect _boxRect(RouteContent content, Bounds box, Size size) {
    final b = content.bounds;
    final rs = content.regions;
    final tl = project((lat: box.maxLat, lng: box.minLng), b, size.width, size.height);
    final br = project((lat: box.minLat, lng: box.maxLng), b, size.width, size.height);
    return Rect.fromLTRB(
      box.minLng <= rs.map((r) => r.box.minLng).reduce(math.min) ? -size.width : tl.x,
      box.maxLat >= rs.map((r) => r.box.maxLat).reduce(math.max) ? -size.height : tl.y,
      box.maxLng >= rs.map((r) => r.box.maxLng).reduce(math.max) ? size.width * 2 : br.x,
      box.minLat <= rs.map((r) => r.box.minLat).reduce(math.min) ? size.height * 2 : br.y,
    );
  }

  void _regionBase(Canvas canvas, Size size, double scale) {
    final content = c.content!;
    final blur = 25 * scale;
    canvas.saveLayer(Offset.zero & size, Paint()..imageFilter = ui.ImageFilter.blur(sigmaX: blur, sigmaY: blur));
    for (final r in content.regions) {
      final look = regionLook(c.region, r.id);
      final base = AppColors.regions[r.id] ?? AppColors.line;
      final alpha = (look == RegionLook.dim ? 1 - 0.75 * t : 1.0) * 0.75;
      canvas.drawRect(_boxRect(content, r.box, size), Paint()..color = base.withValues(alpha: alpha));
    }
    canvas.restore();
  }

  /// 고른 권역은 칠해진 바탕 전체가 진해지며 위로 떠오릅니다(가운데 타원만이 아니라). 아래에 옅은 그림자.
  void _raisedBase(Canvas canvas, Size size, double scale, String id, Color strong) {
    final content = c.content!;
    final region = content.regions.where((r) => r.id == id).firstOrNull;
    if (region == null) return;
    final rect = _boxRect(content, region.box, size);
    final blur = 25 * scale;
    canvas.saveLayer(Offset.zero & size, Paint()..imageFilter = ui.ImageFilter.blur(sigmaX: blur, sigmaY: blur));
    canvas.drawRect(rect.shift(Offset(0, 4 * t)), Paint()..color = Colors.black.withValues(alpha: 0.12 * t));
    canvas.drawRect(rect.shift(Offset(0, -6 * t)), Paint()..color = strong.withValues(alpha: 0.85 * t));
    canvas.restore();
  }

  /// 권역 색: 중심에서 둥글게 옅어지는 타원. 고른 권역은 진해지며 커지고 그림자가 생기고, 나머지는 흐려집니다.
  void _regions(Canvas canvas, Size size, Path island, Offset Function(LatLng) o) {
    final content = c.content!;
    final scale = size.width / content.mapW;
    // 고른 권역을 맨 위에 그립니다.
    final ids = [...content.regionGlow.keys]..sort((a, b) => (a == c.region ? 1 : 0) - (b == c.region ? 1 : 0));
    canvas.save();
    canvas.clipPath(island);
    _regionBase(canvas, size, scale);
    for (final id in ids) {
      final g = content.regionGlow[id]!;
      final look = regionLook(c.region, id);
      final raised = look == RegionLook.raised;
      final base = AppColors.regions[id] ?? AppColors.line;
      final hsl = HSLColor.fromColor(base);
      final strong = hsl.withSaturation(math.min(1, hsl.saturation * 1.8)).withLightness(hsl.lightness * 0.9).toColor();
      final color = raised ? Color.lerp(base, strong, t)! : base;
      final alpha = look == RegionLook.dim ? 1 - 0.75 * t : 1.0;
      if (raised) _raisedBase(canvas, size, scale, id, color);
      final grow = raised ? 1 + 0.08 * t : 1.0;
      final rx = g.rx * scale * grow;
      final ry = g.ry * scale * grow;
      final center = o(g.center);
      // 타원 모양의 둥근 번짐: 반지름 1 인 원을 그리고 가로·세로로 늘립니다.
      canvas.save();
      canvas.translate(center.dx, center.dy - (raised ? 6 * t : 0));
      if (raised) {
        canvas.save();
        canvas.translate(0, 6 * t);
        canvas.scale(rx, ry);
        // 그림자도 가운데서 옅어지게: 색이 있는 곳 아래에만 깔려 이웃 권역을 덮지 않게.
        final shadow = RadialGradient(
          colors: [Colors.black.withValues(alpha: 0.28 * t), Colors.black.withValues(alpha: 0.12 * t), Colors.transparent],
          stops: const [0, 0.5, 0.8],
        );
        canvas.drawCircle(Offset.zero, 1, Paint()..shader = shadow.createShader(Rect.fromCircle(center: Offset.zero, radius: 1)));
        canvas.restore();
      }
      canvas.scale(rx, ry);
      final glow = RadialGradient(
        colors: [color.withValues(alpha: alpha), color.withValues(alpha: 0.85 * alpha), color.withValues(alpha: 0)],
        stops: const [0, 0.65, 1],
      );
      canvas.drawCircle(Offset.zero, 1, Paint()..shader = glow.createShader(Rect.fromCircle(center: Offset.zero, radius: 1)));
      canvas.restore();
    }
    canvas.restore();
    // 권역 이름: 고른 권역은 진하게 위로, 나머지는 옅게.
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
      final lift = look == RegionLook.raised ? 8 * t : 0;
      tp.paint(canvas, o(g.label) - Offset(tp.width / 2, tp.height / 2 + lift));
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

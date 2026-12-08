import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../config.dart';
import '../controllers/content_controllers.dart';
import '../controllers/stamp_store.dart';
import '../models/content.dart';
import '../models/route_content.dart';
import '../road_route.dart';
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
  final _scroll = ScrollController();
  int _seenCompletions = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_controller == null) {
      _controller = RouteController(api: AppScope.of(context).api, stampStore: DeviceStampStore())..load();
      _controller!.addListener(_scrollUpOnComplete);
    }
    _intro ??= HomeContentController(api: AppScope.of(context).api)..load();
  }

  /// 도장판을 마지막 칸까지 채우면 맨 위 지도로 올라가, 지도 위 축하 표시가 바로 보이게 합니다.
  void _scrollUpOnComplete() {
    final n = _controller!.completions;
    if (n == _seenCompletions) return;
    _seenCompletions = n;
    if (_scroll.hasClients) _scroll.animateTo(0, duration: const Duration(milliseconds: 500), curve: Curves.easeOut);
  }

  @override
  void dispose() {
    _scroll.dispose();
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
              controller: _scroll,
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
    // 도장판을 다 채웠고 끄지 않았으면 지도에 축하 표시를 계속 띄웁니다.
    final trailKey = trailOf(controller.topic);
    final p = trailKey == null ? null : controller.stampProgressOf(trailKey);
    final showMapCongrats = controller.congratsOn && p != null && p.total > 0 && p.count == p.total;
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
            // 누른 자리에 가장 가까운 코스 번호(도장 자리). 없으면 null.
            int? markHit(Offset at) {
              int? hit;
              var best = _tapRadius;
              for (var i = 0; i < marks.length; i++) {
                final dist = (Offset(markAt[i].x, markAt[i].y) - at).distance;
                if (dist < best) {
                  best = dist;
                  hit = i;
                }
              }
              return hit;
            }

            return GestureDetector(
              // 코스 번호를 꾹 누르면 도장(1.2초). 짧게 누르면 아무 일도 없고, 다른 곳은 예전처럼 명소·권역 고르기.
              onTapDown: onTap != null || key == null
                  ? null
                  : (d) {
                      final i = markHit(d.localPosition);
                      if (i != null) controller.startHold(key, marks[i].label);
                    },
              onTapCancel: controller.endHold,
              onTapUp: (d) {
                if (onTap != null) return onTap!();
                if (controller.holdId != null || markHit(d.localPosition) != null) {
                  controller.endHold();
                  return;
                }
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
                      Positioned(
                        left: 12,
                        top: 8,
                        child: IgnorePointer(child: Text(content.text('mapTitle'), style: TextStyle(color: AppColors.ink, fontWeight: FontWeight.w900, fontSize: 14))),
                      ),
                      for (var i = 0; i < spots.length; i++) _label(spots[i], spotAt[i], t),
                      // 올레·자전거 코스 번호(도장 자리)는 명소보다 위에, 크게
                      Positioned.fill(child: IgnorePointer(child: CustomPaint(painter: _TrailMarks(controller, marks, markAt)))),
                      // 도장판을 다 채웠을 때: 나타났다가 5초 뒤 사라지는 축하 표시
                      if (showMapCongrats)
                        Positioned.fill(
                          child: IgnorePointer(
                            child: Center(
                              child: TweenAnimationBuilder<double>(
                                key: const ValueKey('map-congrats'),
                                tween: Tween(begin: 0, end: 1),
                                duration: const Duration(milliseconds: 500),
                                curve: Curves.easeOutBack,
                                builder: (context, v, child) => Transform.scale(scale: v.clamp(0.0, 1.2), child: child),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                                  decoration: BoxDecoration(
                                    color: Colors.white,
                                    border: Border.all(color: trailColor(trailOf(controller.topic)!), width: 3),
                                    borderRadius: BorderRadius.circular(16),
                                  ),
                                  child: Column(mainAxisSize: MainAxisSize.min, children: [
                                    Text(Brand.stampCongrats,
                                        style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: trailColor(trailOf(controller.topic)!))),
                                    Text(Brand.stampComplete, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
                                  ]),
                                ),
                              ),
                            ),
                          ),
                        ),
                      // 방금 찍은 칸: 도장이 크게 번쩍했다가 안착하고, 그 구간 선이 그려지듯 칠해집니다.
                      if (controller.freshStamp != null)
                        Positioned.fill(
                          child: IgnorePointer(
                            child: TweenAnimationBuilder<double>(
                              key: ValueKey(controller.freshStamp),
                              tween: Tween(begin: 0, end: 1),
                              duration: const Duration(milliseconds: 700),
                              builder: (context, v, _) => CustomPaint(painter: _StampPop(controller, marks, markAt, v)),
                            ),
                          ),
                        ),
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
      left: p.x - 36,
      top: p.y - d / 2,
      width: 72,
      child: Opacity(
        opacity: dim ? 1 - 0.7 * t : small ? 0.4 : 1,
        child: IgnorePointer(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
        Container(
          width: d,
          height: d,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: order >= 0 ? AppColors.primary : Colors.white,
            shape: BoxShape.circle,
            border: Border.all(color: order >= 0 ? Colors.white : AppColors.line, width: 2),
          ),
          child: order < 0 && s.icon != null
              ? Image.asset('assets/${s.icon}', width: d - 6, height: d - 6)
              : Text(
            order >= 0 ? '${order + 1}' : s.emoji,
            style: TextStyle(fontSize: order >= 0 ? 11 : small ? 8 : 12, color: Colors.white, fontWeight: FontWeight.w800),
          ),
        ),
        // 명소 이름: 작게나마 모두 보이게. 흰 테두리 그림자로 지도 위에서도 읽힙니다.
        Text(
          s.name,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          textAlign: TextAlign.center,
          style: TextStyle(
            fontSize: 8,
            height: 1.1,
            color: AppColors.ink,
            fontWeight: FontWeight.w700,
            shadows: [for (final o in const [Offset(-1, 0), Offset(1, 0), Offset(0, -1), Offset(0, 1)]) Shadow(color: Colors.white, offset: o)],
          ),
        ),
        ]),
      ),
      ),
    );
  }
}

/// 길 색: 자전거길은 분홍, 올레는 바다 틸(지도 번호와 도장판이 같은 색).
// 지도 그림마다 큰길 그래프를 다시 만들지 않게 내용(content)마다 한 번만 만들어 둡니다.
/// 고른 동선을 큰길을 따라 그린 구간들로(구간마다 겹침 표시 포함). 웹 RouteMap 과 같은 규칙.
({List<List<PathRun>> runs, List<int> legOf, int legs}) routeRuns(RouteController c, RouteContent content) {
  if (c.route.isEmpty) return (runs: const [], legOf: const [], legs: 0);
  final net = roadNetworkOf(content);
  final paths = <List<LatLng>>[];
  final eligible = <bool>[];
  final legOf = <int>[]; // paths[k] 가 몇 번째 구간(누른 곳에서 다음 곳까지)인지
  var legNo = 0;
  LatLng? last = c.fromAirport ? content.airport.at : null;
  // 땅 구간(road)은 큰길을 따라, 배·한라산 걷기 구간은 곧장
  void go(LatLng to, {bool road = false}) {
    final from = last;
    if (from != null) {
      paths.add(road ? net.path(from, to) : [from, to]);
      eligible.add(road);
      legOf.add(legNo);
    }
    last = to;
  }

  final legs = c.legs;
  var li = 0;
  var prevStop = c.fromAirport ? (at: content.airport.at, ferry: false, hike: false) : null;
  for (final s in c.route) {
    if (last != null && li < legs.length) {
      final via = legs[li++].via;
      if (via != null && prevStop != null) {
        // via 가 항구면 섬 쪽이, 들머리면 정상 쪽이 곧장 가는 구간이고 나머지는 큰길
        final special = s.ferry || s.hike;
        go(via, road: !(prevStop.ferry || prevStop.hike) || special);
        go(s.at, road: !special);
      } else {
        go(s.at, road: true);
      }
    } else {
      go(s.at);
    }
    prevStop = (at: s.at, ferry: s.ferry, hike: s.hike);
    if (legOf.isNotEmpty && legOf.last == legNo) legNo++; // 이 곳까지 그린 길이 있으면 다음 구간으로
  }
  if (c.returnHome && li < legs.length) {
    final via = legs[li].via;
    if (via != null && prevStop != null) {
      final special = prevStop.ferry || prevStop.hike;
      go(via, road: !special);
      go(content.airport.at, road: special);
    } else {
      go(content.airport.at, road: true);
    }
  }
  if (legOf.isNotEmpty && legOf.last == legNo) legNo++;
  return (runs: markOverlaps(paths, eligible), legOf: legOf, legs: legNo);
}

/// 겹치는 구간이 하나라도 있는지(안내 문구·반짝임을 켤지).
/// 동선 구간 수(색이 바뀌는 단위).
int routeColorLegs(RouteController c, RouteContent content) => routeRuns(c, content).legs;

bool routeHasOverlap(RouteController c, RouteContent content) => routeRuns(c, content).runs.any((leg) => leg.any((r) => r.overlap));



Color trailColor(String key) => key == 'bike' ? AppColors.bike : AppColors.secondary;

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
    final color = trailColor(key);
    final done = c.stamps[key] ?? const [];
    final trail = c.content?.trails[key];
    // 누르는 동안: 찍기 전인 칸의 구간 선이 출발 쪽부터 길 색으로 차오릅니다(원보다 살짝 느리게 시작해 끝에서 같이 도착).
    if (trail != null && c.content != null && c.holdId != null && c.holdRatio > 0 && !done.contains(c.holdId)) {
      final pts = stampPath(trail, c.holdId!);
      if (pts.length >= 2) {
        final path = Path();
        for (var i = 0; i < pts.length; i++) {
          final p = project(pts[i], c.content!.bounds, size.width, size.height);
          i == 0 ? path.moveTo(p.x, p.y) : path.lineTo(p.x, p.y);
        }
        if (c.holdId == trail.loopLabel?.label) path.close();
        final line = Paint()
          ..color = color.withValues(alpha: 0.85)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 6
          ..strokeJoin = StrokeJoin.round;
        final t = math.pow(c.holdRatio, 1.3).toDouble();
        for (final metric in path.computeMetrics()) {
          canvas.drawPath(metric.extractPath(0, metric.length * t), line);
        }
      }
    }
    final cells = c.stampCellsOf(key);
    for (var i = 0; i < marks.length; i++) {
      final m = marks[i];
      final at = Offset(this.at[i].x, this.at[i].y);
      final r = m.label.length > 2 ? 14.0 : 12.0;
      // 찍은 칸(이 번호에서 시작하는 코스·구간)은 도장처럼 길 색으로 채웁니다.
      final stamped = done.contains(m.label);
      if (c.holdId == m.label && c.holdRatio > 0) {
        // 누르는 동안 둘레가 시계 방향으로 차오릅니다
        canvas.drawArc(
          Rect.fromCircle(center: at, radius: r + 5),
          -math.pi / 2,
          2 * math.pi * c.holdRatio,
          false,
          Paint()
            ..color = color
            ..style = PaintingStyle.stroke
            ..strokeWidth = 4,
        );
      }
      // 빨간 인주 테(방금 찍은 곳은 _StampPop 이 번쩍 그립니다)
      if (stamped && c.freshStamp != m.label) canvas.drawCircle(at, r + 4, _ink(1));
      canvas.drawCircle(at, r, Paint()..color = stamped ? color : Colors.white);
      canvas.drawCircle(
        at,
        r,
        Paint()
          ..color = color
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2.5,
      );
      final tp = TextPainter(
        text: TextSpan(text: m.label, style: TextStyle(color: stamped ? Colors.white : color, fontSize: 11, fontWeight: FontWeight.w800)),
        textDirection: TextDirection.ltr,
      )..layout();
      tp.paint(canvas, at - Offset(tp.width / 2, tp.height / 2));
      // 이 번호에서 시작하는 코스·구간: 출발→도착 줄임말과 길이(공식 거리)
      final idx = cells.indexWhere((x) => x.id == m.label);
      if (idx >= 0) {
        final cell = cells[idx];
        final halo = [for (final o in const [Offset(-1, 0), Offset(1, 0), Offset(0, -1), Offset(0, 1)]) Shadow(color: Colors.white, offset: o)];
        final cap = TextPainter(
          text: TextSpan(children: [
            TextSpan(text: '${legCaption(cell.from, cell.to)}\n', style: TextStyle(color: AppColors.ink, fontSize: 7.5, fontWeight: FontWeight.w700, height: 1.15, shadows: halo)),
            TextSpan(text: '${cell.km}km', style: TextStyle(color: color, fontSize: 7.5, fontWeight: FontWeight.w700, height: 1.15, shadows: halo)),
          ]),
          textAlign: TextAlign.center,
          textDirection: TextDirection.ltr,
        )..layout();
        cap.paint(canvas, at + Offset(-cap.width / 2, r + 3));
      }
    }
  }

  @override
  bool shouldRepaint(covariant _TrailMarks old) => true;
}

Paint _ink(double alpha) => Paint()
  ..color = AppColors.stampInk.withValues(alpha: 0.9 * alpha)
  ..style = PaintingStyle.stroke
  ..strokeWidth = 2.5;

/// 방금 찍은 칸의 번쩍 효과(t: 0→1). 인주 테는 2.6배에서 제 크기로, 구간 선은 앞에서부터 칠해집니다.
class _StampPop extends CustomPainter {
  _StampPop(this.c, this.marks, this.at, this.t);
  final RouteController c;
  final List<TrailMark> marks;
  final List<({double x, double y})> at;
  final double t;

  @override
  void paint(Canvas canvas, Size size) {
    final key = trailOf(c.topic);
    final id = c.freshStamp;
    final trail = key == null ? null : c.content?.trails[key];
    if (key == null || id == null || trail == null) return;
    final b = c.content!.bounds;
    final pts = stampPath(trail, id);
    final path = Path();
    for (var i = 0; i < pts.length; i++) {
      final p = project(pts[i], b, size.width, size.height);
      i == 0 ? path.moveTo(p.x, p.y) : path.lineTo(p.x, p.y);
    }
    if (id == trail.loopLabel?.label) path.close();
    final line = Paint()
      ..color = trailColor(key).withValues(alpha: 0.85)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 6
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    for (final m in path.computeMetrics()) {
      canvas.drawPath(m.extractPath(0, m.length * t), line);
    }
    final i = marks.indexWhere((m) => m.label == id);
    if (i < 0) return;
    final r = (id.length > 2 ? 14.0 : 12.0) + 4;
    final scale = 1 + 1.6 * (1 - Curves.easeOutBack.transform(t));
    canvas.drawCircle(Offset(at[i].x, at[i].y), r * scale, _ink((t * 3).clamp(0.0, 1.0)));
  }

  @override
  bool shouldRepaint(covariant _StampPop old) => old.t != t;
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
    // 주제에 따라 숨길 큰길은 빼고 그립니다(일주도로는 위에서 따로 그려 늘 남음).
    for (final r in roadsFor(c.topic, content.roads)) {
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
      // 정석 이동 방향: 구간 한가운데 화살표(올레는 1코스부터 시계 방향, 자전거는 용두암부터 시계 반대 방향)
      final arrowFill = Paint()..color = trailColor(key!);
      final arrowEdge = Paint()
        ..color = Colors.white
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..strokeJoin = StrokeJoin.round;
      final head = Path()
        ..moveTo(-6, -7)
        ..lineTo(8, 0)
        ..lineTo(-6, 7)
        ..lineTo(-2.5, 0)
        ..close();
      for (final a in legArrows([for (final m in trail.marks) (x: o(m.at).dx, y: o(m.at).dy)], closed: true)) {
        canvas.save();
        canvas.translate(a.x, a.y);
        canvas.rotate(a.angle);
        canvas.drawPath(head, arrowFill);
        canvas.drawPath(head, arrowEdge);
        canvas.restore();
      }
      // 찍은 칸은 그 구간 선을 길 색으로 굵게 칠합니다(방금 찍은 칸은 _StampPop 이 그려지듯).
      final ink = Paint()
        ..color = trailColor(key).withValues(alpha: 0.85)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 6
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round;
      for (final id in c.stamps[key] ?? const <String>[]) {
        if (id == c.freshStamp) continue;
        canvas.drawPath(line(stampPath(trail, id), close: id == trail.loopLabel?.label), ink);
      }
    }
    // 고른 길: 공항 → 명소들 → (공항). 땅 구간은 큰길을 따라 점선, 같은 길을 다시 지나는 부분은 실선.
    final drawn = routeRuns(c, content);
    for (var k = 0; k < drawn.runs.length; k++) {
      final routePaint = Paint()
        ..color = AppColors.routeLegs[legColorIndex(drawn.legOf[k], drawn.legs)]
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..strokeJoin = StrokeJoin.round;
      for (final run in drawn.runs[k]) {
        final path = line(run.pts);
        // 한 줄 점선으로 이어 가고, 같은 길을 다시 지나는 부분만 실선으로 덧그립니다.
        canvas.drawPath(run.overlap ? path : _dashed(path, 9, 7), routePaint);
      }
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
        for (final m in const ['car', 'bus', 'walk', 'bike'])
          ChoiceChip(
            label: Text(content.text('moveNames.$m')),
            selected: c.move == m,
            onSelected: (_) => c.pickMove(m),
          ),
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
            if (routeColorLegs(c, content) >= 2)
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: Text(content.text('legColorNote'), style: const TextStyle(color: AppColors.muted, fontSize: 12)),
              ),
            if (routeHasOverlap(c, content))
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: Text(content.text('overlapNote'), style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.w700, fontSize: 12)),
              ),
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
          // 주제(소분류): 묶음 아래 칸이라는 게 보이게 들여 쓰고 왼쪽에 선, 글씨·칩은 묶음보다 작게
          Container(
            margin: const EdgeInsets.only(left: 8),
            padding: const EdgeInsets.only(left: 8),
            decoration: BoxDecoration(border: Border(left: BorderSide(color: AppColors.primary.withValues(alpha: 0.4), width: 2))),
            child: Wrap(spacing: 6, runSpacing: 2, crossAxisAlignment: WrapCrossAlignment.center, children: [
              const Text('↳', style: TextStyle(fontSize: 12, color: AppColors.muted)),
              for (final t in group.items)
                ChoiceChip(
                  label: Text(t),
                  labelStyle: const TextStyle(fontSize: 12),
                  visualDensity: VisualDensity.compact,
                  materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
                  selected: c.topic == t,
                  onSelected: (_) => c.pickTopic(t),
                ),
            ]),
          ),
        ],
        if (c.topic != null) ...[
          const SizedBox(height: 8),
          Text(content.topicHints[c.topic] ?? (c.focus.isEmpty ? '지도에는 아직 넣지 않았어요.' : ''),
              style: const TextStyle(color: AppColors.muted)),
          // 한라산·올레·자전거: 현장 QR 을 찍으면 열리는 웹 길 안내(휴대폰 언어로 자동)
          if (trailGuideUrl(Config.webUrl, c.topic) case final url?)
            Padding(
              padding: const EdgeInsets.only(top: 8),
              child: FilledButton.icon(
                style: FilledButton.styleFrom(backgroundColor: AppColors.ink, visualDensity: VisualDensity.compact),
                onPressed: () => launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication),
                icon: const Icon(Icons.qr_code, size: 16),
                label: const Text(Brand.trailGuideOpen, style: TextStyle(fontSize: 12)),
              ),
            ),
          // 올레길: 혼자 걷는 손님을 위한 안심 콜센터(누르면 전화 앱으로)
          if (trailOf(c.topic) == 'olle') _OlleCall(content: content),
          if (trailOf(c.topic) case final key? when c.stampCellsOf(key).isNotEmpty)
            _TrailStamps(controller: c, trailKey: key),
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

/// 도장 칩 하나: 꾹 누르면(1.2초) 찍기·지우기, 누르는 동안 왼쪽부터 차오름. 찍힌 칩은 짧게 눌러도 지움.
/// (길게 누르면 뜨는 툴팁과 겹치지 않게 툴팁은 쓰지 않고, 구간 설명은 읽어 주기 이름에 넣습니다)
/// 난이도 1 쉬움 · 2 보통 · 3 어려움의 점 색.
Color _levelColor(int level) => switch (level) { 1 => AppColors.levelEasy, 3 => AppColors.levelHard, _ => AppColors.levelMid };

class _StampChip extends StatelessWidget {
  const _StampChip({required this.controller, required this.trailKey, required this.cell, required this.done});
  final RouteController controller;
  final String trailKey;
  final StampCell cell;
  final bool done;

  @override
  Widget build(BuildContext context) {
    final c = controller;
    final color = trailColor(trailKey);
    final ratio = c.holdId == cell.id ? c.holdRatio : 0.0;
    final fill = color.withValues(alpha: 0.35);
    final chip = Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
      decoration: BoxDecoration(
        color: done ? color : null,
        gradient: done || ratio == 0
            ? null
            : LinearGradient(colors: [fill, fill, AppColors.surface, AppColors.surface], stops: [0, ratio, ratio, 1]),
        borderRadius: BorderRadius.circular(AppRadius.pill),
        border: Border.all(color: done ? AppColors.stampInk : color, width: done ? 2 : 1.5),
      ),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        // 난이도 점
        if (cell.level > 0) ...[
          Container(
            width: 8,
            height: 8,
            decoration: BoxDecoration(color: _levelColor(cell.level), shape: BoxShape.circle, border: Border.all(color: Colors.white)),
          ),
          const SizedBox(width: 4),
        ],
        Text(
          done ? '✓ ${cell.label}' : cell.label,
          style: TextStyle(fontWeight: FontWeight.w700, color: done ? Colors.white : color),
        ),
      ]),
    );
    return Semantics(
      button: true,
      selected: done,
      label: '${cell.label} ${cell.from} → ${cell.to}${cell.level > 0 ? ' 난이도 ${Brand.levelNames[cell.level - 1]}' : ''}',
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: (_) => c.startHold(trailKey, cell.id),
        onTapUp: (_) {
          if (!c.endHold() && done) c.toggleStampOf(trailKey, cell.id);
        },
        onTapCancel: c.endHold,
        // 방금 찍은 칩은 크게 나타났다가 제자리로
        child: c.freshStamp == cell.id
            ? TweenAnimationBuilder<double>(
                tween: Tween(begin: 1.6, end: 1),
                duration: const Duration(milliseconds: 500),
                curve: Curves.easeOutBack,
                builder: (context, s, child) => Transform.scale(scale: s, child: child),
                child: chip,
              )
            : chip,
      ),
    );
  }
}

/// 올레길·자전거길 도장판: 칸(코스·구간)을 아무 순서로 찍고 지우며 전체 진행을 봅니다.
/// 제주올레 안심 콜센터 안내 상자. 문구는 서버(웹 brand.ts)에서 받아 웹과 같게 보입니다.
class _OlleCall extends StatelessWidget {
  const _OlleCall({required this.content});
  final RouteContent content;

  @override
  Widget build(BuildContext context) {
    final tel = content.text('olleCallTel');
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(top: 8),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(color: AppColors.secondary.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(12)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        InkWell(
          onTap: tel.isEmpty ? null : () => launchUrl(Uri.parse('tel:$tel')),
          child: Text(content.text('olleCallTitle'), style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: AppColors.secondary)),
        ),
        const SizedBox(height: 2),
        Text(content.text('olleCall'), style: const TextStyle(fontSize: 12, height: 1.4)),
        Text(content.text('olleCallHours'), style: const TextStyle(fontSize: 11, color: AppColors.muted)),
        // 같은 안내를 영어·일본어·중국어(간체·번체)로: 혼자 걷는 외국인 손님도 알 수 있게
        for (final k in const ['olleCallEn', 'olleCallJa', 'olleCallZh', 'olleCallZhHant'])
          if (content.text('$k.title').isNotEmpty) ...[
            const Divider(height: 14),
            Text(content.text('$k.title'), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.secondary)),
            Text(content.text('$k.body'), style: const TextStyle(fontSize: 12, height: 1.4)),
            Text(content.text('$k.hours'), style: const TextStyle(fontSize: 11, color: AppColors.muted)),
          ],
      ]),
    );
  }
}

class _TrailStamps extends StatelessWidget {
  const _TrailStamps({required this.controller, required this.trailKey});
  final RouteController controller;
  final String trailKey;

  /// 시간 범위: 짧게~길게(같으면 하나). 시간 단위를 분으로 바꿔 "4시간 30분" 처럼.
  static String _hours(double lo, double hi) {
    String one(double h) => hoursMinutes((h * 60).round());
    return (hi - lo).abs() < 0.05 ? '약 ${one(lo)}' : '약 ${one(lo)} ~ ${one(hi)}';
  }

  static String _km(double km) => '${km.toStringAsFixed(1)}km';

  @override
  Widget build(BuildContext context) {
    final c = controller;
    final k = trailKey;
    final color = trailColor(k);
    final cells = c.stampCellsOf(k);
    final done = c.stamps[k] ?? const [];
    final p = c.stampProgressOf(k);
    final note = c.content?.trails[k]?.legsNote ?? '';
    return Card(
      margin: const EdgeInsets.only(top: 8),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(children: [
              Expanded(child: Text(Brand.stampTitle[k] ?? '', style: const TextStyle(fontWeight: FontWeight.w800))),
              Text('${p.count}/${p.total} ${Brand.stampUnit[k] ?? ''} · ${p.percent}%',
                  style: TextStyle(fontWeight: FontWeight.w800, color: color)),
            ]),
            const SizedBox(height: 8),
            LinearProgressIndicator(
              value: p.percent / 100,
              minHeight: 8,
              color: color,
              borderRadius: BorderRadius.circular(4),
            ),
            if (p.count == p.total) ...[
              const SizedBox(height: 6),
              // 도장판을 다 채우면 눈에 띄는 축하 카드
              Container(
                key: const ValueKey('stamp-congrats'),
                width: double.infinity,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: color.withValues(alpha: 0.12),
                  border: Border.all(color: color, width: 2),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Column(children: [
                  Text(Brand.stampCongrats, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: color)),
                  const SizedBox(height: 2),
                  Text(k == 'bike' ? Brand.stampCompleteBike : Brand.stampCompleteOlle, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w600)),
                  const SizedBox(height: 2),
                  Text(Brand.stampComplete, style: TextStyle(fontWeight: FontWeight.w800, color: color)),
                  TextButton(
                    key: const ValueKey('congrats-toggle'),
                    onPressed: c.toggleCongrats,
                    child: Text(c.congratsOn ? Brand.stampMapCongratsOff : Brand.stampMapCongratsOn, style: const TextStyle(fontSize: 12)),
                  ),
                ]),
              ),
            ],
            const SizedBox(height: 8),
            Text('${Brand.trailDoneKm} ${_km(p.doneKm)} · ${Brand.trailLeftKm} ${_km(p.totalKm - p.doneKm)}'),
            Text('${Brand.trailDoneTime} ${_hours(p.doneLo, p.doneHi)} · ${Brand.trailLeftTime} ${_hours(p.leftLo, p.leftHi)}'),
            const SizedBox(height: 8),
            const Text(Brand.stampHint, style: TextStyle(fontSize: 12, color: AppColors.muted)),
            const SizedBox(height: 6),
            Wrap(spacing: 6, runSpacing: 4, children: [
              for (final cell in cells) _StampChip(controller: c, trailKey: k, cell: cell, done: done.contains(cell.id)),
            ]),
            // 난이도 점의 뜻(올레·자전거)
            if (cells.any((cell) => cell.level > 0)) ...[
              const SizedBox(height: 6),
              Wrap(spacing: 10, runSpacing: 2, crossAxisAlignment: WrapCrossAlignment.center, children: [
                for (var i = 0; i < 3; i++)
                  Row(mainAxisSize: MainAxisSize.min, children: [
                    Container(width: 8, height: 8, decoration: BoxDecoration(color: _levelColor(i + 1), shape: BoxShape.circle)),
                    const SizedBox(width: 4),
                    Text(Brand.levelNames[i], style: const TextStyle(fontSize: 11, color: AppColors.muted)),
                  ]),
                Text(Brand.levelNote[k] ?? '', style: const TextStyle(fontSize: 11, color: AppColors.muted)),
              ]),
            ],
            if (p.count > 0)
              TextButton.icon(
                onPressed: () => c.clearStamps(k),
                icon: const Icon(Icons.restart_alt, size: 16),
                label: const Text(Brand.stampReset),
              ),
            if (note.isNotEmpty) ...[
              const SizedBox(height: 6),
              Text(note, style: const TextStyle(fontSize: 11, color: AppColors.muted)),
            ],
          ],
        ),
      ),
    );
  }
}

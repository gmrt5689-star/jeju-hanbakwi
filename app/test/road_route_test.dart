import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/route_content.dart';
import 'package:jeju_hanbakwi/road_route.dart';
import 'package:jeju_hanbakwi/theme.dart';
import 'package:jeju_hanbakwi/route_math.dart';

void main() {
  markTests();
  legColorTests();
  final json = jsonDecode(File('../api/data/content_route.json').readAsStringSync()) as Map<String, dynamic>;
  final c = RouteContent.fromJson(json);
  final net = RoadNetwork(c.coastline, [for (final r in c.roads) r.points]);
  const saeyeon = (lat: 33.2453, lng: 126.5603);
  double len(List<LatLng> p) => [for (var i = 1; i < p.length; i++) distanceKm(p[i - 1], p[i])].fold(0.0, (a, b) => a + b);

  test('큰길 거리 기준 가장 짧은 순서도 모든 곳을 한 번씩 돈다', () {
    final pts = [saeyeon, (lat: 33.4584, lng: 126.9425), (lat: 33.4887, lng: 126.8095), (lat: 33.2, lng: 126.3)];
    final order = bestOrder(c.airport.at, pts, c.airport.at, net.km);
    expect([...order]..sort(), [0, 1, 2, 3]);
    expect(net.km(c.airport.at, saeyeon), greaterThanOrEqualTo(distanceKm(c.airport.at, saeyeon) - 1e-9));
  });

  test('처음과 끝은 그 장소 그대로', () {
    final p = net.path(c.airport.at, saeyeon);
    expect(p.first, c.airport.at);
    expect(p.last, saeyeon);
  });

  test('공항 → 새연교는 큰길을 타고(점이 여러 개) 엉뚱하게 돌지 않는다', () {
    final p = net.path(c.airport.at, saeyeon);
    expect(p.length, greaterThan(3));
    expect(len(p), lessThan(distanceKm(c.airport.at, saeyeon) * 2));
  });

  test('가까운 두 곳은 곧장', () {
    final near = (lat: c.airport.at.lat + 0.01, lng: c.airport.at.lng + 0.01);
    expect(net.path(c.airport.at, near).length, 2);
  });
}

void markTests() {
  const a = (lat: 33.5, lng: 126.5), b = (lat: 33.5, lng: 126.7), c = (lat: 33.4, lng: 126.7);
  test('처음 지나는 길은 겹침이 아니다', () {
    final r = markOverlaps([[a, b], [b, c]]);
    expect(r.expand((x) => x).any((x) => x.overlap), isFalse);
  });
  test('A→B 다음 B→A 는 통째로 겹침', () {
    final r = markOverlaps([[a, b], [b, a]]);
    expect(r[0].every((x) => !x.overlap), isTrue);
    expect(r[1].every((x) => x.overlap), isTrue);
  });
  test('B→C 는 새 길, 돌아오는 C→B 가 겹침', () {
    final r = markOverlaps([[a, b], [b, c], [c, b]]);
    expect(r[1].any((x) => x.overlap), isFalse);
    expect(r[2].every((x) => x.overlap), isTrue);
  });
  test('eligible=false 구간은 그대로', () {
    final r = markOverlaps([[a, b], [b, a]], [true, false]);
    expect(r[1].single.overlap, isFalse);
  });
}

void legColorTests() {
  test('구간이 하나뿐이면 기본색, 2개 이상이면 구간마다 다른 색(6개 뒤에는 처음부터)', () {
    expect([0].map((i) => legColorIndex(i, 1)), [0]);
    expect([for (var i = 0; i < 11; i++) legColorIndex(i, 11)], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0]);
    expect(AppColors.routeLegs.toSet(), hasLength(10)); // 10가지 색이 모두 다름
  });

  test('offsetRight: 오른쪽(화면 아래쪽)으로 d 만큼 비킨다', () {
    // 동쪽(+x)으로 가는 선은 화면에서 아래(+y)가 오른쪽
    final r = offsetRight(const [Offset(0, 0), Offset(10, 0)], 5);
    expect(r[0].dy, closeTo(5, 1e-9));
    expect(r[1].dy, closeTo(5, 1e-9));
    expect(r[1].dx, closeTo(10, 1e-9));
  });
}

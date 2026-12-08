import 'dart:convert';
import 'dart:io';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/format.dart';
import 'package:jeju_hanbakwi/controllers/content_controllers.dart';
import 'package:jeju_hanbakwi/controllers/stamp_store.dart';
import 'package:jeju_hanbakwi/models/content.dart';
import 'package:jeju_hanbakwi/models/route_content.dart';
import 'package:jeju_hanbakwi/route_math.dart';
import 'package:jeju_hanbakwi/screens/route_screen.dart';
import 'package:jeju_hanbakwi/theme.dart';
import 'package:jeju_hanbakwi/widgets/presentation_sections.dart';

import 'api_client_test.dart' show jsonResponse;
import 'screens_test.dart' show pumpApp;
import 'support.dart';

// 서버가 실제로 내주는 JSON(api/data)을 그대로 읽어 시험합니다. 모양이 바뀌면 여기서 먼저 깨집니다.
Map<String, dynamic> _json(String name) =>
    jsonDecode(File('../api/data/content_$name.json').readAsStringSync()) as Map<String, dynamic>;

final homeJson = _json('home');
final routeJson = _json('route');

/// 발표 자료를 돌려주는 가짜 서버.
class ContentApi extends FakeApi {
  ContentApi({this.failHome = false});
  final bool failHome;

  @override
  Future<HomeContent> getHomeContent() async {
    if (failHome) throw const ApiException('서버에 연결할 수 없어요.');
    return HomeContent.fromJson(homeJson);
  }

  @override
  Future<RouteContent> getRouteContent() async => RouteContent.fromJson(routeJson);
}

void main() {
  group('자료 읽기', () {
    test('홈: 서·남·동·북 권역 카드와 그래프 자료', () {
      final h = HomeContent.fromJson(homeJson);
      expect(h.legend.map((g) => g.id), ['west', 'south', 'east', 'north']);
      expect(h.legend.last.spots, hasLength(4));
      expect(h.foreignShare.first.label, '중국');
      expect(h.thaad.afterYear, 2017);
      expect(h.text('heroTitle'), isNotEmpty);
      expect(h.text('없는키'), '');
      expect(h.legend.expand((g) => g.spots).every((s) => s.photo!.src.startsWith('/photos/content/')), isTrue);
    });

    test('올레 안심 콜센터 안내는 영어·일본어·중국어(간체·번체)까지 5개 언어로 들어 있다', () {
      final r = RouteContent.fromJson(routeJson);
      for (final k in ['olleCallEn', 'olleCallJa', 'olleCallZh', 'olleCallZhHant']) {
        expect(r.text('$k.title'), contains('762-2190'));
        expect(r.text('$k.body'), isNotEmpty);
        expect(r.text('$k.hours'), contains('18:30'));
      }
    });

    test('동선: 명소·배·산길과 중첩 문구', () {
      final r = RouteContent.fromJson(routeJson);
      expect(r.spots.firstWhere((s) => s.id == 'udo').ferry, isTrue);
      expect(r.spots.firstWhere((s) => s.id == 'baengnokdam').hike, isTrue);
      expect(r.text('moveLabel.car'), contains('차'));
      expect(r.trails.keys, containsAll(['olle', 'bike']));
      // 올레길: 본섬 코스 지점을 잇고, 우도 고리와 그 번호(1-1)도 따로
      expect(r.trails['olle']!.marks.length, greaterThan(15));
      expect(r.trails['olle']!.loop, isNotEmpty);
      expect(r.trails['olle']!.labels.last.label, '1-1');
      expect(r.trails['bike']!.loop, isEmpty);
    });

    test('ApiClient: GET /content/home 을 부르고, 사진은 서버 주소를 붙인다', () async {
      late http.Request seen;
      final api = ApiClient(
        baseUrl: 'http://fake',
        client: MockClient((req) async {
          seen = req;
          return jsonResponse(homeJson);
        }),
      );
      await api.getHomeContent();
      expect(seen.url.path, '/content/home');
      expect(api.photoUrl('/photos/content/a.jpg'), 'http://fake/photos/content/a.jpg');
      expect(api.photoUrl('https://x/a.jpg'), 'https://x/a.jpg');
    });
  });

  test('길 난이도: 올레 3·9코스 어려움, 6·21코스 쉬움 / 자전거는 송악산~법환 어려움, 남쪽 두 구간 보통', () {
    final r = RouteContent.fromJson(routeJson);
    final olle = stampCells('olle', r.trails['olle']!);
    int lv(String id) => olle.firstWhere((c) => c.id == id).level;
    expect(olle.every((c) => c.level >= 1 && c.level <= 3), isTrue);
    expect([lv('3'), lv('9'), lv('6'), lv('21'), lv('1-1')], [3, 3, 1, 1, 2]);
    final bike = stampCells('bike', r.trails['bike']!);
    expect([for (final c in bike) c.level], [1, 1, 1, 3, 2, 2, 1, 1, 1, 1]);
  });

  test('QR 길 안내 주소: 한라산·올레·자전거만, 나머지 주제는 없음', () {
    expect(trailGuideUrl('http://w', '한라산 등반'), 'http://w/trail/hallasan');
    expect(trailGuideUrl('http://w', '올레길'), 'http://w/trail/olle');
    expect(trailGuideUrl('http://w', '자전거 섬 일주'), 'http://w/trail/bike');
    expect(trailGuideUrl('http://w', '카트·ATV'), isNull);
    expect(trailGuideUrl('http://w', null), isNull);
  });

  group('legArrows (길 방향 화살표, 웹과 같은 계산)', () {
    test('두 점 사이 한가운데에 진행 방향으로, 닫힌 길은 마지막 → 처음도', () {
      final pts = [(x: 0.0, y: 0.0), (x: 10.0, y: 0.0), (x: 10.0, y: 10.0)];
      final open = legArrows(pts, closed: false);
      expect(open.map((a) => (a.x, a.y)), [(5.0, 0.0), (10.0, 5.0)]);
      expect(open[1].angle, closeTo(math.pi / 2, 1e-9));
      expect(legArrows(pts, closed: true), hasLength(3));
      expect(legArrows([(x: 1.0, y: 1.0), (x: 1.0, y: 1.0)], closed: false), isEmpty);
    });

    test('정석 방향: 올레는 시계 방향, 자전거는 시계 반대 방향', () {
      final r = RouteContent.fromJson(routeJson);
      double turn(String k) {
        final p = [for (final m in r.trails[k]!.marks) project(m.at, r.bounds, 800, 560)];
        var sum = 0.0;
        for (var i = 0; i < p.length; i++) {
          final b = p[(i + 1) % p.length];
          sum += p[i].x * b.y - b.x * p[i].y;
        }
        return sum;
      }
      expect(turn('olle'), greaterThan(0));
      expect(turn('bike'), lessThan(0));
    });
  });

  group('spreadApart (지도 아이콘 겹침 풀기, 웹과 같은 값)', () {
    double gap(({double x, double y}) a, ({double x, double y}) b) => math.sqrt(math.pow(b.x - a.x, 2) + math.pow(b.y - a.y, 2));

    test('가까운 두 점은 minDist 만큼 벌어지고, 먼 점은 그대로', () {
      final out = spreadApart([(x: 0, y: 0), (x: 10, y: 0), (x: 200, y: 200)], 30);
      expect(gap(out[0], out[1]), closeTo(30, 0.1));
      expect((out[0].x + out[1].x) / 2, closeTo(5, 1e-6)); // 가운데는 그대로
      expect(out[2], (x: 200.0, y: 200.0));
    });

    test('box 를 주면 가장자리 밖으로 밀려 나가지 않는다', () {
      final out = spreadApart([(x: 98, y: 50), (x: 99, y: 50)], 20, box: const Size(100, 100));
      for (final p in out) {
        expect(p.x, lessThanOrEqualTo(90));
      }
      expect(gap(out[0], out[1]), greaterThan(19));
    });

    test('같은 자리의 점도 벌리고, 여럿이 몰려 있어도 모두 벌어진다', () {
      expect(gap(spreadApart([(x: 5, y: 5), (x: 5, y: 5)], 20)[0], spreadApart([(x: 5, y: 5), (x: 5, y: 5)], 20)[1]), greaterThanOrEqualTo(19.9));
      final out = spreadApart([(x: 0, y: 0), (x: 4, y: 2), (x: 2, y: 5), (x: 6, y: 6)], 20);
      for (var i = 0; i < out.length; i++) {
        for (var j = i + 1; j < out.length; j++) {
          expect(gap(out[i], out[j]), greaterThan(19));
        }
      }
    });
  });

  group('동선 계산 (웹 route.ts 와 같은 값)', () {
    const airport = (lat: 33.5113, lng: 126.493);
    const seongsan = (lat: 33.4581, lng: 126.9425);

    test('거리와 이동 시간: 직선 × 1.3 ÷ 시속', () {
      final km = distanceKm(airport, seongsan);
      expect(km, closeTo(42.1, 0.5));
      expect(moveMinutes(45, 45), 78);
      expect(moveMinutes(4, 4), 78);
    });

    test('가장 짧은 순서: 한 줄로 늘어선 곳은 가까운 순서대로', () {
      const pts = [(lat: 33.5, lng: 126.9), (lat: 33.5, lng: 126.6), (lat: 33.5, lng: 126.75)];
      expect(bestOrder((lat: 33.5, lng: 126.5), pts), [1, 2, 0]);
    });

    test('구간 시간을 수단별로 나눈다', () {
      final out = splitMinutes([
        (minutes: 100, km: 10, move: 'car', ferryMin: 45, hikeMin: 0, via: null),
        (minutes: 300, km: 5, move: 'walk', ferryMin: 0, hikeMin: 270, via: null),
      ]);
      expect(out, {'car': 55, 'walk': 30, 'bike': 0, 'bus': 0, 'hike': 270, 'ferry': 45});
    });

    test('주제에 따라 수단과 길이 바뀐다', () {
      expect(moveOf('올레길'), 'walk');
      expect(moveOf('자전거 섬 일주'), 'bike');
      expect(moveOf(null), 'car');
      expect(trailOf('올레길'), 'olle');
      expect(trailOf('승마'), isNull);
    });

    test('시간 글: 95분 → 1시간 35분', () {
      expect(hoursMinutes(95), '1시간 35분');
      expect(hoursMinutes(120), '2시간');
      expect(hoursMinutes(40), '40분');
    });
  });

  group('RouteController', () {
    Future<RouteController> loaded() async {
      final c = RouteController(api: ContentApi());
      await c.load();
      return c;
    }

    test('우도: 공항 → 성산항까지 차 + 배(15 + 30분)', () async {
      final c = await loaded();
      c.set(fromAirport: true);
      c.toggle('udo');
      expect(c.legs.single.ferryMin, 45);
      expect(c.legs.single.via, isNotNull);
    });

    test('백록담: 들머리까지 차 + 오르기 4시간 30분, 돌아올 땐 내려오기 3시간 30분', () async {
      final c = await loaded();
      c.set(fromAirport: true);
      c.toggle('baengnokdam');
      c.set(returnHome: true);
      expect(c.legs.map((l) => l.hikeMin), [270, 210]);
    });

    test('누른 순서 그대로, 최적화를 켜면 줄어든 시간만큼 짧아진다', () async {
      final c = await loaded();
      for (final id in ['seongsan', 'suwolbong', 'hamdeok', 'udo']) {
        if (c.content!.spots.any((s) => s.id == id)) c.toggle(id);
      }
      final before = c.minutes;
      final saved = c.saved;
      c.set(optimize: true);
      expect(c.minutes, before - saved);
      expect(c.route.map((s) => s.id).toSet(), c.picked.toSet());
    });

    test('주제를 고르면 그 주제의 장소만 보이고, 고른 곳은 남는다', () async {
      final c = await loaded();
      c.toggle('udo');
      c.pickGroup(c.content!.themeGroups.first.title);
      c.pickTopic('한라산 등반');
      expect(c.shown.map((s) => s.id), unorderedEquals(['baengnokdam', 'hallasan', 'gwaneumsa', 'udo']));
      c.pickGroup(c.content!.themeGroups.first.title); // 다시 누르면 닫힘
      expect(c.topic, isNull);
      expect(c.shown.every((s) => !s.extra || c.picked.contains(s.id)), isTrue);
    });

  test('이동 수단을 고르면 그것으로, 주제를 바꾸면 주제 기준으로 돌아간다', () async {
    final c = await loaded();
    expect(c.move, 'car');
    c.pickMove('bike');
    expect(c.move, 'bike');
    c.pickTopic('올레길');
    expect(c.move, 'walk');
  });
  });

  testWidgets('홈: 세 기능만 — 동선 짜기 → 음식 찾기 단추 → 육해공 먹거리 → 언어 걱정 없이, 예전 홈(날씨·추천·AI 카드)은 없다', (tester) async {
    await pumpApp(tester, ContentApi());
    final h = HomeContent.fromJson(homeJson);
    expect(find.byType(PresentationSections), findsOneWidget);
    // 위에서 아래로의 순서
    final scroll = find.byType(Scrollable).first;
    await tester.scrollUntilVisible(find.text(h.text('languageTitle')), 400, scrollable: scroll);
    double y(Finder f) => tester.getTopLeft(f).dy;
    final search = find.text(Brand.dishSearchOpen);
    final food = find.text(h.text('foodTitle'));
    await tester.scrollUntilVisible(search, -400, scrollable: scroll);
    expect(y(search) < y(food), isTrue, reason: '음식 찾기 단추 → 바로 아래 먹거리 제목');
    expect(y(search) < y(find.text(h.text('languageTitle'))), isTrue);
    expect(find.text(Brand.routeOpen, skipOffstage: false), findsOneWidget);
    expect(find.text(h.text('legendTitle'), skipOffstage: false), findsNothing);
    expect(find.text('실내 코스 보기', skipOffstage: false), findsNothing);

    // 단추 위치는 화면 크기에 따라 아래 탭 막대에 걸릴 수 있어, 단추의 동작을 직접 부릅니다.
    final button = find.ancestor(of: find.text(Brand.routeOpen, skipOffstage: false), matching: find.byWidgetPredicate((w) => w is ButtonStyleButton, skipOffstage: false));
    tester.widget<ButtonStyleButton>(button).onPressed!();
    await tester.pumpAndSettle();
    expect(find.byType(RouteScreen), findsOneWidget);
    expect(find.text(RouteContent.fromJson(routeJson).text('empty')), findsOneWidget); // 아직 고른 곳이 없음
  });

  testWidgets('홈: 맨 아래에 작은 "웹에서 자세히 보기" 단추가 있고, 웹 서비스 주소를 가리킨다', (tester) async {
    await pumpApp(tester, ContentApi());
    final scroll = find.byType(Scrollable).first;
    await tester.scrollUntilVisible(find.byKey(const ValueKey('detail-link')), 600, scrollable: scroll);
    expect(find.text('웹에서 자세히 보기'), findsOneWidget);
    expect(Brand.detailUrl, 'https://jeju-hanbakwi-git-my-jeju-imhyunbin.vercel.app/');
  });

  testWidgets('홈: 동선 단추 바로 밑에 제주 지도가 있고, 누르면 동선 짜기가 열린다', (tester) async {
    await pumpApp(tester, ContentApi());
    final map = find.byType(RouteMap, skipOffstage: false);
    expect(map, findsOneWidget);
    double y(Finder f) => tester.getTopLeft(f).dy;
    expect(y(find.text(Brand.routeOpen)) < y(map), isTrue);
    expect(y(map) < y(find.text(Brand.dishSearchOpen, skipOffstage: false)), isTrue);
    tester.widget<RouteMap>(map).onTap!();
    await tester.pumpAndSettle();
    expect(find.byType(RouteScreen), findsOneWidget);
  });

  test('QR: 웹 주소만 열고, 다른 글은 열지 않는다', () {
    expect(qrLink(' https://www.visitjeju.net/menu?lang=en ')!.host, 'www.visitjeju.net');
    expect(qrLink('http://a.kr'), isNotNull);
    expect(qrLink('WIFI:S:jeju;P:1234;;'), isNull);
    expect(qrLink('tel:0641234567'), isNull);
    expect(qrLink('그냥 글'), isNull);
  });

  testWidgets('홈: 언어·QR 칸에 카메라로 QR 찍기 단추가 있다', (tester) async {
    await pumpApp(tester, ContentApi());
    await tester.scrollUntilVisible(find.text(Brand.qrScan), 500, scrollable: find.byType(Scrollable).first);
    expect(find.text(Brand.qrScan), findsOneWidget);
  });

  testWidgets('홈: 자료를 못 받아도 앱이 죽지 않고 "다시 시도" 가 나온다', (tester) async {
    await pumpApp(tester, ContentApi(failHome: true));
    expect(find.text('다시 시도'), findsOneWidget);
  });

  testWidgets('동선 짜기: 아무것도 안 골랐을 때 안내, 주제 칩으로 장소를 좁힌다', (tester) async {
    await pumpApp(tester, ContentApi());
    final nav = tester.state<NavigatorState>(find.byType(Navigator).first);
    nav.push(MaterialPageRoute<void>(builder: (_) => const RouteScreen()));
    await tester.pumpAndSettle();
    final r = RouteContent.fromJson(routeJson);
    expect(find.text(r.text('empty')), findsOneWidget);
    expect(find.text(r.text('optimize')), findsOneWidget);
  });

  test('권역: 그 권역 관광지만 고르고, 지도의 city 는 소개의 north 로 잇는다', () {
    final r = RouteContent.fromJson(routeJson);
    final legend = HomeContent.fromJson(homeJson).legend;
    final east = spotsInRegion(r.spots, 'east');
    expect(east.map((s) => s.name), contains('성산일출봉'));
    expect(east.every((s) => s.region == 'east'), isTrue);
    expect(regionIntro(legend, 'city')!.id, 'north');
    expect(regionIntro(legend, 'west')!.description, isNotEmpty);
    expect(regionIntro(legend, 'hallasan'), isNull); // 소개가 없는 권역
  });

  test('권역: 고르면 그 권역은 솟아오르고 나머지는 흐리게(명소는 그대로 다 보임), 다시 누르면 닫히고, 취향 주제와는 하나만', () async {
    final c = RouteController(api: ContentApi());
    await c.load();
    final before = c.shown.length;
    c.pickRegion('west');
    expect(c.shown.length, before); // 숨기지 않고 흐리게만
    expect(regionLook(c.region, 'west'), RegionLook.raised);
    expect(regionLook(c.region, 'east'), RegionLook.dim);
    expect(regionLook(null, 'east'), RegionLook.normal);
    c.pickTopic(c.content!.topicSpots.keys.first);
    expect(c.region, isNull);
    c.pickRegion('west');
    expect(c.topic, isNull);
    c.pickRegion('west');
    expect(c.region, isNull);
    expect(c.focus, isEmpty);
  });

  testWidgets('동선 짜기: 권역을 누르면 소개와 관광지가 나오고, 관광지를 누르면 동선에 담긴다', (tester) async {
    await pumpApp(tester, ContentApi());
    final nav = tester.state<NavigatorState>(find.byType(Navigator).first);
    nav.push(MaterialPageRoute<void>(builder: (_) => const RouteScreen()));
    await tester.pumpAndSettle();
    final scroll = find.byType(Scrollable).first;
    await tester.scrollUntilVisible(find.text('서부'), 300, scrollable: scroll);
    await tester.tap(find.text('서부'));
    await tester.pumpAndSettle();
    final intro = regionIntro(HomeContent.fromJson(homeJson).legend, 'west')!;
    expect(find.text(intro.title), findsOneWidget);
    final osulloc = find.widgetWithText(FilterChip, '🌱 오설록 녹차밭');
    await tester.scrollUntilVisible(osulloc, 200, scrollable: scroll);
    await tester.tap(osulloc);
    await tester.pumpAndSettle();
    expect(tester.widget<FilterChip>(osulloc).selected, isTrue);
  });

  testWidgets('동선 짜기: 처음에 서버가 안 되면, 다시 시도로 지도와 권역 소개를 함께 다시 받는다', (tester) async {
    final api = _FlakyApi();
    await pumpApp(tester, api);
    final nav = tester.state<NavigatorState>(find.byType(Navigator).first);
    nav.push(MaterialPageRoute<void>(builder: (_) => const RouteScreen()));
    await tester.pumpAndSettle();
    expect(find.text('다시 시도'), findsOneWidget);
    api.down = false;
    await tester.tap(find.text('다시 시도'));
    await tester.pumpAndSettle();
    final scroll = find.byType(Scrollable).first;
    await tester.scrollUntilVisible(find.text('서부'), 300, scrollable: scroll);
    await tester.tap(find.text('서부'));
    await tester.pumpAndSettle();
    expect(find.text(regionIntro(HomeContent.fromJson(homeJson).legend, 'west')!.title), findsOneWidget);
  });

  test('올레·자전거길: 도장 칸을 만들고, 찍은 칸만 순서와 상관없이 더한다', () {
    final r = RouteContent.fromJson(routeJson);
    final olle = stampCells('olle', r.trails['olle']!);
    final bike = stampCells('bike', r.trails['bike']!);
    expect(olle, hasLength(22)); // 21코스 + 우도 1-1
    expect(olle.first.label, '1코스');
    expect(olle.first.to, '광치기해변');
    expect(olle[20].to, '시흥초등학교'); // 21코스는 1코스 시작점으로
    expect(olle.last.id, '1-1');
    expect(bike, hasLength(10));
    expect(bike.last.label, '⑩→①');

    final none = stampProgress(olle, []);
    expect(none.totalKm, 352.5); // 339.3 + 우도 13.2(공식 거리)
    expect(none.percent, 0);
    final some = stampProgress(olle, ['21', '1-1', '1', '99']); // 모르는 칸(99)은 셈에서 뺌
    expect(some.count, 3);
    expect(some.doneKm, 39.6);
    expect(some.percent, 11);
    expect((some.doneLo, some.doneHi), (11.0, 14.0));
    final all = stampProgress(olle, [for (final c in olle) c.id]);
    expect((all.percent, all.leftLo, all.leftHi), (100, 0.0, 0.0));

    expect(toggleStamp(['3', '5'], '3'), ['5']);
    expect(toggleStamp([], '3'), ['3']);
    expect(parseStamps(null, ['①']), isEmpty);
    expect(parseStamps('{oops', ['①']), isEmpty);
    expect(parseStamps('["①","①","x",3,"⑤"]', ['①', '⑤']), ['①', '⑤']);
  });

  test('주제별 큰길: 한라산 등반은 평화로·번영로·비자림로를 숨기고, 올레·자전거는 모두 숨긴다', () {
    final roads = RouteContent.fromJson(routeJson).roads;
    List<String> names(String? t) => [for (final r in roadsFor(t, roads)) r.name];
    expect(names(null), hasLength(6));
    expect(names('승마'), hasLength(6));
    expect(names('한라산 등반'), unorderedEquals(['1100도로', '5·16도로']));
    expect(names('올레길'), isEmpty);
    expect(names('자전거 섬 일주'), isEmpty);
  });

  test('꾹 누르기: 시간만큼 차오르고, 칠할 선은 그 도장 → 다음 도장(우도는 고리)', () {
    expect(stampHoldMs, 1200);
    expect(holdRatio(0), 0);
    expect(holdRatio(600), 0.5);
    expect(holdRatio(5000), 1);
    final r = RouteContent.fromJson(routeJson);
    final olle = r.trails['olle']!;
    expect(stampPath(olle, '1'), [olle.marks[0].at, olle.marks[1].at]);
    expect(stampPath(olle, '21').last, olle.marks.first.at);
    expect(stampPath(olle, '1-1'), olle.loop);
    expect(stampPath(olle, '99'), isEmpty);
  });

  testWidgets('RouteController: 1.2초 전에 떼면 취소, 1.2초 꾹 누르면 찍히고 잠깐 번쩍(freshStamp)', (tester) async {
    final c = RouteController(api: ContentApi());
    await tester.runAsync(c.load);
    c.startHold('olle', '5');
    await tester.pump(const Duration(milliseconds: 600));
    expect(c.holdId, '5');
    expect(c.holdRatio, closeTo(0.5, 0.02));
    expect(c.endHold(), isFalse); // 중간에 뗌 → 취소
    expect(c.stamps['olle'], isEmpty);

    c.startHold('olle', '5');
    await tester.pump(const Duration(milliseconds: 1300));
    expect(c.stamps['olle'], ['5']);
    expect(c.freshStamp, '5');
    expect(c.endHold(), isTrue); // 꾹 누르기로 이미 찍음 → 짧게 누르기 동작은 건너뜀
    await tester.pump(const Duration(milliseconds: 1300));
    expect(c.freshStamp, isNull);
    c.dispose();
  });

  testWidgets('RouteController: 마지막 칸을 꾹 눌러 다 채우면 축하 표시가 켜지고, 단추로 끄고 켤 수 있다', (tester) async {
    final c = RouteController(api: ContentApi());
    await tester.runAsync(c.load);
    final ids = [for (final x in c.stampCellsOf('bike')) x.id];
    for (final id in ids.take(ids.length - 1)) {
      c.toggleStampOf('bike', id);
    }
    c.toggleCongrats(); // 미리 꺼 둠
    expect(c.congratsOn, isFalse);
    c.startHold('bike', ids.last);
    await tester.pump(const Duration(milliseconds: 1300));
    expect(c.stampProgressOf('bike').count, ids.length);
    expect(c.congratsOn, isTrue); // 새로 완주하면 다시 켜짐
    expect(c.completions, 1); // 화면이 지도로 올라가는 신호
    c.toggleCongrats();
    expect(c.congratsOn, isFalse);
    c.endHold();
    c.dispose();
  });

  testWidgets('앱 지도: 자전거 도장판을 다 채우면 지도 가운데 축하 표시가 나온다', (tester) async {
    final c = RouteController(api: ContentApi());
    await tester.runAsync(c.load);
    c.pickTopic('자전거 섬 일주');
    await tester.pumpWidget(MaterialApp(
      home: Scaffold(body: ListenableBuilder(listenable: c, builder: (_, __) => RouteMap(controller: c))),
    ));
    await tester.pump(const Duration(milliseconds: 600));
    expect(find.byKey(const ValueKey('map-congrats')), findsNothing); // 아직 안 채움
    for (final x in c.stampCellsOf('bike')) {
      c.toggleStampOf('bike', x.id);
    }
    await tester.pump(const Duration(milliseconds: 600));
    expect(find.byKey(const ValueKey('map-congrats')), findsOneWidget);
    c.dispose();
  });

  testWidgets('앱 지도: 올레길도 다 채우면 축하 표시가 나오고, 다 채운 채 앱을 다시 켜도 나온다', (tester) async {
    final store = MemoryStampStore();
    final c = RouteController(api: ContentApi(), stampStore: store);
    await tester.runAsync(c.load);
    c.pickTopic('올레길');
    for (final x in c.stampCellsOf('olle')) {
      c.toggleStampOf('olle', x.id);
    }
    await tester.runAsync(() => Future<void>.delayed(Duration.zero));
    c.dispose();

    final again = RouteController(api: ContentApi(), stampStore: store);
    await tester.runAsync(() async {
      await again.load();
      await again.stampsLoaded;
    });
    again.pickTopic('올레길');
    await tester.pumpWidget(MaterialApp(
      home: Scaffold(body: ListenableBuilder(listenable: again, builder: (_, __) => RouteMap(controller: again))),
    ));
    await tester.pump(const Duration(milliseconds: 600));
    expect(again.stampProgressOf('olle').count, again.stampCellsOf('olle').length);
    expect(find.byKey(const ValueKey('map-congrats')), findsOneWidget);
    again.dispose();
  });

  test('RouteController: 도장을 찍고 지우면 저장소에 남고, 다시 켜면 읽어 온다', () async {
    final store = MemoryStampStore();
    final c = RouteController(api: ContentApi(), stampStore: store);
    await c.load();
    c.toggleStampOf('olle', '5');
    c.toggleStampOf('olle', '1-1');
    c.toggleStampOf('olle', '5'); // 다시 누르면 지움
    expect(c.stamps['olle'], ['1-1']);
    expect(c.stampProgressOf('olle').count, 1);
    await Future<void>.delayed(Duration.zero);

    final again = RouteController(api: ContentApi(), stampStore: store);
    await again.load();
    await again.stampsLoaded;
    expect(again.stamps['olle'], ['1-1']);
    again.clearStamps('olle');
    expect(again.stampProgressOf('olle').count, 0);
    c.dispose();
    again.dispose();
  });

  testWidgets('동선 짜기: 올레길을 고르면 도장 칩, 1.2초 꾹 누르면 찍히고 짧게 누르면 지워진다', (tester) async {
    await pumpApp(tester, ContentApi());
    final nav = tester.state<NavigatorState>(find.byType(Navigator).first);
    nav.push(MaterialPageRoute<void>(builder: (_) => const RouteScreen()));
    await tester.pumpAndSettle();
    final c = RouteContent.fromJson(routeJson);
    final group = c.themeGroups.firstWhere((g) => g.items.contains('올레길'));
    final scroll = find.byType(Scrollable).first;
    await tester.scrollUntilVisible(find.text('${group.emoji} ${group.title}'), 300, scrollable: scroll);
    await tester.tap(find.text('${group.emoji} ${group.title}'));
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.text('올레길'), 200, scrollable: scroll);
    await tester.tap(find.text('올레길'));
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.text('1-1코스'), 200, scrollable: scroll);
    expect(find.textContaining('0/22 코스 · 0%'), findsOneWidget);
    expect(find.textContaining('안심 콜센터 ☎ 064-762-2190'), findsOneWidget);
    expect(find.textContaining('Safety Call Center ☎ +82-64-762-2190'), findsOneWidget);
    expect(find.text('QR 길 안내 보기 · 5개 언어'), findsOneWidget);
    // 짧게 누르면 안 찍힘
    await tester.tap(find.text('1-1코스'), warnIfMissed: false);
    await tester.pumpAndSettle();
    expect(find.textContaining('0/22 코스 · 0%'), findsOneWidget);
    // 1.2초 넘게 꾹 누르면 찍힘
    final g = await tester.startGesture(tester.getCenter(find.text('1-1코스')));
    await tester.pump(const Duration(milliseconds: 1300));
    await g.up();
    await tester.pumpAndSettle();
    expect(find.textContaining('1/22 코스 · 4%'), findsOneWidget);
    expect(find.textContaining('이동한 거리 13.2km'), findsOneWidget);
    // 찍힌 칩은 짧게 눌러도 지워짐
    await tester.tap(find.text('✓ 1-1코스'), warnIfMissed: false);
    await tester.pumpAndSettle();
    expect(find.textContaining('0/22 코스 · 0%'), findsOneWidget);
  });

  test('지도 글씨: 출발→도착 앞 3글자, 괄호는 뺌, 출발=도착이면 하나', () {
    expect(shortPlace('시흥초등학교'), '시흥초');
    expect(shortPlace('다락쉼터(애월)'), '다락쉼');
    expect(legCaption('시흥초등학교', '광치기해변'), '시흥초→광치기');
    expect(legCaption('우도', '우도'), '우도');
    expect(shortPlace('Siheung Elementary School'), 'Siheung');
  });

  test('도장판 완주 축하 문구가 올레·자전거 모두 있다', () {
    expect(Brand.stampCongrats, contains('축하합니다'));
    expect(Brand.stampCompleteOlle, contains('올레길'));
    expect(Brand.stampCompleteBike, contains('자전거'));
  });

  testWidgets('동선 짜기: 한라산 권역은 정상 코스 두 길만 넣은 까닭을 보여 준다', (tester) async {
    await pumpApp(tester, ContentApi());
    final nav = tester.state<NavigatorState>(find.byType(Navigator).first);
    nav.push(MaterialPageRoute<void>(builder: (_) => const RouteScreen()));
    await tester.pumpAndSettle();
    final scroll = find.byType(Scrollable).first;
    await tester.scrollUntilVisible(find.widgetWithText(ChoiceChip, '한라산'), 300, scrollable: scroll);
    await tester.tap(find.widgetWithText(ChoiceChip, '한라산'));
    await tester.pumpAndSettle();
    expect(find.textContaining('성판악과 관음사'), findsOneWidget);
  });

  test('권역 색 자리: 자료를 읽고, 누른 자리가 어느 권역 색 안인지 찾는다', () {
    final r = RouteContent.fromJson(routeJson);
    expect(r.regionGlow.keys, containsAll(['west', 'city', 'south', 'east', 'hallasan']));
    expect(r.mapW, 1000);
    const size = Size(500, 280); // 자료 지도의 절반 크기
    Offset at(String id) {
      final p = project(r.regionGlow[id]!.center, r.bounds, size.width, size.height);
      return Offset(p.x, p.y);
    }

    for (final id in ['west', 'east', 'hallasan']) {
      expect(regionAtPoint(r, size, at(id)), id, reason: id);
    }
    expect(regionAtPoint(r, size, const Offset(-200, -200)), isNull); // 바다 밖
    expect(AppColors.regions.keys, containsAll(r.regionGlow.keys)); // 권역마다 색이 있다
  });

  test('권역 모양: 그려 둔 경계선 다각형으로 누른 자리의 권역을 찾고, 바다는 권역이 아니다', () {
    final r = RouteContent.fromJson(routeJson);
    expect(r.regionShape.keys, containsAll(['west', 'city', 'south', 'east', 'hallasan']));
    const size = Size(1000, 560);
    Offset at(double lat, double lng) {
      final p = project((lat: lat, lng: lng), r.bounds, size.width, size.height);
      return Offset(p.x, p.y);
    }

    expect(regionAtPoint(r, size, at(33.5113, 126.493)), 'city'); // 제주공항
    expect(regionAtPoint(r, size, at(33.2522, 126.6228)), 'south'); // 쇠소깍
    expect(regionAtPoint(r, size, at(33.2389, 126.311)), 'west'); // 산방산
    expect(regionAtPoint(r, size, at(33.3617, 126.5292)), 'hallasan'); // 백록담 근처
    expect(regionAtPoint(r, size, at(33.4580, 126.9425)), 'east'); // 성산일출봉
    expect(regionAtPoint(r, size, at(33.57, 126.5)), isNull); // 북쪽 바다
  });

  testWidgets('동선 짜기: 지도에서 권역 색을 누르면 그 권역이 골라지고, 다시 누르면 풀린다', (tester) async {
    await pumpApp(tester, ContentApi());
    final nav = tester.state<NavigatorState>(find.byType(Navigator).first);
    nav.push(MaterialPageRoute<void>(builder: (_) => const RouteScreen()));
    await tester.pumpAndSettle();
    final r = RouteContent.fromJson(routeJson);
    final map = find.byType(RouteMap);
    final box = tester.getRect(map);
    // 서부 권역 색의 이름 자리(명소 점과 겹치지 않는 빈자리)를 누릅니다.
    final p = project(r.regionGlow['west']!.label, r.bounds, box.width, box.height);
    final c = tester.widget<RouteMap>(map).controller;
    await tester.tapAt(box.topLeft + Offset(p.x, p.y));
    await tester.pumpAndSettle();
    expect(c.region, 'west');
    await tester.tapAt(box.topLeft + Offset(p.x, p.y));
    await tester.pumpAndSettle();
    expect(c.region, isNull);
  });
}

/// 처음엔 꺼져 있다가 켜지는 서버.
class _FlakyApi extends ContentApi {
  bool down = true;

  @override
  Future<HomeContent> getHomeContent() async {
    if (down) throw const ApiException('서버에 연결할 수 없어요.');
    return super.getHomeContent();
  }

  @override
  Future<RouteContent> getRouteContent() async {
    if (down) throw const ApiException('서버에 연결할 수 없어요.');
    return super.getRouteContent();
  }
}

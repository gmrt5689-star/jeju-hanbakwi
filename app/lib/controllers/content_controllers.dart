import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../dish_search.dart';
import '../models/content.dart';
import '../models/dishes.dart';
import '../models/route_content.dart';
import '../route_math.dart';
import 'safe_notifier.dart';

/// 홈의 발표 자료(GET /content/home). 실패해도 홈의 다른 부분은 그대로 보이게 따로 불러옵니다.
class HomeContentController extends ChangeNotifier with SafeNotifier {
  HomeContentController({required this.api});

  final ApiClient api;
  bool loading = true;
  String? error;
  HomeContent? content;

  Future<void> load() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      final loaded = await api.getHomeContent();
      if (isDisposed) return;
      content = loaded;
    } on ApiException catch (e) {
      if (isDisposed) return;
      error = e.message;
    }
    loading = false;
    notifyListeners();
  }
}

/// 동선 짜기 상태. 웹 useRoutePlanner 와 같은 규칙:
/// 누른 순서대로 길을 긋고, "가장 짧은 순서" 를 켰을 때만 순서를 다시 계산합니다.
/// 공항에서 첫 곳까지와 돌아오는 길은 차, 명소 사이는 주제에 맞는 수단(걷기·자전거·차).
class RouteController extends ChangeNotifier with SafeNotifier {
  RouteController({required this.api});

  final ApiClient api;
  bool loading = true;
  String? error;
  RouteContent? content;

  final List<String> picked = [];
  bool fromAirport = true;
  bool optimize = false;
  bool returnHome = false;
  String? group;
  String? topic;

  Future<void> load() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      final loaded = await api.getRouteContent();
      if (isDisposed) return;
      content = loaded;
    } on ApiException catch (e) {
      if (isDisposed) return;
      error = e.message;
    }
    loading = false;
    notifyListeners();
  }

  void toggle(String id) {
    picked.contains(id) ? picked.remove(id) : picked.add(id);
    notifyListeners();
  }

  void clear() {
    picked.clear();
    notifyListeners();
  }

  void set({bool? fromAirport, bool? optimize, bool? returnHome}) {
    this.fromAirport = fromAirport ?? this.fromAirport;
    this.optimize = optimize ?? this.optimize;
    this.returnHome = returnHome ?? this.returnHome;
    notifyListeners();
  }

  /// 묶음을 다시 누르면 닫습니다. 묶음을 바꾸면 주제는 풀립니다.
  void pickGroup(String title) {
    group = group == title ? null : title;
    topic = null;
    notifyListeners();
  }

  void pickTopic(String name) {
    topic = topic == name ? null : name;
    notifyListeners();
  }

  String get move => moveOf(topic);

  /// 주제를 눌렀을 때 지도에 띄울 장소 id.
  List<String> get focus => topic == null ? const [] : (content?.topicSpots[topic] ?? const []);

  List<RouteSpot> get shown => content == null ? const [] : shownSpots(content!.spots, focus, picked);

  List<RouteSpot> get _pickedSpots =>
      [for (final id in picked) ...?content?.spots.where((s) => s.id == id)];

  RouteSpotStop? get _airport => content == null ? null : (at: content!.airport.at, ferry: false, hike: false);

  List<RouteSpot> _best() {
    final spots = _pickedSpots;
    final start = fromAirport ? content?.airport.at : null;
    final end = returnHome ? content?.airport.at : null;
    return [for (final i in bestOrder(start, [for (final s in spots) s.at], end)) spots[i]];
  }

  /// 지금 길을 긋는 순서.
  List<RouteSpot> get route => optimize ? _best() : _pickedSpots;

  List<Leg> _legsOf(List<RouteSpot> r) {
    final c = content;
    if (c == null) return const [];
    final legs = <Leg>[];
    RouteSpotStop? prev = fromAirport ? _airport : null;
    var first = true;
    for (final s in r) {
      if (prev != null) legs.add(legBetween(prev, stopOf(s), c, first && fromAirport ? 'car' : move));
      prev = stopOf(s);
      first = false;
    }
    if (returnHome && r.isNotEmpty) legs.add(legBetween(stopOf(r.last), _airport!, c, 'car'));
    return legs;
  }

  /// 구간들(돌아오는 길 포함).
  List<Leg> get legs => _legsOf(route);

  int get minutes => legs.fold(0, (n, l) => n + l.minutes);

  double get km => (legs.fold(0.0, (n, l) => n + l.km) * 10).round() / 10;

  /// 누른 순서 대비 가장 짧은 순서로 줄어드는 시간(분).
  int get saved {
    int total(List<RouteSpot> r) => _legsOf(r).fold(0, (n, l) => n + l.minutes);
    return total(_pickedSpots) - total(_best());
  }
}

/// 음식 찾기: 사전을 한 번 받아 두고, 검색어가 바뀔 때마다 앱 안에서 바로 찾습니다(서버를 다시 부르지 않음).
class DishesController extends ChangeNotifier with SafeNotifier {
  DishesController({required this.api, String query = ''}) : _query = query;

  final ApiClient api;
  bool loading = true;
  String? error;
  DishesContent? content;
  String _query;

  String get query => _query;

  set query(String value) {
    _query = value;
    notifyListeners();
  }

  /// 검색 결과(사전을 아직 못 받았으면 null).
  DishResult? get result => content == null ? null : searchDishes(_query, content!);

  Future<void> load() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      final loaded = await api.getDishesContent();
      if (isDisposed) return;
      content = loaded;
    } on ApiException catch (e) {
      if (isDisposed) return;
      error = e.message;
    }
    loading = false;
    notifyListeners();
  }
}

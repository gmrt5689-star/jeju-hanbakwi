import 'dart:async' show Timer;
import 'dart:convert' show jsonEncode;

import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../dish_search.dart';
import '../ime.dart';
import '../models/content.dart';
import '../models/dishes.dart';
import '../models/route_content.dart';
import '../road_route.dart';
import '../route_math.dart';
import '../route_math.dart' as math show holdRatio;
import 'safe_notifier.dart';
import 'stamp_store.dart';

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
  RouteController({required this.api, StampStore? stampStore}) : stampStore = stampStore ?? MemoryStampStore();

  final ApiClient api;
  final StampStore stampStore;
  bool loading = true;
  String? error;
  RouteContent? content;

  final List<String> picked = [];
  bool fromAirport = false; // 기본: 표시한 첫 곳부터 길을 그음(공항 출발은 켜서 쓰기)
  bool optimize = false;
  bool returnHome = false;
  String? group;
  String? topic;
  String? region; // 고른 권역(지도에서 솟아오르고, 나머지는 흐리게)
  // 올레·자전거길에서 도장 찍은 칸 id(아무 순서로 찍고 지움). 앱을 다시 켜도 남게 stampStore 에 저장합니다.
  final Map<String, List<String>> stamps = {'olle': [], 'bike': []};

  Future<void> load() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      final loaded = await api.getRouteContent();
      if (isDisposed) return;
      content = loaded;
      // 도장은 기다리지 않고 따로 읽습니다(기기 저장소가 늦거나 없어도 지도는 바로 뜨게).
      stampsLoaded = _loadStamps();
    } on ApiException catch (e) {
      if (isDisposed) return;
      error = e.message;
    }
    loading = false;
    notifyListeners();
  }

  /// 저장된 도장을 읽습니다. 칸 목록이 길 자료에 있어서, 자료를 받은 뒤에 읽습니다.
  /// 저장소를 쓸 수 없으면 빈 도장으로 시작합니다(앱은 그대로).
  Future<void> _loadStamps() async {
    for (final k in stamps.keys) {
      try {
        final saved = parseStamps(await stampStore.read(k), _stampIds(k));
        // 읽는 사이에 이미 찍거나 지웠으면 그 값을 남깁니다.
        if (!_stampsTouched.contains(k)) stamps[k] = saved;
      } catch (_) {
        // 저장소를 쓸 수 없으면 빈 도장 그대로.
      }
    }
    if (!isDisposed) notifyListeners();
  }

  /// 저장된 도장을 다 읽으면 끝나는 Future(테스트에서 기다릴 때).
  Future<void> stampsLoaded = Future.value();
  final Set<String> _stampsTouched = {};

  List<String> _stampIds(String k) {
    final t = content?.trails[k];
    return t == null ? const [] : [for (final c in stampCells(k, t)) c.id];
  }

  List<StampCell> stampCellsOf(String k) {
    final t = content?.trails[k];
    return t == null ? const [] : stampCells(k, t);
  }

  StampProgress stampProgressOf(String k) => stampProgress(stampCellsOf(k), stamps[k] ?? const []);

  // 꾹 눌러 찍기: 지금 누르고 있는 칸(holdId)과 채워진 정도(holdRatio). 지도 번호와 칩이 함께 씁니다.
  String? holdId;
  double holdRatio = 0;
  Timer? _holdTimer;
  bool _holdFired = false;
  // 방금 찍은 칸: 도장이 번쩍 나타나고 선이 칠해지는 동안만(1.2초).
  String? freshStamp;
  Timer? _freshTimer;
  // 도장판을 다 채우면 지도 위에 축하 표시를 계속 띄웁니다. 카드의 단추로 끄고 켤 수 있습니다.
  bool congratsOn = true;
  // 도장판을 새로 다 채운 횟수. 화면이 이 숫자가 바뀐 걸 보고 지도(맨 위)로 올라가 축하 표시를 보여 줍니다.
  int completions = 0;

  void toggleCongrats() {
    congratsOn = !congratsOn;
    notifyListeners();
  }
  static const _tick = 16;

  /// 누르기 시작. [stampHoldMs] 동안 떼지 않으면 찍거나 지웁니다.
  void startHold(String k, String id) {
    _holdTimer?.cancel();
    holdId = id;
    holdRatio = 0;
    _holdFired = false;
    _holdTimer = Timer.periodic(const Duration(milliseconds: _tick), (t) {
      holdRatio = math.holdRatio(t.tick * _tick);
      if (holdRatio >= 1) {
        t.cancel();
        holdId = null;
        holdRatio = 0;
        _holdFired = true;
        final was = stamps[k]?.contains(id) ?? false;
        toggleStampOf(k, id);
        if (!was) {
          _flash(id);
          final total = stampCellsOf(k).length;
          // 다 채운 순간에는 켜서 보여 줍니다(전에 껐더라도 새로 완주하면 다시 축하)
          if (total > 0 && (stamps[k]?.length ?? 0) == total) {
            congratsOn = true;
            completions++;
          }
        }
      }
      notifyListeners();
    });
    notifyListeners();
  }

  /// 손을 뗌(또는 스크롤로 취소). 꾹 누르기로 이미 찍었으면 true — 짧게 누르기 동작을 하지 않게.
  bool endHold() {
    final fired = _holdFired;
    _holdFired = false;
    _holdTimer?.cancel();
    if (holdId != null) {
      holdId = null;
      holdRatio = 0;
      notifyListeners();
    }
    return fired;
  }

  void _flash(String id) {
    freshStamp = id;
    _freshTimer?.cancel();
    _freshTimer = Timer(const Duration(milliseconds: 1200), () {
      freshStamp = null;
      notifyListeners();
    });
  }

  @override
  void dispose() {
    _holdTimer?.cancel();
    _freshTimer?.cancel();
    super.dispose();
  }

  void toggleStampOf(String k, String id) => _setStamps(k, toggleStamp(stamps[k] ?? const [], id));

  void clearStamps(String k) => _setStamps(k, []);

  void _setStamps(String k, List<String> done) {
    _stampsTouched.add(k);
    stamps[k] = done;
    notifyListeners();
    // 저장이 안 돼도 이번 화면에서는 기억합니다.
    stampStore.write(k, jsonEncode(done)).catchError((_) {});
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
    moveChoice = null;
    topic = null;
    region = null;
    notifyListeners();
  }

  void pickTopic(String name) {
    topic = topic == name ? null : name;
    moveChoice = null;
    region = null;
    notifyListeners();
  }

  /// 권역을 다시 누르면 닫습니다. 권역과 취향 주제는 한 번에 하나만(둘 다 지도를 좁히니까).
  void pickRegion(String id) {
    region = region == id ? null : id;
    moveChoice = null;
    group = null;
    topic = null;
    notifyListeners();
  }

  /// 이동 수단을 직접 고르면 그것으로, 안 골랐으면 주제에 맞게(주제를 바꾸면 다시 주제 기준).
  String? moveChoice;

  String get move => moveChoice ?? moveOf(topic);

  void pickMove(String m) {
    moveChoice = m;
    notifyListeners();
  }

  /// 주제를 눌렀을 때 지도에 띄울 장소 id.
  /// 권역은 지도를 좁히지 않고, 다른 권역을 흐리게만 합니다(RouteMap 이 regionLook 으로).
  List<String> get focus => topic == null ? const [] : (content?.topicSpots[topic] ?? const []);

  List<RouteSpot> get shown => content == null ? const [] : shownSpots(content!.spots, focus, picked);

  List<RouteSpot> get _pickedSpots =>
      [for (final id in picked) ...?content?.spots.where((s) => s.id == id)];

  RouteSpotStop? get _airport => content == null ? null : (at: content!.airport.at, ferry: false, hike: false);

  List<RouteSpot> _best() {
    final spots = _pickedSpots;
    final start = fromAirport ? content?.airport.at : null;
    final end = returnHome ? content?.airport.at : null;
    return [for (final i in bestOrder(start, [for (final s in spots) s.at], end, roadNetworkOf(content!).km)) spots[i]];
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
      if (prev != null) legs.add(legBetween(prev, stopOf(s), c, first && fromAirport ? (moveChoice ?? 'car') : move));
      prev = stopOf(s);
      first = false;
    }
    if (returnHome && r.isNotEmpty) legs.add(legBetween(stopOf(r.last), _airport!, c, moveChoice ?? 'car'));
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

  /// 둘러볼 때 보여 줄 언어(웹처럼 처음엔 영어). 단추로 다섯 언어 중에서 고릅니다.
  String browseLang = 'en';

  // 손님이 언어 단추를 직접 눌렀는지. 눌렀으면 무엇을 치든(한글·영어로 쳐도) 그 언어로 보여 줍니다.
  // 휴대폰에 일본어·중국어 자판이 없어도 그 나라 말 결과를 볼 수 있게 하려는 것입니다.
  bool _chosen = false;

  // 둘러보기 칩으로 찾은 경우의 언어("青花鱼" 같은 한자 이름은 글자만으로 간체·번체·일본어를 가리기 어려워서).
  String? _pickedLang;

  String get query => _query;

  // 입력기(IME) 흉내: 일본어(あ)는 로마자를 가나로, 중국어(中)는 병음으로 한자 후보를 보여 줍니다.
  ImeMode imeMode = ImeMode.abc;

  void setImeMode(ImeMode m) {
    imeMode = m;
    notifyListeners();
  }

  /// 지금 입력 중인 글에 맞는 후보.
  List<String> get candidates => content == null ? const [] : imeCandidates(imeMode, _query, content!);

  /// 찾는 데 쓰는 말: 중국어는 병음을 치는 동안 첫 후보, 일본어는 끝의 n 을 ん 으로 확정한 글.
  String get _searchQuery {
    if (imeMode == ImeMode.zh && candidates.isNotEmpty) return candidates.first;
    if (imeMode == ImeMode.ja) return finalizeKana(_query);
    return _query;
  }

  /// 손으로 친 검색어.
  set query(String value) {
    _query = value;
    _pickedLang = null;
    notifyListeners();
  }

  /// 둘러보기 칩으로 찾기: 지금 고른 언어로 보여 줍니다.
  void pick(String text) {
    _query = text;
    _pickedLang = text.trim().isEmpty ? null : browseLang;
    notifyListeners();
  }

  /// 언어 단추: 이제부터 이 언어로 보여 줍니다.
  void setBrowseLang(String lang) {
    browseLang = lang;
    _chosen = true;
    notifyListeners();
  }

  /// 검색 결과(사전을 아직 못 받았으면 null).
  DishResult? get result => content == null ? null : searchDishes(_searchQuery, content!);

  /// 화면에 쓰는 언어: 언어 단추를 눌렀으면 그 언어, 아니면 칩으로 찾은 언어 → 검색어 글자로 알아낸 언어.
  String get lang {
    if (_query.trim().isEmpty || _chosen) return browseLang;
    return _pickedLang ?? result?.lang ?? browseLang;
  }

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

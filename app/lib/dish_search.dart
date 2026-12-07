// 음식 사전 검색(화면 없이 테스트하는 순수 함수). 웹 web/src/lib/dishSearch.ts 를 그대로 옮겼습니다.
// 1) 검색어 글자 모양으로 언어를 알아내고, 2) 다섯 언어 이름·다른 표기 어디든 걸리면 찾고,
// 3) 재료에 걸리면 그 재료의 요리를 모두, 요리 이름에만 걸리면 그 요리만 재료 아래에 묶어 돌려줍니다.

import 'models/dishes.dart';

/// 비교용으로 다듬기: 소문자, 띄어쓰기·문장부호 없애기.
String normalizeDish(String text) {
  // 히라가나는 가타카나로 맞춥니다(えび = エビ). 일본어 키보드로 한자 변환 전에 친 글자도 찾으려고.
  final folded = String.fromCharCodes(text.runes.map((r) => r >= 0x3041 && r <= 0x3096 ? r + 0x60 : r));
  return folded.toLowerCase().replaceAll(RegExp(r"[\s()（）·,.'’\-]"), '');
}

/// 한자가 든 일본어 말의 읽는 법(히라가나). 웹 dishSearch.ts 의 READINGS 와 같은 표.
/// 긴 말부터 바꿔서, 한자 말이 모두 가나로 바뀐 읽기만 검색 말로 더합니다.
const _readings = <(String, String)>[
  ('参鶏湯', 'サムゲタン'), ('太刀魚', 'たちうお'), ('黒豚', 'くろぶた'), ('海鮮', 'かいせん'), ('海女', 'あま'), ('雲丹', 'うに'),
  ('刺身', 'さしみ'), ('牛肉', 'ぎゅうにく'), ('豚肉', 'ぶたにく'), ('鶏肉', 'とりにく'), ('料理', 'りょうり'), ('新鮮', 'しんせん'),
  ('濃厚', 'のうこう'), ('甘味', 'かんみ'), ('焼き物', 'やきもの'), ('人参', 'にんじん'), ('蕎麦', 'そば'),
  ('甘', 'あま'), ('辛', 'から'), ('口', 'くち'), ('味', 'あじ'), ('肉', 'にく'), ('魚', 'さかな'), ('麺', 'めん'), ('餅', 'もち'),
  ('貝', 'かい'), ('鍋', 'なべ'), ('湯', 'ゆ'), ('飯', 'はん'), ('粥', 'かゆ'), ('汁', 'しる'), ('豚', 'ぶた'), ('鶏', 'とり'),
  ('類', 'るい'), ('焼', 'や'), ('物', 'もの'), ('香', 'こう'), ('鮑', 'あわび'), ('鯖', 'さば'), ('海', 'うみ'), ('牛', 'ぎゅう'),
];

final _kanji = RegExp('[一-鿿]');

/// 한자 말의 읽기(가나). 모르는 한자가 남으면 null(중국어 말 등).
String? readingOf(String word) {
  if (!_kanji.hasMatch(word)) return null;
  var out = word;
  for (final (k, r) in _readings) {
    out = out.split(k).join(r);
  }
  return _kanji.hasMatch(out) ? null : out;
}

/// 말 목록에 읽기(가나)를 더합니다.
List<String> withReadings(List<String> list) => [...list, for (final w in list) if (readingOf(w) case final r?) r];

final _hangul = RegExp('[가-힣]');
final _kana = RegExp('[぀-ヿ]');
final _han = RegExp('[一-鿿]');

/// 검색어가 어느 나라 말인지. 한글 → ko, 가나 → ja, 한자만 → 간체·번체·일본어 중 이름에 더 많이 걸리는 쪽, 나머지 → en.
String detectDishLang(String query, DishesContent c) {
  if (_hangul.hasMatch(query)) return 'ko';
  if (_kana.hasMatch(query)) return 'ja';
  if (_han.hasMatch(query)) {
    final q = normalizeDish(query);
    int hits(String lang) =>
        [...c.dishes.map((d) => d.name[lang] ?? ''), ...c.families.map((f) => f.name[lang] ?? '')]
            .where((n) => normalizeDish(n).contains(q))
            .length;
    return ['zh', 'zh-Hant', 'ja'].reduce((a, b) => hits(b) > hits(a) ? b : a);
  }
  return 'en';
}

List<String> _terms(Map<String, String> name, List<String> aliases) =>
    withReadings([...dishLangs.map((l) => name[l] ?? ''), ...aliases]).map(normalizeDish).where((t) => t.isNotEmpty).toList();

/// 이름 일부를 쳐도("갈치조" → 갈치조림), 이름이 들어간 긴 말을 쳐도("갈치요리" → 갈치) 걸립니다.
bool _matches(String q, List<String> list) =>
    list.any((t) => t.contains(q) || (q.length >= 2 && t.length >= 2 && q.contains(t)));

typedef DishGroup = ({DishFamily family, List<Dish> dishes, bool wholeFamily});

List<String> _wordsOf(DishCategory c) => withReadings([...c.terms, ...c.label.values]);

/// 비슷한 말 묶음: 먼저 똑같은 말("국" → 국물), 없으면 묶음 말이 들어간 긴 말("생선요리" → 생선).
DishCategory? findDishCategory(String query, DishesContent c) {
  final q = normalizeDish(query);
  if (q.isEmpty) return null;
  for (final cat in c.categories) {
    if (_wordsOf(cat).any((t) => normalizeDish(t) == q)) return cat;
  }
  for (final cat in c.categories) {
    final hit = withReadings(cat.terms).any((t) {
      final n = normalizeDish(t);
      return n.length >= 2 && q.contains(n) && q.length <= n.length + 3;
    });
    if (hit) return cat;
  }
  return null;
}

typedef DishResult = ({String lang, List<DishGroup> groups, DishCategory? category});

DishResult searchDishes(String query, DishesContent c) {
  final q = normalizeDish(query);
  final lang = detectDishLang(query, c);
  if (q.isEmpty) return (lang: lang, groups: const [], category: null);

  List<Dish> own(String familyId) => c.dishes.where((d) => d.family == familyId).toList();

  // 묶음 이름을 그대로 쳤으면(생선, fish, 魚 …) 그 묶음의 요리만. ("魚" 가 "鮑魚(전복)" 에 걸리지 않게)
  for (final cat in c.categories) {
    if (_wordsOf(cat).any((t) => normalizeDish(t) == q)) {
      final groups = <DishGroup>[
        for (final f in c.families)
          if (own(f.id).where((d) => cat.dishIds.contains(d.id)).toList() case final ds when ds.isNotEmpty)
            (family: f, dishes: ds, wholeFamily: false),
      ];
      return (lang: lang, groups: groups, category: cat);
    }
  }

  final groups = <DishGroup>[];
  for (final family in c.families) {
    final mine = own(family.id);
    final familyTerms = _terms(family.name, family.aliases);
    if (familyTerms.any((t) => t.contains(q))) {
      groups.add((family: family, dishes: mine, wholeFamily: true));
      continue;
    }
    final narrow = mine.where((d) => _terms(d.name, d.aliases).any((t) => t.contains(q))).toList();
    if (narrow.isNotEmpty) {
      groups.add((family: family, dishes: narrow, wholeFamily: false));
      continue;
    }
    if (_matches(q, familyTerms)) {
      groups.add((family: family, dishes: mine, wholeFamily: true));
      continue;
    }
    final loose = mine.where((d) => _matches(q, _terms(d.name, d.aliases))).toList();
    if (loose.isNotEmpty) groups.add((family: family, dishes: loose, wholeFamily: false));
  }
  // 비슷한 말 묶음에 걸리면 그 묶음의 요리를 더합니다(이미 나온 요리는 그대로).
  final category = findDishCategory(query, c);
  if (category != null) {
    for (final family in c.families) {
      final add = own(family.id).where((d) => category.dishIds.contains(d.id)).toList();
      if (add.isEmpty) continue;
      final i = groups.indexWhere((g) => g.family.id == family.id);
      if (i < 0) {
        groups.add((family: family, dishes: add, wholeFamily: false));
      } else if (!groups[i].wholeFamily) {
        final had = groups[i].dishes;
        groups[i] = (family: family, dishes: own(family.id).where((d) => had.contains(d) || add.contains(d)).toList(), wholeFamily: false);
      }
    }
  }
  return (
    lang: lang,
    groups: [...groups.where((g) => g.wholeFamily), ...groups.where((g) => !g.wholeFamily)],
    category: category,
  );
}

/// 재료별 결과를 대분류(육 → 해 → 공) 아래로 한 번 더 묶습니다.
List<({String groupId, List<DishGroup> families})> dishSections(List<DishGroup> groups, DishesContent c) => [
      for (final g in c.groups)
        if (groups.where((x) => x.family.group == g.id).toList() case final fs when fs.isNotEmpty) (groupId: g.id, families: fs),
    ];

/// 지금 보는 언어와 한국어를 뺀 다른 언어 이름들(같은 글자는 하나만).
List<String> otherDishNames(Map<String, String> name, String lang) {
  final seen = <String>{name[lang] ?? '', name['ko'] ?? ''};
  final out = <String>[];
  for (final l in const ['en', 'ja', 'zh', 'zh-Hant']) {
    final n = name[l] ?? '';
    if (l == lang || n.isEmpty || !seen.add(n)) continue;
    out.add(n);
  }
  return out;
}

/// 맵기 → 고추 그림(0 이면 빈 글).
String spiceMarks(int spice) => '🌶️' * spice.clamp(0, 4);

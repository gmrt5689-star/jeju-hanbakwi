// 음식 찾기 자료(GET /content/dishes). 웹 dishData.ts · dishCategories.ts 와 같은 자료입니다.
// 이름·풀이는 다섯 언어(ko · en · ja · zh · zh-Hant)로 옵니다.

const dishLangs = ['ko', 'en', 'ja', 'zh', 'zh-Hant'];

/// 언어 고르기 단추에 쓰는 이름(그 나라 말로).
const dishLangLabels = {'ko': '한국어', 'en': 'English', 'ja': '日本語', 'zh': '简体中文', 'zh-Hant': '繁體中文'};

/// 언어별 키보드 언어(안드로이드 7 이상에서 키보드에 "이 언어로 칠 거예요" 라고 알려 줌).
/// 휴대폰에 그 언어 키보드가 추가돼 있어야 실제로 바뀝니다.
const dishKeyboardLocales = {
  'ko': ('ko', 'KR'),
  'en': ('en', 'US'),
  'ja': ('ja', 'JP'),
  'zh': ('zh', 'CN'),
  'zh-Hant': ('zh', 'TW'),
};

Map<String, String> _text(Object? j) => {for (final e in (j as Map<String, dynamic>).entries) e.key: e.value as String};

class DishFamily {
  final String id;
  final String group; // land · sea · air
  final Map<String, String> name;
  final List<String> aliases;
  final String emoji;

  const DishFamily({required this.id, required this.group, required this.name, this.aliases = const [], this.emoji = ''});

  factory DishFamily.fromJson(Map<String, dynamic> j) => DishFamily(
        id: j['id'] as String,
        group: j['group'] as String,
        name: _text(j['name']),
        aliases: ((j['aliases'] ?? const []) as List).cast<String>(),
        emoji: (j['emoji'] ?? '') as String,
      );
}

class Dish {
  final String id;
  final String family;
  final Map<String, String> name;
  final Map<String, String> desc;
  final List<String> aliases;
  final int spice; // 맵기 0~4
  final String? photo;
  final String emoji;

  const Dish({
    required this.id,
    required this.family,
    required this.name,
    required this.desc,
    this.aliases = const [],
    this.spice = 0,
    this.photo,
    this.emoji = '',
  });

  factory Dish.fromJson(Map<String, dynamic> j) => Dish(
        id: j['id'] as String,
        family: j['family'] as String,
        name: _text(j['name']),
        desc: _text(j['desc']),
        aliases: ((j['aliases'] ?? const []) as List).cast<String>(),
        spice: ((j['spice'] ?? 0) as num).toInt(),
        photo: j['photo'] as String?,
        emoji: (j['emoji'] ?? '') as String,
      );
}

/// 비슷한 말 묶음(생선·매운 …). [dishIds] 는 서버가 웹의 규칙으로 미리 골라 둔 요리.
class DishCategory {
  final String id;
  final String kind; // type(종류) · taste(맛)
  final String emoji;
  final Map<String, String> label;
  final List<String> terms;
  final List<String> dishIds;

  const DishCategory({
    required this.id,
    required this.kind,
    required this.emoji,
    required this.label,
    required this.terms,
    required this.dishIds,
  });

  factory DishCategory.fromJson(Map<String, dynamic> j) => DishCategory(
        id: j['id'] as String,
        kind: j['kind'] as String,
        emoji: (j['emoji'] ?? '') as String,
        label: _text(j['label']),
        terms: (j['terms'] as List).cast<String>(),
        dishIds: (j['dishIds'] as List).cast<String>(),
      );
}

class DishesContent {
  final Map<String, dynamic> copy;
  final Map<String, Map<String, String>> ui; // 언어 → showing · noResult · ko
  final List<String> examples;
  final List<({String id, Map<String, String> name, String emoji})> groups;
  final List<DishFamily> families;
  final List<Dish> dishes;
  final List<DishCategory> categories;
  /// 첫 화면의 제주 사투리 예시: 언어별 제목·안내(ui), 말마다 사투리·읽는 법·언어별 뜻.
  final Map<String, Map<String, String>> dialectUi;
  final List<({String ko, String roman, Map<String, String> meaning})> dialect;

  const DishesContent({
    required this.copy,
    required this.ui,
    required this.examples,
    required this.groups,
    required this.families,
    required this.dishes,
    required this.categories,
    this.dialectUi = const {},
    this.dialect = const [],
  });

  String text(String key) => (copy[key] ?? '').toString();

  factory DishesContent.fromJson(Map<String, dynamic> j) => DishesContent(
        copy: j['copy'] as Map<String, dynamic>,
        ui: {for (final e in (j['ui'] as Map<String, dynamic>).entries) e.key: _text(e.value)},
        examples: (j['examples'] as List).cast<String>(),
        groups: [
          for (final g in j['groups'] as List)
            (id: (g as Map<String, dynamic>)['id'] as String, name: _text(g['name']), emoji: (g['emoji'] ?? '') as String),
        ],
        families: (j['families'] as List).map((e) => DishFamily.fromJson(e as Map<String, dynamic>)).toList(),
        dishes: (j['dishes'] as List).map((e) => Dish.fromJson(e as Map<String, dynamic>)).toList(),
        categories: (j['categories'] as List).map((e) => DishCategory.fromJson(e as Map<String, dynamic>)).toList(),
        dialectUi: {
          for (final e in (((j['dialect'] as Map<String, dynamic>?)?['ui'] ?? const {}) as Map<String, dynamic>).entries)
            e.key: _text(e.value),
        },
        dialect: [
          for (final p in ((j['dialect'] as Map<String, dynamic>?)?['phrases'] ?? const []) as List)
            (
              ko: (p as Map<String, dynamic>)['ko'] as String,
              roman: (p['roman'] ?? '') as String,
              meaning: _text(p['meaning']),
            ),
        ],
      );
}

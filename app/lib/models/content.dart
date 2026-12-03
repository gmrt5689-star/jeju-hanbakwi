// 발표 첫 화면 자료(GET /content/home). 웹과 같은 자료를 서버에서 받아 앱이 그립니다.
// 모양은 docs/api.md 의 "/content/home" 을 따릅니다. 앱이 그리는 것만 꺼내 둡니다.

/// 사진 한 장. [src] 는 "/photos/content/xxx.jpg" 처럼 서버 안의 주소입니다.
class Photo {
  final String src;
  final String alt;
  final String credit;

  const Photo({required this.src, required this.alt, required this.credit});

  static Photo? fromJson(Object? json) {
    if (json is! Map<String, dynamic>) return null;
    return Photo(src: json['src'] as String, alt: (json['alt'] ?? '') as String, credit: (json['credit'] ?? '') as String);
  }
}

/// 권역 카드 한 장(서·남·동·북).
class LegendSpot {
  final String id;
  final String title;
  final String place;
  final Photo? photo;
  final Photo? sidePhoto;
  final String scenery;
  final ({String title, String text})? story;

  const LegendSpot({
    required this.id,
    required this.title,
    required this.place,
    this.photo,
    this.sidePhoto,
    required this.scenery,
    this.story,
  });

  factory LegendSpot.fromJson(Map<String, dynamic> json) {
    final story = json['story'] as Map<String, dynamic>?;
    return LegendSpot(
      id: json['id'] as String,
      title: json['title'] as String,
      place: (json['place'] ?? '') as String,
      photo: Photo.fromJson(json['photo']),
      sidePhoto: Photo.fromJson(json['sidePhoto']),
      scenery: (json['scenery'] ?? '') as String,
      story: story == null ? null : (title: story['title'] as String, text: story['text'] as String),
    );
  }
}

class LegendGroup {
  final String id;
  final String title;
  final String description;
  final List<LegendSpot> spots;

  const LegendGroup({required this.id, required this.title, required this.description, required this.spots});

  factory LegendGroup.fromJson(Map<String, dynamic> json) => LegendGroup(
        id: json['id'] as String,
        title: json['title'] as String,
        description: (json['description'] ?? '') as String,
        spots: (json['spots'] as List).map((e) => LegendSpot.fromJson(e as Map<String, dynamic>)).toList(),
      );
}

/// 공항에서 권역까지(1시간 섬).
class RegionTime {
  final String name;
  final String area;
  final String mountain;
  final String sea;
  final String activity;
  final int carMinutes;
  final int busMinutes;

  const RegionTime({
    required this.name,
    required this.area,
    required this.mountain,
    required this.sea,
    required this.activity,
    required this.carMinutes,
    required this.busMinutes,
  });

  factory RegionTime.fromJson(Map<String, dynamic> json) {
    final m = json['minutes'] as Map<String, dynamic>;
    return RegionTime(
      name: json['name'] as String,
      area: json['area'] as String,
      mountain: json['mountain'] as String,
      sea: json['sea'] as String,
      activity: json['activity'] as String,
      carMinutes: (m['car'] as num).toInt(),
      busMinutes: (m['bus'] as num).toInt(),
    );
  }
}

class FoodGroup {
  final String title;
  final String subtitle;
  final String emoji;
  final List<String> items;
  final String note;

  const FoodGroup({required this.title, required this.subtitle, required this.emoji, required this.items, required this.note});

  factory FoodGroup.fromJson(Map<String, dynamic> json) => FoodGroup(
        title: json['title'] as String,
        subtitle: (json['subtitle'] ?? '') as String,
        emoji: ((json['emoji'] as Map<String, dynamic>?)?['char'] ?? '') as String,
        items: (json['items'] as List).cast<String>(),
        note: (json['note'] ?? '') as String,
      );
}

class TripGroup {
  final String emoji;
  final String title;
  final List<({String name, String? badge})> items;
  final String? note;

  const TripGroup({required this.emoji, required this.title, required this.items, this.note});

  factory TripGroup.fromJson(Map<String, dynamic> json) => TripGroup(
        emoji: json['emoji'] as String,
        title: json['title'] as String,
        items: [
          for (final e in json['items'] as List)
            (name: (e as Map<String, dynamic>)['name'] as String, badge: e['badge'] as String?),
        ],
        note: json['note'] as String?,
      );
}

class HomeContent {
  final Map<String, dynamic> copy;
  final List<({int year, int domestic, int foreign})> visitorTrend;
  final List<({String label, double percent})> foreignShare;
  final ({int beforeYear, int before, int afterYear, int after}) thaad;
  final List<RegionTime> regions;
  final ({String title, List<String> paragraphs}) seolmundae;
  final List<LegendGroup> legend;
  final List<FoodGroup> foodGroups;
  final List<({String name, Photo photo})> foodPhotos;
  final List<TripGroup> tripGroups;

  const HomeContent({
    required this.copy,
    required this.visitorTrend,
    required this.foreignShare,
    required this.thaad,
    required this.regions,
    required this.seolmundae,
    required this.legend,
    required this.foodGroups,
    required this.foodPhotos,
    required this.tripGroups,
  });

  /// 문구 하나. 없으면 빈 글(서버 자료가 조금 달라도 화면이 죽지 않게).
  String text(String key) => (copy[key] ?? '').toString();

  /// 문구 목록(qrPoints 처럼 여러 줄인 것).
  List<String> texts(String key) => (copy[key] is List) ? (copy[key] as List).map((e) => e.toString()).toList() : const [];

  factory HomeContent.fromJson(Map<String, dynamic> json) {
    final thaad = json['thaadDrop'] as Map<String, dynamic>;
    final legend = json['seolmundae'] as Map<String, dynamic>;
    return HomeContent(
      copy: json['copy'] as Map<String, dynamic>,
      visitorTrend: [
        for (final e in json['visitorTrend'] as List)
          (
            year: ((e as Map<String, dynamic>)['year'] as num).toInt(),
            domestic: (e['domestic'] as num).toInt(),
            foreign: (e['foreign'] as num).toInt(),
          ),
      ],
      foreignShare: [
        for (final e in json['foreignShare2025'] as List)
          (label: (e as Map<String, dynamic>)['label'] as String, percent: (e['percent'] as num).toDouble()),
      ],
      thaad: (
        beforeYear: (thaad['beforeYear'] as num).toInt(),
        before: (thaad['before'] as num).toInt(),
        afterYear: (thaad['afterYear'] as num).toInt(),
        after: (thaad['after'] as num).toInt(),
      ),
      regions: (json['regions'] as List).map((e) => RegionTime.fromJson(e as Map<String, dynamic>)).toList(),
      seolmundae: (title: legend['title'] as String, paragraphs: (legend['paragraphs'] as List).cast<String>()),
      legend: (json['legend'] as List).map((e) => LegendGroup.fromJson(e as Map<String, dynamic>)).toList(),
      foodGroups: (json['foodGroups'] as List).map((e) => FoodGroup.fromJson(e as Map<String, dynamic>)).toList(),
      foodPhotos: [
        for (final e in json['foodPhotos'] as List)
          if (Photo.fromJson((e as Map<String, dynamic>)['photo']) case final photo?) (name: e['name'] as String, photo: photo),
      ],
      tripGroups: (json['tripGroups'] as List).map((e) => TripGroup.fromJson(e as Map<String, dynamic>)).toList(),
    );
  }
}

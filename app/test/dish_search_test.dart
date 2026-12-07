// 음식 찾기: 웹 dishSearch.test.ts 와 같은 경우를 서버의 실제 사전(api/data/content_dishes.json)으로 시험합니다.
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/content_controllers.dart';
import 'package:jeju_hanbakwi/dish_search.dart';
import 'package:jeju_hanbakwi/ime.dart';
import 'package:jeju_hanbakwi/models/dishes.dart';
import 'package:jeju_hanbakwi/screens/dish_search_screen.dart';

import 'content_test.dart' show ContentApi;
import 'screens_test.dart' show pumpApp;

final dishesJson = jsonDecode(File('../api/data/content_dishes.json').readAsStringSync()) as Map<String, dynamic>;
final dict = DishesContent.fromJson(dishesJson);

List<String> ids(String q) => searchDishes(q, dict).groups.expand((g) => g.dishes).map((d) => d.id).toList();

/// 음식 사전까지 돌려주는 가짜 서버.
class DishApi extends ContentApi {
  @override
  Future<DishesContent> getDishesContent() async => dict;
}

void main() {
  test('언어 알아내기: 글자 모양, 한자만이면 더 많이 걸리는 쪽', () {
    expect(detectDishLang('갈치', dict), 'ko');
    expect(detectDishLang('タチウオ', dict), 'ja');
    expect(detectDishLang('hairtail', dict), 'en');
    expect(detectDishLang('带鱼', dict), 'zh');
    expect(detectDishLang('黒豚', dict), 'ja');
    expect(detectDishLang('鮑魚', dict), 'zh-Hant');
  });

  test('재료를 치면 그 재료의 요리 모두, 어느 나라 말로 쳐도 같다', () {
    final galchi = searchDishes('갈치', dict).groups.first;
    expect(galchi.family.id, 'galchi');
    expect(galchi.wholeFamily, isTrue);
    expect(ids('mackerel'), ['mackerel-gui', 'mackerel-hoe']);
    for (final q in ['hairtail', 'タチウオ', '带鱼', '帶魚', 'cutlassfish']) {
      expect(ids(q), ids('갈치'), reason: q);
    }
  });

  test('요리 이름 일부면 그 요리만, 긴 말·다른 표기·대소문자도 찾는다', () {
    final g = searchDishes('고등어구', dict).groups;
    expect(g, hasLength(1));
    expect(g.single.wholeFamily, isFalse);
    expect(g.single.dishes.map((d) => d.id), ['mackerel-gui']);
    expect(ids('갈치요리'), contains('galchi-jorim'));
    expect(ids('흑돼지'), contains('black-pork'));
    expect(ids('haenyeo'), contains('seafood-platter'));
    expect(ids('BLACKPORK'), contains('black-pork'));
    expect(ids('   '), isEmpty);
    expect(ids('pizza'), isEmpty);
  });

  test('묶음 이름(생선·fish·魚)이면 그 묶음의 요리만', () {
    const fish = ['galchi-jorim', 'mackerel-gui', 'mackerel-hoe'];
    for (final q in ['생선', '물고기', 'fish', '魚', '鱼']) {
      expect(ids(q)..sort(), [...fish]..sort(), reason: q);
    }
    expect(searchDishes('fish', dict).category?.id, 'fish');
  });

  test('육 → 해 → 공 순서로 묶는다, 맵기는 고추 그림', () {
    expect(dishSections(searchDishes('haenyeo', dict).groups, dict).map((s) => s.groupId), ['sea']);
    expect(dishSections(searchDishes('noodle', dict).groups, dict).map((s) => s.groupId), ['land', 'sea']);
    expect(spiceMarks(2), '🌶️🌶️');
    expect(spiceMarks(0), '');
  });

  test('언어: 단추를 안 눌렀으면 글자 모양으로, 눌렀으면 무엇을 치든 그 언어로', () async {
    final c = DishesController(api: DishApi());
    await c.load();
    expect(c.lang, 'en');
    c.query = '갈치';
    expect(c.lang, 'ko'); // 아직 단추를 안 눌렀으니 글자 모양으로
    c.setBrowseLang('ja');
    expect(c.lang, 'ja');
    c.query = 'mackerel'; // 일본어 자판이 없어 영어로 쳐도
    expect(c.lang, 'ja');
    expect(c.result!.groups.single.family.id, 'mackerel');
    c.setBrowseLang('zh-Hant');
    c.query = '고등어';
    expect(c.lang, 'zh-Hant');
  });

  testWidgets('화면: 日本語 를 고르면 둘러보기·결과가 일본어로', (tester) async {
    await pumpApp(tester, DishApi());
    final nav = tester.state<NavigatorState>(find.byType(Navigator).first);
    nav.push(MaterialPageRoute<void>(builder: (_) => const DishSearchScreen()));
    await tester.pumpAndSettle();
    await tester.tap(find.text('日本語'));
    await tester.pumpAndSettle();
    // 키보드에도 일본어로 칠 거라고 알린다
    expect(tester.widget<TextField>(find.byType(TextField)).hintLocales, [const Locale('ja', 'JP')]);
    final saba = dict.families.firstWhere((f) => f.id == 'mackerel');
    await tester.scrollUntilVisible(find.text('${saba.emoji} ${saba.name['ja']}'), 300, scrollable: find.byType(Scrollable).first);
    await tester.tap(find.text('${saba.emoji} ${saba.name['ja']}'));
    await tester.pumpAndSettle();
    expect(find.text(dict.ui['ja']!['showing']!), findsOneWidget);
    expect(find.textContaining('${dict.ui['ja']!['ko']}: 고등어'), findsWidgets);

    // 일본어를 고른 채 한글로 쳐도 일본어로
    await tester.enterText(find.byType(TextField), '갈치');
    await tester.pumpAndSettle();
    expect(find.text(dict.ui['ja']!['showing']!), findsOneWidget);
  });

  testWidgets('화면: 예시 검색어를 누르면 그 언어로 결과와 한국어 이름이 함께 나온다', (tester) async {
    await pumpApp(tester, DishApi());
    final nav = tester.state<NavigatorState>(find.byType(Navigator).first);
    nav.push(MaterialPageRoute<void>(builder: (_) => const DishSearchScreen()));
    await tester.pumpAndSettle();
    expect(find.text('English'), findsOneWidget);
    expect(find.textContaining('다음 업데이트 때 추가돼요'), findsOneWidget);

    await tester.tap(find.text('mackerel'));
    await tester.pumpAndSettle();
    expect(find.text(dict.ui['en']!['showing']!), findsOneWidget);
    expect(find.textContaining('In Korean: 고등어'), findsWidgets);

    // 예시 검색어는 손으로 친 것처럼 글자 모양으로 언어를 정합니다: ウニ → 일본어
    await tester.enterText(find.byType(TextField), '');
    await tester.pumpAndSettle();
    await tester.tap(find.text('ウニ'));
    await tester.pumpAndSettle();
    expect(find.text(dict.ui['ja']!['showing']!), findsOneWidget);

    await tester.enterText(find.byType(TextField), 'pizza');
    await tester.pumpAndSettle();
    expect(find.text(dict.ui['en']!['noResult']!), findsOneWidget);
  });

  testWidgets('화면: あ 모드에서 amai 를 치면 あまい 로 바뀌고 후보를 누르면 그 말로 찾는다', (tester) async {
    await pumpApp(tester, DishApi());
    final nav = tester.state<NavigatorState>(find.byType(Navigator).first);
    nav.push(MaterialPageRoute<void>(builder: (_) => const DishSearchScreen()));
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const ValueKey('ime-ja')));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), 'amai');
    await tester.pumpAndSettle();
    expect(tester.widget<TextField>(find.byType(TextField)).controller!.text, 'あまい');
    expect(find.byKey(const ValueKey('cand-0')), findsOneWidget);
    await tester.tap(find.byKey(const ValueKey('cand-0')));
    await tester.pumpAndSettle();
    expect(find.text(dict.ui['ja']!['showing']!), findsOneWidget);
  });

  testWidgets('화면: 첫 화면의 제주 사투리 예시가 고른 언어로 뜻을 보여 준다', (tester) async {
    await pumpApp(tester, DishApi());
    final nav = tester.state<NavigatorState>(find.byType(Navigator).first);
    nav.push(MaterialPageRoute<void>(builder: (_) => const DishSearchScreen()));
    await tester.pumpAndSettle();
    expect(dict.dialect, hasLength(2));
    final first = dict.dialect.first;
    expect(find.textContaining(first.meaning['en']!, findRichText: true), findsOneWidget); // 처음은 English
    await tester.tap(find.text('日本語'));
    await tester.pumpAndSettle();
    expect(find.textContaining(first.meaning['ja']!, findRichText: true), findsOneWidget);
    expect(find.textContaining(first.roman, findRichText: true), findsOneWidget);
  });

  group('일본어 가나로 쳐도 찾는다(웹과 같음)', () {
    for (final (kana, kanji) in const [('あまい', '甘い'), ('えび', 'エビ'), ('かいせん', '海鮮'), ('からい', '辛い'), ('ぶた', '豚'), ('くろぶた', '黒豚'), ('らーめん', 'ラーメン'), ('さしみ', '刺身')]) {
      test('$kana == $kanji', () {
        expect(ids(kana), ids(kanji));
      });
    }
    test('가타카나·히라가나는 같은 글자로 본다', () => expect(normalizeDish('えび'), normalizeDish('エビ')));
  });

  group('입력기(IME) 흉내', () {
    test('로마자 → 가나', () {
      expect(romajiToKana('amai'), 'あまい');
      expect(romajiToKana('kaisenn'), 'かいせん');
      expect(romajiToKana('ra-menn'), 'らーめん');
      expect(romajiToKana('konnichiha'), 'こんにちは');
      expect(romajiToKana('ippai'), 'いっぱい');
      expect(romajiToKana('amak'), 'あまk'); // 끝나지 않은 로마자는 기다림
      expect(finalizeKana('かいせn'), 'かいせん');
    });
    test('일본어 후보: あま → 甘い 계열', () {
      expect(imeCandidates(ImeMode.ja, 'あま', dict).any((w) => w.contains('甘')), isTrue);
      expect(imeCandidates(ImeMode.ja, 'あmk', dict), isEmpty);
    });
    test('중국어 후보: tian → 甜, hai → 海', () {
      expect(imeCandidates(ImeMode.zh, 'tian', dict).any((w) => w.contains('甜')), isTrue);
      expect(imeCandidates(ImeMode.zh, 'hai', dict).any((w) => w.contains('海')), isTrue);
      expect(imeCandidates(ImeMode.abc, 'amai', dict), isEmpty);
    });
    test('다른 나라 말 이름은 지금 언어와 한국어를 빼고 같은 글자는 한 번만', () {
      final d = dict.dishes.first;
      final others = otherDishNames(d.name, 'en');
      expect(others, isNot(contains(d.name['en'])));
      expect(others, isNot(contains(d.name['ko'])));
      expect(others.toSet().length, others.length);
    });
  });
}

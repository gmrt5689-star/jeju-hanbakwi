// 음식 찾기: 웹 dishSearch.test.ts 와 같은 경우를 서버의 실제 사전(api/data/content_dishes.json)으로 시험합니다.
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/dish_search.dart';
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

  testWidgets('화면: 예시 검색어를 누르면 그 언어로 결과와 한국어 이름이 함께 나온다', (tester) async {
    await pumpApp(tester, DishApi());
    final nav = tester.state<NavigatorState>(find.byType(Navigator).first);
    nav.push(MaterialPageRoute<void>(builder: (_) => const DishSearchScreen()));
    await tester.pumpAndSettle();
    expect(find.text(dict.text('browse')), findsOneWidget);

    await tester.tap(find.text('mackerel'));
    await tester.pumpAndSettle();
    expect(find.text(dict.ui['en']!['showing']!), findsOneWidget);
    expect(find.textContaining('In Korean: 고등어'), findsWidgets);

    await tester.enterText(find.byType(TextField), 'pizza');
    await tester.pumpAndSettle();
    expect(find.text(dict.ui['en']!['noResult']!), findsOneWidget);
  });
}

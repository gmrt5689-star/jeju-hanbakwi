import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/controllers/chat_controller.dart';
import 'package:jeju_hanbakwi/models/chat.dart';
import 'package:jeju_hanbakwi/models/spot.dart';
import 'package:jeju_hanbakwi/screens/chat_sheet.dart';
import 'package:jeju_hanbakwi/screens/home_shell.dart';

import 'api_client_test.dart' show jsonResponse;
import 'screens_test.dart' show pumpApp;
import 'support.dart';

/// 챗봇 답을 흉내 내는 가짜 서버. 받은 질문과 앞선 대화를 적어 둡니다.
class ChatApi extends FakeApi {
  ChatApi({this.fail});
  final ApiException? fail;
  final calls = <({String message, List<Map<String, String>> history})>[];

  @override
  Future<ChatReply> chat({required String message, List<Map<String, String>> history = const []}) async {
    calls.add((message: message, history: history));
    if (fail != null) throw fail!;
    return ChatReply(answer: '비 오는 날은\n- 만장굴\n- 오설록', sources: [Spot.fromJson(spotJson(title: '만장굴'))]);
  }
}

void main() {
  group('ChatController', () {
    test('보낼 수 있는 질문: 비어 있지 않고 300자 이하, 기다리는 중이 아님', () {
      final c = ChatController(api: ChatApi());
      expect(c.canSend('  '), isFalse);
      expect(c.canSend('제주'), isTrue);
      expect(c.canSend('가' * 301), isFalse);
      c.busy = true;
      expect(c.canSend('제주'), isFalse);
    });

    test('질문과 답이 말풍선으로 쌓이고, 다음 질문에 앞선 대화를 함께 보낸다', () async {
      final api = ChatApi();
      final c = ChatController(api: api);
      await c.send('  비 오는 날? ');
      expect(c.messages.map((m) => m.role), ['user', 'model']);
      expect(c.messages.first.text, '비 오는 날?');
      expect(c.messages.last.sources.single.title, '만장굴');
      expect(api.calls.first.history, isEmpty);

      await c.send('또 있어?');
      expect(api.calls.last.history.map((t) => t['role']), ['user', 'model']);
      expect(c.busy, isFalse);
    });

    test('오류는 안내 말풍선으로 보여 주고, 다음 질문의 대화에는 넣지 않는다', () async {
      final api = ChatApi(fail: const ApiException('x', statusCode: 503));
      final c = ChatController(api: api);
      await c.send('안녕');
      expect(c.messages.last.error, isTrue);
      expect(c.messages.last.text, contains('쉬고 있어요'));
      await c.send('다시');
      expect(api.calls.last.history.map((t) => t['text']), ['안녕']);
    });

    test('서버가 꺼져 있으면(상태 번호 없음) 연결 안내', () {
      expect(ChatController.errorText(const ApiException('x')), contains('연결할 수 없어요'));
      expect(ChatController.errorText(const ApiException('x', statusCode: 422)), contains('300자'));
    });

    test('앞선 대화는 최근 10개만', () {
      final c = ChatController(api: ChatApi());
      for (var i = 0; i < 14; i++) {
        c.messages.add(ChatMessage(role: i.isEven ? 'user' : 'model', text: '$i'));
      }
      expect(c.history().length, 10);
      expect(c.history().first['text'], '4');
    });

    test('답 글: "- " 줄은 목록, 빈 줄은 버림', () {
      final lines = ChatController.splitAnswer('추천해요\n\n- 만장굴\n• 오설록');
      expect(lines.map((l) => l.bullet), [false, true, true]);
      expect(lines.last.text, '오설록');
    });
  });

  test('ApiClient.chat: 질문과 앞선 대화를 POST /chat 으로 보내고 답과 관광지를 읽는다', () async {
    late http.Request seen;
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient((req) async {
        seen = req;
        return jsonResponse({'answer': '좋아요', 'sources': [spotJson(title: '만장굴')]});
      }),
    );
    final r = await api.chat(message: '비', history: [{'role': 'user', 'text': '안녕'}]);
    expect(seen.method, 'POST');
    expect(seen.url.path, '/chat');
    expect(seen.body, contains('"history":[{"role":"user","text":"안녕"}]'));
    expect(r.answer, '좋아요');
    expect(r.sources.single.title, '만장굴');
  });

  testWidgets('화면: 챗봇 창을 열고 예시 질문을 누르면 답과 관광지 칩이 보인다', (tester) async {
    final api = ChatApi();
    await pumpApp(tester, api);
    expect(find.byTooltip(Brand.chatOpen), findsNothing); // 홈에서 단추는 뺐음
    ChatSheet.open(tester.element(find.byType(HomeShell)));
    await tester.pumpAndSettle();
    expect(find.text(Brand.chatGreeting), findsOneWidget);

    await tester.tap(find.text(Brand.chatExamples.first));
    await tester.pumpAndSettle();
    expect(api.calls.single.message, Brand.chatExamples.first);
    expect(find.text('• 만장굴'), findsOneWidget);
    expect(find.text('만장굴 · 동부'), findsOneWidget);
    // 예시 칩은 사라지고 관광지 칩만 (홈 화면 뒤쪽의 칩은 빼고 챗봇 창 안에서만 셉니다)
    expect(find.descendant(of: find.byType(ChatSheet), matching: find.byType(ActionChip)), findsOneWidget);
  });
}

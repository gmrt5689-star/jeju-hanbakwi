import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/chat.dart';
import 'safe_notifier.dart';

/// 챗봇 창의 상태: 말풍선 목록 · 답을 기다리는 중. 웹의 lib/chat.ts 와 같은 규칙을 씁니다.
class ChatController extends ChangeNotifier with SafeNotifier {
  ChatController({required this.api});

  final ApiClient api;

  static const maxChars = 300; // 서버 한도와 같게(docs/api.md)
  static const historyLimit = 10;

  final List<ChatMessage> messages = [];
  bool busy = false;

  /// 보낼 수 있는 질문인지: 비어 있지 않고 300자 이하, 답을 기다리는 중이 아님.
  bool canSend(String text) {
    final t = text.trim();
    return !busy && t.isNotEmpty && t.length <= maxChars;
  }

  /// 서버에 보낼 앞선 대화: 오류 안내는 빼고 최근 10개만.
  List<Map<String, String>> history() {
    final kept = messages.where((m) => !m.error).toList();
    final recent = kept.length > historyLimit ? kept.sublist(kept.length - historyLimit) : kept;
    return recent.map((m) => m.toTurn()).toList();
  }

  /// 질문 하나를 보내고 답을 말풍선으로 더합니다. 실패하면 오류 안내 말풍선을 더합니다(앱은 죽지 않음).
  Future<void> send(String text) async {
    if (!canSend(text)) return;
    final question = text.trim();
    final before = history(); // 이번 질문을 넣기 전의 대화
    messages.add(ChatMessage(role: 'user', text: question));
    busy = true;
    notifyListeners();
    ChatMessage reply;
    try {
      final r = await api.chat(message: question, history: before);
      reply = ChatMessage(role: 'model', text: r.answer, sources: r.sources);
    } on ApiException catch (e) {
      reply = ChatMessage(role: 'model', text: errorText(e), error: true);
    }
    if (isDisposed) return;
    messages.add(reply);
    busy = false;
    notifyListeners();
  }

  void reset() {
    if (busy) return;
    messages.clear();
    notifyListeners();
  }

  /// 오류를 손님이 읽을 안내 글로. 서버가 꺼져 있으면 statusCode 가 null.
  static String errorText(ApiException e) {
    if (e.statusCode == null) return '서버에 연결할 수 없어요. 잠시 뒤 다시 물어봐 주세요.';
    if (e.statusCode == 503) return '지금은 도우미가 쉬고 있어요. (AI 키가 설정되지 않았어요)';
    if (e.statusCode == 422) return '질문이 너무 길어요. 300자 안으로 줄여 주세요.';
    return '도우미가 답하지 못했어요. 잠시 뒤 다시 물어봐 주세요.';
  }

  /// 답 글을 줄 단위로 나눕니다. "- " 로 시작하는 줄은 목록 점으로 그립니다.
  static List<({bool bullet, String text})> splitAnswer(String text) {
    final bullet = RegExp(r'^[-*•]\s+');
    return [
      for (final raw in text.split('\n'))
        if (raw.trim().isNotEmpty)
          bullet.hasMatch(raw.trim())
              ? (bullet: true, text: raw.trim().replaceFirst(bullet, ''))
              : (bullet: false, text: raw.trim()),
    ];
  }
}

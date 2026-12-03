import 'spot.dart';

/// 챗봇 대화의 말풍선 하나. [error] 는 답 대신 보여 준 안내 글이라 서버에 다시 보내지 않습니다.
class ChatMessage {
  final String role; // 'user' · 'model' (서버와 같은 이름)
  final String text;
  final List<Spot> sources; // 답에 나온 관광지(카드로 보여 줌)
  final bool error;

  const ChatMessage({required this.role, required this.text, this.sources = const [], this.error = false});

  bool get isUser => role == 'user';

  /// 서버에 보내는 앞선 대화 한 줄 `{role, text}`.
  Map<String, String> toTurn({int maxChars = 1000}) =>
      {'role': role, 'text': text.length > maxChars ? text.substring(0, maxChars) : text};
}

/// POST /chat 의 응답.
class ChatReply {
  final String answer;
  final List<Spot> sources;

  const ChatReply({required this.answer, this.sources = const []});

  factory ChatReply.fromJson(Map<String, dynamic> json) => ChatReply(
        answer: (json['answer'] ?? '') as String,
        sources: ((json['sources'] ?? const []) as List).map((e) => Spot.fromJson(e as Map<String, dynamic>)).toList(),
      );
}

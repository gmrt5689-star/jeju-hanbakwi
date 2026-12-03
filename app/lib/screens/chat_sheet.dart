import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/chat_controller.dart';
import '../models/chat.dart';
import '../theme.dart';
import 'spot_detail_screen.dart';

/// 챗봇 창. 아래에서 올라오는 시트로 엽니다: [ChatSheet.open].
/// 대화는 서버에 저장하지 않고 이 창이 들고 있다가, 창을 닫으면 사라집니다.
class ChatSheet extends StatefulWidget {
  const ChatSheet({super.key});

  static Future<void> open(BuildContext context) => showModalBottomSheet<void>(
        context: context,
        isScrollControlled: true, // 키보드가 올라와도 입력창이 가려지지 않게
        useSafeArea: true,
        backgroundColor: AppColors.surface,
        shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(AppRadius.card))),
        builder: (_) => const ChatSheet(),
      );

  @override
  State<ChatSheet> createState() => _ChatSheetState();
}

class _ChatSheetState extends State<ChatSheet> {
  ChatController? _chat;
  final _input = TextEditingController();
  final _scroll = ScrollController();

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _chat ??= ChatController(api: AppScope.of(context).api)..addListener(_toBottom);
  }

  @override
  void dispose() {
    _chat?.dispose();
    _input.dispose();
    _scroll.dispose();
    super.dispose();
  }

  // 새 말풍선이 생기면 맨 아래로 내립니다.
  void _toBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scroll.hasClients) _scroll.jumpTo(_scroll.position.maxScrollExtent);
    });
  }

  void _send([String? text]) {
    final chat = _chat!;
    final q = text ?? _input.text;
    if (!chat.canSend(q)) return;
    _input.clear();
    chat.send(q);
  }

  @override
  Widget build(BuildContext context) {
    final chat = _chat!;
    final keyboard = MediaQuery.viewInsetsOf(context).bottom;
    return Padding(
      padding: EdgeInsets.only(bottom: keyboard),
      child: SizedBox(
        height: MediaQuery.sizeOf(context).height * 0.8,
        child: ListenableBuilder(
          listenable: chat,
          builder: (context, _) => Column(
            children: [
              _Header(onReset: chat.messages.isEmpty || chat.busy ? null : chat.reset),
              const Divider(height: 1, color: AppColors.line),
              Expanded(
                child: ListView(
                  controller: _scroll,
                  padding: const EdgeInsets.all(16),
                  children: [
                    const _Bubble(text: Brand.chatGreeting, mine: false),
                    if (chat.messages.isEmpty)
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          for (final q in Brand.chatExamples) ActionChip(label: Text(q), onPressed: () => _send(q)),
                        ],
                      ),
                    for (final m in chat.messages) _MessageView(message: m),
                    if (chat.busy)
                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 8),
                        child: Text(Brand.chatThinking, style: TextStyle(color: AppColors.muted)),
                      ),
                  ],
                ),
              ),
              const Padding(
                padding: EdgeInsets.symmetric(horizontal: 16),
                child: Text(Brand.chatNotice, style: TextStyle(fontSize: 11, color: AppColors.muted)),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(12, 8, 12, 12),
                child: Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _input,
                        maxLength: ChatController.maxChars,
                        textInputAction: TextInputAction.send,
                        onSubmitted: (_) => _send(),
                        decoration: const InputDecoration(hintText: Brand.chatHint, counterText: ''),
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton.filled(
                      tooltip: Brand.chatSend,
                      onPressed: chat.busy ? null : _send,
                      icon: const Icon(Icons.send),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Header extends StatelessWidget {
  const _Header({required this.onReset});

  final VoidCallback? onReset;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 4, 8),
      child: Row(
        children: [
          const Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(Brand.chatTitle, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                Text(Brand.chatSubtitle, style: TextStyle(fontSize: 12, color: AppColors.muted)),
              ],
            ),
          ),
          TextButton(onPressed: onReset, child: const Text(Brand.chatReset)),
          IconButton(tooltip: '닫기', onPressed: () => Navigator.of(context).pop(), icon: const Icon(Icons.close)),
        ],
      ),
    );
  }
}

/// 말풍선 하나와(답이면) 그 아래 관광지 칩.
class _MessageView extends StatelessWidget {
  const _MessageView({required this.message});

  final ChatMessage message;

  @override
  Widget build(BuildContext context) {
    if (message.isUser) return _Bubble(text: message.text, mine: true);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _Bubble(text: message.text, mine: false, error: message.error),
        if (message.sources.isNotEmpty)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Wrap(
              spacing: 6,
              runSpacing: 6,
              children: [
                for (final s in message.sources)
                  ActionChip(
                    avatar: const Icon(Icons.place, size: 16, color: AppColors.primary),
                    label: Text('${s.title} · ${s.area}'),
                    onPressed: () => SpotDetailScreen.open(context, spotId: s.id, initial: s),
                  ),
              ],
            ),
          ),
      ],
    );
  }
}

class _Bubble extends StatelessWidget {
  const _Bubble({required this.text, required this.mine, this.error = false});

  final String text;
  final bool mine;
  final bool error;

  @override
  Widget build(BuildContext context) {
    final lines = mine ? [(bullet: false, text: text)] : ChatController.splitAnswer(text);
    return Align(
      alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
      child: Container(
        margin: const EdgeInsets.only(bottom: 8),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
        constraints: const BoxConstraints(maxWidth: 320),
        decoration: BoxDecoration(
          color: mine ? AppColors.primary : AppColors.sand,
          border: error ? Border.all(color: AppColors.primary) : null,
          borderRadius: BorderRadius.circular(AppRadius.card),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            for (final l in lines)
              Text(l.bullet ? '• ${l.text}' : l.text, style: TextStyle(color: mine ? Colors.white : AppColors.ink, height: 1.4)),
          ],
        ),
      ),
    );
  }
}

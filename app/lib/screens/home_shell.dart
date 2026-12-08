import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../theme.dart';
import 'chat_sheet.dart';
import 'home_screen.dart';

/// 화면을 담는 틀. 지금은 홈 하나만 보여 줍니다(탐색·내 여행·기업 주제·AI 플래너 탭은 뺐습니다. 화면 파일은 남아 있어 다시 넣을 수 있어요).
/// 탭이 2개 이상이면 좁은 화면은 하단 탭, 넓은 화면(웹)은 왼쪽 메뉴를 보여 주고, 하나뿐이면 메뉴 없이 홈만 보여 줍니다.
class HomeShell extends StatelessWidget {
  const HomeShell({super.key});

  static const _tabs = [
    (icon: Icons.home_outlined, selected: Icons.home, label: '홈'),
  ];

  @override
  Widget build(BuildContext context) {
    final shell = AppScope.of(context).shell;
    return ListenableBuilder(
      listenable: shell,
      builder: (context, _) {
        // IndexedStack: 탭을 바꿔도 각 화면이 상태(검색 결과, 입력 중인 글)를 유지합니다.
        final body = IndexedStack(
          index: shell.tab,
          children: const [HomeScreen()],
        );
        final wide = MediaQuery.sizeOf(context).width >= 768;
        // 어느 탭에서든 챗봇을 열 수 있게 오른쪽 아래에 둡니다(웹의 💬 단추와 같은 자리).
        final chatButton = FloatingActionButton(
          tooltip: Brand.chatOpen,
          backgroundColor: AppColors.primary,
          foregroundColor: Colors.white,
          onPressed: () => ChatSheet.open(context),
          child: const Icon(Icons.chat_bubble_outline),
        );
        // 탭이 하나뿐이면 메뉴(NavigationBar·Rail)는 필요 없습니다(2개 미만이면 위젯이 오류를 냅니다).
        if (_tabs.length < 2) {
          // 요청으로 오른쪽 아래 챗봇 단추는 홈에서 뺐습니다(ChatSheet 파일은 남아 있어 다시 달 수 있어요).
          return Scaffold(body: body);
        }
        if (wide) {
          return Scaffold(
            floatingActionButton: chatButton,
            body: Row(
              children: [
                NavigationRail(
                  selectedIndex: shell.tab,
                  onDestinationSelected: shell.goTab,
                  labelType: NavigationRailLabelType.all,
                  backgroundColor: AppColors.surface,
                  leading: const Padding(
                    padding: EdgeInsets.symmetric(vertical: 16),
                    child: Text(Brand.name, style: TextStyle(fontWeight: FontWeight.w800, color: AppColors.primary)),
                  ),
                  destinations: [
                    for (final t in _tabs)
                      NavigationRailDestination(icon: Icon(t.icon), selectedIcon: Icon(t.selected), label: Text(t.label)),
                  ],
                ),
                const VerticalDivider(width: 1, color: AppColors.line),
                Expanded(child: body),
              ],
            ),
          );
        }
        return Scaffold(
          body: body,
          floatingActionButton: chatButton,
          bottomNavigationBar: NavigationBar(
            selectedIndex: shell.tab,
            onDestinationSelected: shell.goTab,
            destinations: [
              for (final t in _tabs)
                NavigationDestination(icon: Icon(t.icon), selectedIcon: Icon(t.selected), label: t.label),
            ],
          ),
        );
      },
    );
  }
}

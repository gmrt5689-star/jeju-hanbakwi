import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/content_controllers.dart';
import '../theme.dart';
import '../widgets/presentation_sections.dart';
import '../widgets/state_views.dart';
import 'route_screen.dart';

/// 홈 화면: 세 기능만 — 동선 짜기 지도 → 음식 찾기 + 육해공 제주 먹거리 → 언어 걱정 없이(QR).
/// 검색은 "탐색" 탭에 있습니다.
/// 불러오기는 [HomeContentController] 가 하고, 이 화면은 그리기만 합니다.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  HomeContentController? _content;
  RouteController? _route; // 동선 단추 밑 지도 미리 보기용

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // AppScope 는 initState 에서 못 꺼내므로, 처음 한 번만 여기서 불러옵니다.
    _content ??= HomeContentController(api: AppScope.of(context).api)..load();
    _route ??= RouteController(api: AppScope.of(context).api)..load();
  }

  @override
  void dispose() {
    _content?.dispose();
    _route?.dispose();
    super.dispose();
  }

  // 홈 내용과 지도를 같이 다시 불러옵니다. (서버가 꺼진 채 켜졌다면 지도도 못 불러왔기 때문)
  Future<void> _reload() async {
    await Future.wait([_content!.load(), if (_route != null) _route!.load()]);
  }

  @override
  Widget build(BuildContext context) {
    final c = _content!;
    return SafeArea(
      child: ListenableBuilder(
        listenable: c,
        builder: (context, _) {
          if (c.loading) return const LoadingView();
          // 서버가 꺼져 있어도 화면이 죽지 않고 "다시 시도" 를 보여 줍니다.
          if (c.content == null) return ErrorView(message: c.error ?? '', onRetry: _reload);
          return RefreshIndicator(
            onRefresh: _reload,
            child: CenteredBody(
              child: ListView(
                padding: const EdgeInsets.fromLTRB(16, 24, 16, 24),
                children: [
                  Text(
                    Brand.greeting,
                    style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w800),
                  ),
                  PresentationSections(
                    content: c.content!,
                    api: AppScope.of(context).api,
                    onOpenRoute: () => RouteScreen.open(context),
                    // 지도는 따로 불러옵니다. 못 불러와도 홈은 그대로 보이게(지도만 빠짐).
                    map: ListenableBuilder(
                      listenable: _route!,
                      builder: (context, _) => _route!.content == null
                          ? const SizedBox.shrink()
                          : RouteMap(controller: _route!, onTap: () => RouteScreen.open(context)),
                    ),
                  ),
                  // 맨 아래에 작게: 누르면 웹 서비스 페이지가 브라우저로 열립니다.
                  Center(
                    child: TextButton(
                      key: const ValueKey('detail-link'),
                      onPressed: () => launchUrl(Uri.parse(Brand.detailUrl), mode: LaunchMode.externalApplication),
                      child: const Text(Brand.detailOpen, style: TextStyle(fontSize: 12, color: AppColors.muted, decoration: TextDecoration.underline)),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}

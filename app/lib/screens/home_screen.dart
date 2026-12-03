import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/content_controllers.dart';
import '../controllers/home_controller.dart';
import '../theme.dart';
import '../widgets/presentation_sections.dart';
import '../widgets/spot_card.dart';
import '../widgets/state_views.dart';
import '../widgets/weather_banner.dart';
import 'route_screen.dart';
import 'spot_detail_screen.dart';

/// 홈 화면: 인사 + 검색 → 날씨 배너 → 테마 칩 → "지금 가기 좋은 곳" → AI 안내 카드 → 발표 흐름(웹 첫 화면과 같은 자료).
/// 불러오기는 [HomeController] 가 하고, 이 화면은 그리기만 합니다.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final _search = TextEditingController();
  late final HomeController _controller;
  // 발표 자료는 따로 불러옵니다: 실패해도 위쪽 홈은 그대로 보이게.
  late final HomeContentController _content;
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // AppScope 는 initState 에서 못 꺼내므로, 처음 한 번만 여기서 불러옵니다.
    if (_started) return;
    _started = true;
    _controller = HomeController(api: AppScope.of(context).api)..load();
    _content = HomeContentController(api: AppScope.of(context).api)..load();
  }

  @override
  void dispose() {
    _controller.dispose();
    _content.dispose();
    _search.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    return SafeArea(
      child: ListenableBuilder(
        listenable: _controller,
        builder: (context, _) => _controller.loading
            ? const LoadingView()
            : _controller.error != null
            ? ErrorView(message: _controller.error!, onRetry: _controller.load)
            : RefreshIndicator(
                onRefresh: () => Future.wait([_controller.load(), _content.load()]),
                child: CenteredBody(
                  child: ListView(
                    padding: const EdgeInsets.fromLTRB(16, 24, 16, 24),
                    children: [
                      Text(
                        Brand.greeting,
                        style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w800),
                      ),
                      const SizedBox(height: 16),
                      SearchPill(
                        controller: _search,
                        hint: Brand.searchHint,
                        onSubmitted: (text) => scope.shell.goExplore(q: text),
                      ),
                      const SizedBox(height: 20),
                      WeatherBanner(weather: _controller.weather, onIndoor: () => scope.shell.goExplore(indoor: true)),
                      const SizedBox(height: 24),
                      _themeChips(scope),
                      const SizedBox(height: 24),
                      Text(
                        '지금 가기 좋은 곳',
                        style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800),
                      ),
                      const SizedBox(height: 12),
                      _spotList(),
                      const SizedBox(height: 24),
                      _aiCard(scope),
                      _presentation(scope),
                    ],
                  ),
                ),
              ),
      ),
    );
  }

  Widget _themeChips(AppScope scope) {
    final themes = _controller.meta?.themes ?? const <String>[];
    return SizedBox(
      height: 44,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: themes.length,
        separatorBuilder: (_, __) => const SizedBox(width: 8),
        itemBuilder: (context, i) => ActionChip(
          label: Text(themes[i]),
          onPressed: () => scope.shell.goExplore(theme: themes[i]),
        ),
      ),
    );
  }

  Widget _spotList() {
    if (_controller.spots.isEmpty) {
      return const Padding(
        padding: EdgeInsets.symmetric(vertical: 24),
        child: Text('아직 보여 드릴 곳이 없어요.', style: TextStyle(color: AppColors.muted)),
      );
    }
    return SizedBox(
      height: SpotCard.height,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: _controller.spots.length,
        separatorBuilder: (_, __) => const SizedBox(width: 12),
        itemBuilder: (context, i) {
          final spot = _controller.spots[i];
          return SizedBox(
            width: 230,
            child: SpotCard(
              spot: spot,
              onTap: () => SpotDetailScreen.open(context, spotId: spot.id, initial: spot),
            ),
          );
        },
      ),
    );
  }

  /// 발표 흐름. 불러오는 중 · 오류(다시 시도) · 자료 순서로 그립니다.
  Widget _presentation(AppScope scope) {
    return ListenableBuilder(
      listenable: _content,
      builder: (context, _) {
        if (_content.loading) {
          return const Padding(padding: EdgeInsets.all(24), child: Center(child: CircularProgressIndicator()));
        }
        final content = _content.content;
        if (content == null) {
          return Padding(
            padding: const EdgeInsets.only(top: 24),
            child: Row(
              children: [
                Expanded(child: Text(_content.error ?? '', style: const TextStyle(color: AppColors.muted))),
                TextButton(onPressed: _content.load, child: const Text('다시 시도')),
              ],
            ),
          );
        }
        return PresentationSections(content: content, api: scope.api, onOpenRoute: () => RouteScreen.open(context));
      },
    );
  }

  Widget _aiCard(AppScope scope) {
    return Card(
      color: AppColors.primary.withValues(alpha: 0.08),
      child: InkWell(
        onTap: () => scope.shell.goPlanner(),
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Row(
            children: [
              const Icon(Icons.auto_awesome, color: AppColors.primary, size: 36),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      Brand.aiCardTitle,
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800),
                    ),
                    const SizedBox(height: 4),
                    const Text(Brand.aiCardBody, style: TextStyle(color: AppColors.muted)),
                  ],
                ),
              ),
              const Icon(Icons.chevron_right),
            ],
          ),
        ),
      ),
    );
  }
}

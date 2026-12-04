import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../theme.dart';
import '../widgets/login_prompt.dart';
import '../widgets/state_views.dart';
import 'my_trips/favorites_tab.dart';

/// 내 여행 화면: 로그인 전엔 안내, 로그인 후엔 찜한 곳.
/// 일정을 저장하던 AI 플래너를 빼서 "저장한 일정" 탭도 뺐습니다(my_trips/trips_tab.dart 는 남겨 다시 넣을 수 있어요).
class MyTripsScreen extends StatelessWidget {
  const MyTripsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = AppScope.of(context).auth;
    return SafeArea(
      child: CenteredBody(
        maxWidth: 900,
        // 로그인·로그아웃이 일어나면 화면이 저절로 바뀝니다.
        child: ListenableBuilder(
          listenable: auth,
          builder: (context, _) => auth.loggedIn ? const _LoggedInView() : const _LoggedOutView(),
        ),
      ),
    );
  }
}

/// 로그인 전: 안내 문구와 "구글로 로그인" 버튼.
class _LoggedOutView extends StatelessWidget {
  const _LoggedOutView();

  @override
  Widget build(BuildContext context) {
    final auth = AppScope.of(context).auth;
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.luggage, size: 56, color: AppColors.primary),
            const SizedBox(height: 16),
            Text('내 여행', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
            const SizedBox(height: 8),
            const Text(
              '로그인하면 마음에 든 곳을 찜해 두고\n언제든 다시 볼 수 있어요.',
              textAlign: TextAlign.center,
              style: TextStyle(color: AppColors.muted),
            ),
            const SizedBox(height: 20),
            if (auth.configured)
              FilledButton.icon(
                onPressed: () async {
                  try {
                    await auth.signInWithGoogle();
                  } catch (_) {
                    if (context.mounted) showSnack(context, '로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.');
                  }
                },
                icon: const Icon(Icons.login),
                label: const Text('구글로 로그인'),
              )
            else
              // Supabase 설정 값이 비어 있는 수업 초반: 앱은 죽지 않고 안내만 보여 줍니다.
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                decoration: BoxDecoration(
                  color: AppColors.surface,
                  borderRadius: BorderRadius.circular(AppRadius.card),
                  border: Border.all(color: AppColors.line),
                ),
                child: const Text(Brand.loginNotReady, style: TextStyle(color: AppColors.muted)),
              ),
          ],
        ),
      ),
    );
  }
}

/// 로그인 후: 계정 줄 + 찜한 곳.
class _LoggedInView extends StatelessWidget {
  const _LoggedInView();

  @override
  Widget build(BuildContext context) {
    final auth = AppScope.of(context).auth;
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 8, 0),
          child: Row(
            children: [
              const Icon(Icons.account_circle_outlined, color: AppColors.muted),
              const SizedBox(width: 8),
              Expanded(child: Text(auth.email ?? '', maxLines: 1, overflow: TextOverflow.ellipsis)),
              TextButton(onPressed: auth.signOut, child: const Text('로그아웃')),
            ],
          ),
        ),
        const Padding(
          padding: EdgeInsets.fromLTRB(16, 8, 16, 4),
          child: Align(
            alignment: Alignment.centerLeft,
            child: Text('찜한 곳', style: TextStyle(fontWeight: FontWeight.w800, color: AppColors.primary)),
          ),
        ),
        const Expanded(child: FavoritesTab()),
      ],
    );
  }
}

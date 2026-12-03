import 'package:flutter/material.dart';

import '../api/api_client.dart';
import '../brand.dart';
import '../models/content.dart';
import '../screens/dish_search_screen.dart';
import '../screens/qr_scan_screen.dart';
import '../theme.dart';

/// 앱 홈의 세 기능: 동선 짜기 지도 → 음식 찾기 + 육해공 제주 먹거리 → 언어 걱정 없이(QR).
/// 문구·사진은 서버(GET /content/home)가 웹과 같은 것을 내줍니다. 이 위젯은 그리기만 합니다.
class PresentationSections extends StatelessWidget {
  const PresentationSections({super.key, required this.content, required this.api, required this.onOpenRoute, this.map});

  final HomeContent content;
  final ApiClient api; // 사진 주소를 전체 주소로 바꾸는 데만 씁니다.
  final VoidCallback onOpenRoute;
  final Widget? map; // 동선 단추 밑 제주 지도 미리 보기. 못 불러오면 null 이라 빠집니다.

  @override
  Widget build(BuildContext context) {
    final c = content;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _Section(title: Brand.routeCardTitle, body: Brand.routeCardBody, children: [
          FilledButton.icon(onPressed: onOpenRoute, icon: const Icon(Icons.map_outlined), label: const Text(Brand.routeOpen)),
          if (map != null) ...[const SizedBox(height: 12), map!],
        ]),
        // 음식 찾기를 "육해공 제주 먹거리" 제목보다 위에: 이름을 몰라도 내 나라 말로 바로 찾게.
        const SizedBox(height: 28),
        FilledButton.icon(
          onPressed: () => DishSearchScreen.open(context),
          icon: const Icon(Icons.search),
          label: const Text(Brand.dishSearchOpen),
        ),
        _Section(title: c.text('foodTitle'), body: c.text('foodDescription'), children: [
          _FoodPhotos(content: c, api: api),
          for (final f in c.foodGroups) _FoodGroupCard(group: f),
        ]),
        _Section(title: c.text('languageTitle'), body: c.text('languageDescription'), children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(c.text('qrTitle'), style: const TextStyle(fontWeight: FontWeight.w800)),
                  const SizedBox(height: 4),
                  Text(c.text('qrDescription'), style: const TextStyle(color: AppColors.muted)),
                  const SizedBox(height: 8),
                  for (final p in c.texts('qrPoints')) Text('• $p'),
                  const SizedBox(height: 12),
                  FilledButton.icon(
                    onPressed: () => QrScanScreen.open(context),
                    icon: const Icon(Icons.qr_code_scanner),
                    label: const Text(Brand.qrScan),
                  ),
                ],
              ),
            ),
          ),
        ]),
      ],
    );
  }
}

class _Section extends StatelessWidget {
  const _Section({required this.title, this.body = '', required this.children});
  final String title;
  final String body;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 28),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(title, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
          if (body.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(body, style: const TextStyle(color: AppColors.muted)),
          ],
          const SizedBox(height: 12),
          ...children,
        ],
      ),
    );
  }
}

/// 서버 사진. 못 불러오면 회색 자리만 남깁니다(서버가 꺼져 있어도 화면이 죽지 않게).
class _ContentPhoto extends StatelessWidget {
  const _ContentPhoto({required this.photo, required this.api, required this.height});
  final Photo photo;
  final ApiClient api;
  final double height;

  @override
  Widget build(BuildContext context) {
    return Image.network(
      api.photoUrl(photo.src),
      height: height,
      width: double.infinity,
      fit: BoxFit.cover,
      semanticLabel: photo.alt,
      errorBuilder: (_, __, ___) => Container(height: height, color: AppColors.line),
    );
  }
}

class _FoodPhotos extends StatelessWidget {
  const _FoodPhotos({required this.content, required this.api});
  final HomeContent content;
  final ApiClient api;

  @override
  Widget build(BuildContext context) {
    if (content.foodPhotos.isEmpty) return const SizedBox.shrink();
    return SizedBox(
      height: 130,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: content.foodPhotos.length,
        separatorBuilder: (_, __) => const SizedBox(width: 8),
        itemBuilder: (context, i) {
          final f = content.foodPhotos[i];
          return SizedBox(
            width: 120,
            child: Column(
              children: [
                ClipRRect(
                  borderRadius: BorderRadius.circular(12),
                  child: _ContentPhoto(photo: f.photo, api: api, height: 100),
                ),
                const SizedBox(height: 4),
                Text(f.name, style: const TextStyle(fontSize: 12), overflow: TextOverflow.ellipsis),
              ],
            ),
          );
        },
      ),
    );
  }
}

class _FoodGroupCard extends StatelessWidget {
  const _FoodGroupCard({required this.group});
  final FoodGroup group;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('${group.emoji} ${group.title}', style: const TextStyle(fontWeight: FontWeight.w800)),
            if (group.subtitle.isNotEmpty) Text(group.subtitle, style: const TextStyle(color: AppColors.muted)),
            const SizedBox(height: 8),
            Wrap(spacing: 6, runSpacing: 6, children: [for (final i in group.items) Chip(label: Text(i))]),
            if (group.note.isNotEmpty) ...[
              const SizedBox(height: 6),
              Text(group.note, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
            ],
          ],
        ),
      ),
    );
  }
}

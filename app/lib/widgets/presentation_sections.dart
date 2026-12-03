import 'package:flutter/material.dart';

import '../api/api_client.dart';
import '../brand.dart';
import '../models/content.dart';
import '../screens/dish_search_screen.dart';
import '../screens/qr_scan_screen.dart';
import '../theme.dart';

/// 웹 첫 화면의 발표 흐름(왜 → 1시간 섬·취향 여행 → 권역 명소 → 먹거리 → 언어·QR)을 앱 홈에 그립니다.
/// 자료는 서버(GET /content/home)가 웹과 같은 것을 내줍니다. 이 위젯은 그리기만 합니다.
class PresentationSections extends StatelessWidget {
  const PresentationSections({super.key, required this.content, required this.api, required this.onOpenRoute});

  final HomeContent content;
  final ApiClient api; // 사진 주소를 전체 주소로 바꾸는 데만 씁니다.
  final VoidCallback onOpenRoute;

  @override
  Widget build(BuildContext context) {
    final c = content;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _Hero(content: c),
        _Section(title: c.text('whyTitle'), lead: c.text('whyHook'), body: c.text('whyDescription'), children: [
          _TrendBars(content: c),
          const SizedBox(height: 16),
          _ShareBars(content: c),
          const SizedBox(height: 12),
          _ThaadCard(content: c),
        ]),
        _Section(title: c.text('regionsTitle'), body: c.text('regionsDescription'), children: [
          for (final r in c.regions) _RegionRow(region: r),
          // 웹처럼 "1시간 섬" 안에 취향 여행 묶음을 둡니다(웹 RegionSection).
          const SizedBox(height: 16),
          Text(c.text('themeTripsTitle'), style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
          if (c.text('themeTripsNote').isNotEmpty) Text(c.text('themeTripsNote'), style: const TextStyle(color: AppColors.muted)),
          for (final t in c.tripGroups) _TripGroupCard(group: t),
          const SizedBox(height: 8),
          FilledButton.icon(onPressed: onOpenRoute, icon: const Icon(Icons.map_outlined), label: const Text('지도에서 동선 짜 보기')),
        ]),
        _Section(title: c.text('legendTitle'), body: c.text('legendDescription'), children: [
          _StoryCard(title: c.seolmundae.title, paragraphs: c.seolmundae.paragraphs),
          for (final g in c.legend) _LegendGroupView(group: g, api: api),
        ]),
        _Section(title: c.text('foodTitle'), body: c.text('foodDescription'), children: [
          _FoodPhotos(content: c, api: api),
          for (final f in c.foodGroups) _FoodGroupCard(group: f),
          const SizedBox(height: 8),
          OutlinedButton.icon(
            onPressed: () => DishSearchScreen.open(context),
            icon: const Icon(Icons.search),
            label: const Text('음식 이름으로 찾아보기 (여러 언어)'),
          ),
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

class _Hero extends StatelessWidget {
  const _Hero({required this.content});
  final HomeContent content;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(top: 8, bottom: 8),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(color: AppColors.secondary, borderRadius: BorderRadius.circular(AppRadius.card)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(content.text('heroTitle'),
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(color: Colors.white, fontWeight: FontWeight.w800)),
          Text(content.text('heroTitleKo'), style: const TextStyle(color: Colors.white70, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          Text(content.text('heroDescription'), style: const TextStyle(color: Colors.white)),
        ],
      ),
    );
  }
}

class _Section extends StatelessWidget {
  const _Section({required this.title, this.lead = '', this.body = '', required this.children});
  final String title;
  final String lead;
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
          if (lead.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(lead, style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.w700)),
          ],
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

/// 가로 막대 한 줄: 이름 · 막대 · 값.
class _Bar extends StatelessWidget {
  const _Bar({required this.label, required this.ratio, required this.value, this.color = AppColors.secondary});
  final String label;
  final double ratio; // 0 ~ 1
  final String value;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 2),
      child: Row(
        children: [
          SizedBox(width: 52, child: Text(label, style: const TextStyle(fontSize: 12))),
          Expanded(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(AppRadius.pill),
              child: LinearProgressIndicator(value: ratio.clamp(0, 1), minHeight: 10, color: color, backgroundColor: AppColors.line),
            ),
          ),
          SizedBox(width: 64, child: Text(value, textAlign: TextAlign.right, style: const TextStyle(fontSize: 12))),
        ],
      ),
    );
  }
}

/// 해마다 온 외국인 관광객(만 명). 2017년 사드 뒤에 크게 줄어든 것이 보이게.
class _TrendBars extends StatelessWidget {
  const _TrendBars({required this.content});
  final HomeContent content;

  @override
  Widget build(BuildContext context) {
    final trend = content.visitorTrend;
    if (trend.isEmpty) return const SizedBox.shrink();
    final top = trend.map((t) => t.foreign).reduce((a, b) => a > b ? a : b);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(content.text('trendTitle'), style: const TextStyle(fontWeight: FontWeight.w700)),
        const SizedBox(height: 6),
        for (final t in trend)
          _Bar(
            label: '${t.year}',
            ratio: t.foreign / top,
            value: '${t.foreign}만',
            color: t.year == content.thaad.afterYear ? AppColors.primary : AppColors.secondary,
          ),
        if (content.text('trendNote').isNotEmpty)
          Text(content.text('trendNote'), style: const TextStyle(fontSize: 12, color: AppColors.muted)),
      ],
    );
  }
}

/// 2025년 외국인 관광객 나라별 비율.
class _ShareBars extends StatelessWidget {
  const _ShareBars({required this.content});
  final HomeContent content;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(content.text('whyForeignLabel'), style: const TextStyle(fontWeight: FontWeight.w700)),
        const SizedBox(height: 6),
        for (final s in content.foreignShare) _Bar(label: s.label, ratio: s.percent / 100, value: '${s.percent}%'),
        if (content.text('whyDependencyNote').isNotEmpty)
          Text(content.text('whyDependencyNote'), style: const TextStyle(fontSize: 12, color: AppColors.muted)),
      ],
    );
  }
}

class _ThaadCard extends StatelessWidget {
  const _ThaadCard({required this.content});
  final HomeContent content;

  @override
  Widget build(BuildContext context) {
    final t = content.thaad;
    return Card(
      color: AppColors.primary.withValues(alpha: 0.08),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(content.text('whyThaadLabel'), style: const TextStyle(fontWeight: FontWeight.w800)),
            const SizedBox(height: 4),
            Text('${t.beforeYear}년 ${t.before}만 명 → ${t.afterYear}년 ${t.after}만 명',
                style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.w800, fontSize: 16)),
            const SizedBox(height: 4),
            Text(content.text('whyThaadNote'), style: const TextStyle(color: AppColors.muted)),
          ],
        ),
      ),
    );
  }
}

class _RegionRow extends StatelessWidget {
  const _RegionRow({required this.region});
  final RegionTime region;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        title: Text('${region.name} · ${region.area}', style: const TextStyle(fontWeight: FontWeight.w700)),
        subtitle: Text('⛰ ${region.mountain}  🌊 ${region.sea}  🎯 ${region.activity}'),
        trailing: Text('🚗 ${region.carMinutes}분\n🚌 ${region.busMinutes}분', textAlign: TextAlign.right),
      ),
    );
  }
}

class _StoryCard extends StatelessWidget {
  const _StoryCard({required this.title, required this.paragraphs});
  final String title;
  final List<String> paragraphs;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ExpansionTile(
        title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
        childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
        children: [for (final p in paragraphs) Padding(padding: const EdgeInsets.only(bottom: 8), child: Text(p))],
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

class _LegendGroupView extends StatelessWidget {
  const _LegendGroupView({required this.group, required this.api});
  final LegendGroup group;
  final ApiClient api;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(group.title, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
          if (group.description.isNotEmpty) Text(group.description, style: const TextStyle(color: AppColors.muted)),
          const SizedBox(height: 8),
          SizedBox(
            height: 340,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: group.spots.length,
              separatorBuilder: (_, __) => const SizedBox(width: 12),
              itemBuilder: (context, i) => SizedBox(width: 240, child: _LegendCard(spot: group.spots[i], api: api)),
            ),
          ),
        ],
      ),
    );
  }
}

class _LegendCard extends StatelessWidget {
  const _LegendCard({required this.spot, required this.api});
  final LegendSpot spot;
  final ApiClient api;

  @override
  Widget build(BuildContext context) {
    final story = spot.story;
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        // 이야기가 있는 카드만 눌러서 펼쳐 봅니다.
        onTap: story == null
            ? null
            : () => showModalBottomSheet<void>(
                  context: context,
                  showDragHandle: true,
                  builder: (_) => Padding(
                    padding: const EdgeInsets.fromLTRB(20, 0, 20, 32),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(story.title, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 18)),
                        const SizedBox(height: 8),
                        Text(story.text),
                      ],
                    ),
                  ),
                ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (spot.photo != null) _ContentPhoto(photo: spot.photo!, api: api, height: 140),
            Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(spot.title, style: const TextStyle(fontWeight: FontWeight.w800)),
                  Text(spot.place, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                  const SizedBox(height: 6),
                  Text(spot.scenery, maxLines: 3, overflow: TextOverflow.ellipsis),
                  if (story != null) ...[
                    const SizedBox(height: 6),
                    Text('📜 ${story.title}', style: const TextStyle(color: AppColors.secondary, fontWeight: FontWeight.w700)),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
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

class _TripGroupCard extends StatelessWidget {
  const _TripGroupCard({required this.group});
  final TripGroup group;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('${group.emoji} ${group.title}', style: const TextStyle(fontWeight: FontWeight.w800)),
            const SizedBox(height: 8),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: [
                for (final i in group.items) Chip(label: Text(i.badge == null ? i.name : '${i.name} · ${i.badge}')),
              ],
            ),
            if (group.note != null) ...[
              const SizedBox(height: 6),
              Text(group.note!, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
            ],
          ],
        ),
      ),
    );
  }
}

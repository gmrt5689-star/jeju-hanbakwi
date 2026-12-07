import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/content_controllers.dart';
import '../dish_search.dart';
import '../ime.dart';
import '../models/dishes.dart';
import '../theme.dart';
import '../widgets/state_views.dart';

/// 제주 음식 찾기(웹 /dishes 와 같은 사전·같은 규칙). 어느 나라 말로 쳐도 같은 공식 번역과 사진이 나옵니다.
/// 검색창이 비면 예시 검색어와 육·해·공 둘러보기, 치면 바로 결과(재료 → 요리).
class DishSearchScreen extends StatefulWidget {
  const DishSearchScreen({super.key});

  static Future<void> open(BuildContext context) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const DishSearchScreen()));

  @override
  State<DishSearchScreen> createState() => _DishSearchScreenState();
}

class _DishSearchScreenState extends State<DishSearchScreen> {
  final _input = TextEditingController();
  final _focus = FocusNode();
  DishesController? _controller;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _controller ??= DishesController(api: AppScope.of(context).api)..load();
  }

  @override
  void dispose() {
    _controller?.dispose();
    _input.dispose();
    _focus.dispose();
    super.dispose();
  }

  static Locale _keyboardLocale(String lang) {
    final (code, country) = dishKeyboardLocales[lang] ?? ('en', 'US');
    return Locale(code, country);
  }

  /// 언어 단추: 키보드가 열려 있으면 닫았다 다시 열어 새 언어 자판이 바로 뜨게 합니다
  /// (키보드는 입력을 새로 시작할 때 언어 힌트를 읽기 때문).
  Future<void> _chooseLang(String lang) async {
    final wasTyping = _focus.hasFocus;
    _controller!.setBrowseLang(lang);
    if (!wasTyping) return;
    _focus.unfocus();
    await Future<void>.delayed(const Duration(milliseconds: 150));
    if (mounted) _focus.requestFocus();
  }

  /// 손으로 칠 때: 일본어(あ) 모드면 로마자를 가나로 바꿔 입력칸에 되돌려 넣습니다(입력기처럼).
  void _onTyped(String v) {
    final c = _controller!;
    if (c.imeMode == ImeMode.ja) {
      final kana = romajiToKana(v);
      if (kana != v) {
        _input.value = TextEditingValue(text: kana, selection: TextSelection.collapsed(offset: kana.length));
      }
      c.query = kana;
    } else {
      c.query = v;
    }
  }

  /// 후보를 누르면 그 말로 찾습니다.
  void _pickCandidate(String w) {
    _input.value = TextEditingValue(text: w, selection: TextSelection.collapsed(offset: w.length));
    _controller!.query = w;
  }

  /// 예시 검색어: 손으로 친 것처럼 글자 모양으로 언어를 알아냅니다(ウニ → 일본어).
  void _type(String text) {
    _input.text = text;
    _controller!.query = text;
  }

  /// 둘러보기 칩으로 찾기: 고른 언어 그대로 보여 줍니다.
  void _search(String text) {
    _input.text = text;
    _controller!.pick(text);
  }

  @override
  Widget build(BuildContext context) {
    final c = _controller!;
    return Scaffold(
      appBar: AppBar(title: Text(c.content?.text('title') ?? '제주 음식 찾기')),
      body: ListenableBuilder(
        listenable: c,
        builder: (context, _) {
          if (c.loading) return const LoadingView();
          if (c.error != null) return ErrorView(message: c.error!, onRetry: c.load);
          final content = c.content!;
          final result = c.result!;
          return CenteredBody(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text(content.text('intro'), style: const TextStyle(color: AppColors.muted)),
                const SizedBox(height: 12),
                TextField(
                  controller: _input,
                  focusNode: _focus,
                  // 고른 언어의 키보드로 바꿔 달라고 알립니다(일본어를 고르면 일본어 자판).
                  hintLocales: [_keyboardLocale(c.lang)],
                  onChanged: _onTyped,
                  textInputAction: TextInputAction.search,
                  decoration: InputDecoration(
                    hintText: content.text('placeholder'),
                    prefixIcon: const Icon(Icons.search),
                    suffixIcon: c.query.isEmpty
                        ? null
                        : IconButton(tooltip: '지우기', icon: const Icon(Icons.close), onPressed: () => _search('')),
                  ),
                ),
                const SizedBox(height: 8),
                // 입력기: ABC(그대로) · あ(영문→일본어 가나) · 中(병음→한자). 후보를 누르면 그 말로 찾습니다.
                Wrap(spacing: 6, runSpacing: 4, crossAxisAlignment: WrapCrossAlignment.center, children: [
                  for (final (m, label) in const [(ImeMode.abc, 'ABC'), (ImeMode.ja, 'あ'), (ImeMode.zh, '中')])
                    ChoiceChip(
                      key: ValueKey('ime-${m.name}'),
                      label: Text(label, style: const TextStyle(fontWeight: FontWeight.w800)),
                      selected: c.imeMode == m,
                      onSelected: (_) => c.setImeMode(m),
                    ),
                  for (final (i, w) in c.candidates.indexed)
                    ActionChip(key: ValueKey('cand-$i'), label: Text('${i + 1} $w'), onPressed: () => _pickCandidate(w)),
                ]),
                const SizedBox(height: 12),
                // 다섯 언어 고르기(웹과 같음). 고른 언어로 둘러보기 이름과 결과가 바뀝니다.
                Wrap(spacing: 6, runSpacing: 4, children: [
                  for (final l in dishLangs)
                    ChoiceChip(label: Text(dishLangLabels[l]!), selected: c.lang == l, onSelected: (_) => _chooseLang(l)),
                ]),
                const SizedBox(height: 4),
                Text(content.text('langNote'), style: const TextStyle(fontSize: 11, color: AppColors.muted)),
                const SizedBox(height: 12),
                if (c.query.trim().isEmpty) ..._browse(content, c.lang) else ..._results(content, result, c.lang),
                const SizedBox(height: 16),
                Text(content.text('note'), style: const TextStyle(fontSize: 12, color: AppColors.muted)),
              ],
            ),
          );
        },
      ),
    );
  }

  /// 비어 있을 때: 제주 사투리 예시 · 예시 검색어 · 맛으로 찾기 · 육해공 둘러보기.
  List<Widget> _browse(DishesContent content, String lang) => [
        if (content.dialect.isNotEmpty) ...[_dialect(content, lang), const SizedBox(height: 16)],
        Text(content.text('examples'), style: const TextStyle(fontWeight: FontWeight.w700)),
        const SizedBox(height: 6),
        Wrap(spacing: 8, runSpacing: 4, children: [
          for (final e in content.examples) ActionChip(label: Text(e), onPressed: () => _type(e)),
        ]),
        const SizedBox(height: 16),
        Text(content.text('byTaste'), style: const TextStyle(fontWeight: FontWeight.w700)),
        const SizedBox(height: 6),
        Wrap(spacing: 8, runSpacing: 4, children: [
          for (final cat in content.categories.where((x) => x.kind == 'taste'))
            ActionChip(label: Text('${cat.emoji} ${cat.label[lang]}'), onPressed: () => _search(cat.label[lang] ?? '')),
        ]),
        const SizedBox(height: 16),
        Text(content.text('browse'), style: const TextStyle(fontWeight: FontWeight.w700)),
        for (final g in content.groups) ...[
          const SizedBox(height: 8),
          Text('${g.emoji} ${g.name[lang]}', style: const TextStyle(color: AppColors.muted)),
          const SizedBox(height: 4),
          Wrap(spacing: 8, runSpacing: 4, children: [
            for (final f in content.families.where((f) => f.group == g.id))
              ActionChip(label: Text('${f.emoji} ${f.name[lang]}'), onPressed: () => _search(f.name[lang] ?? '')),
          ]),
        ],
      ];

  /// 제주 사투리 예시: 고른 언어로 뜻이 바뀌는 것을 보여 줍니다(웹과 같은 자료).
  Widget _dialect(DishesContent content, String lang) {
    final ui = content.dialectUi[lang] ?? content.dialectUi['ko'] ?? const {};
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.secondary.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text.rich(TextSpan(children: [
            TextSpan(text: '🍊 ${ui['title'] ?? ''}', style: const TextStyle(fontWeight: FontWeight.w800, color: AppColors.secondary)),
            TextSpan(text: ' — ${ui['note'] ?? ''}'),
          ])),
          const SizedBox(height: 4),
          for (final p in content.dialect)
            Text.rich(TextSpan(children: [
              TextSpan(text: p.ko, style: const TextStyle(fontWeight: FontWeight.w800)),
              if (lang != 'ko') TextSpan(text: ' (${p.roman})', style: const TextStyle(color: AppColors.muted)),
              TextSpan(text: ' → ${p.meaning[lang] ?? ''}'),
            ])),
        ],
      ),
    );
  }

  List<Widget> _results(DishesContent content, DishResult result, String lang) {
    final ui = content.ui[lang] ?? content.ui['ko']!;
    if (result.groups.isEmpty) {
      return [
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 24),
          child: Text(ui['noResult'] ?? '', style: const TextStyle(color: AppColors.muted)),
        ),
      ];
    }
    final category = result.category;
    return [
      Text(ui['showing'] ?? '', style: const TextStyle(fontSize: 12, color: AppColors.secondary)),
      if (category != null) Text('${category.emoji} ${category.label[lang]}', style: const TextStyle(fontWeight: FontWeight.w700)),
      for (final section in dishSections(result.groups, content)) ...[
        for (final g in section.families) ...[
          const SizedBox(height: 12),
          Text('${g.family.emoji} ${g.family.name[lang]}',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
          for (final d in g.dishes) _DishCard(dish: d, lang: lang, koLabel: ui['ko'] ?? '한국어'),
        ],
      ],
    ];
  }
}

class _DishCard extends StatelessWidget {
  const _DishCard({required this.dish, required this.lang, required this.koLabel});
  final Dish dish;
  final String lang;
  final String koLabel;

  @override
  Widget build(BuildContext context) {
    final api = AppScope.of(context).api;
    final photo = dish.photo;
    return Card(
      clipBehavior: Clip.antiAlias,
      margin: const EdgeInsets.only(top: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 96,
            height: 96,
            child: photo == null
                ? _emoji()
                : Image.network(api.photoUrl(photo), fit: BoxFit.cover, errorBuilder: (_, __, ___) => _emoji()),
          ),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('${dish.name[lang]} ${spiceMarks(dish.spice)}', style: const TextStyle(fontWeight: FontWeight.w800)),
                  // 가게에서 그대로 보여 줄 수 있게 한국어 이름을 늘 함께.
                  if (lang != 'ko') Text('$koLabel: ${dish.name['ko']}', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                  // 다른 나라 말 이름도 작게: 영어로 찾아도 일본어·중국어 이름이 함께 보입니다(같은 글자는 한 번만)
                  if (lang != 'ko' && otherDishNames(dish.name, lang).isNotEmpty)
                    Text(otherDishNames(dish.name, lang).join('  '), style: const TextStyle(fontSize: 11, color: AppColors.muted)),
                  const SizedBox(height: 4),
                  Text(dish.desc[lang] ?? ''),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _emoji() => Container(
        color: AppColors.sand,
        alignment: Alignment.center,
        child: Text(dish.emoji, style: const TextStyle(fontSize: 36)),
      );
}

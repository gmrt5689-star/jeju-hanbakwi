// 입력기(IME) 흉내: 영문으로 치면 일본어는 가나로, 중국어는 병음으로 한자 후보를 보여 줍니다.
// 웹 web/src/lib/ime.ts 를 옮겼습니다. 후보는 음식 사전에 있는 말만 나옵니다(일반 입력기처럼 모든 한자를 다루지는 않음).
import 'dish_search.dart';
import 'models/dishes.dart';
import 'pinyin_data.dart';

enum ImeMode { abc, ja, zh }

// ── 로마자 → 히라가나 ──
const _basic = <String, String>{
  'a': 'あ', 'i': 'い', 'u': 'う', 'e': 'え', 'o': 'お',
  'ka': 'か', 'ki': 'き', 'ku': 'く', 'ke': 'け', 'ko': 'こ', 'sa': 'さ', 'shi': 'し', 'si': 'し', 'su': 'す', 'se': 'せ', 'so': 'そ',
  'ta': 'た', 'chi': 'ち', 'ti': 'ち', 'tsu': 'つ', 'tu': 'つ', 'te': 'て', 'to': 'と', 'na': 'な', 'ni': 'に', 'nu': 'ぬ', 'ne': 'ね', 'no': 'の',
  'ha': 'は', 'hi': 'ひ', 'fu': 'ふ', 'hu': 'ふ', 'he': 'へ', 'ho': 'ほ', 'ma': 'ま', 'mi': 'み', 'mu': 'む', 'me': 'め', 'mo': 'も',
  'ya': 'や', 'yu': 'ゆ', 'yo': 'よ', 'ra': 'ら', 'ri': 'り', 'ru': 'る', 're': 'れ', 'ro': 'ろ', 'wa': 'わ', 'wo': 'を',
  'ga': 'が', 'gi': 'ぎ', 'gu': 'ぐ', 'ge': 'げ', 'go': 'ご', 'za': 'ざ', 'ji': 'じ', 'zi': 'じ', 'zu': 'ず', 'ze': 'ぜ', 'zo': 'ぞ',
  'da': 'だ', 'di': 'ぢ', 'du': 'づ', 'de': 'で', 'do': 'ど', 'ba': 'ば', 'bi': 'び', 'bu': 'ぶ', 'be': 'べ', 'bo': 'ぼ',
  'pa': 'ぱ', 'pi': 'ぴ', 'pu': 'ぷ', 'pe': 'ぺ', 'po': 'ぽ',
  'kya': 'きゃ', 'kyu': 'きゅ', 'kyo': 'きょ', 'gya': 'ぎゃ', 'gyu': 'ぎゅ', 'gyo': 'ぎょ',
  'sha': 'しゃ', 'shu': 'しゅ', 'sho': 'しょ', 'sya': 'しゃ', 'syu': 'しゅ', 'syo': 'しょ', 'ja': 'じゃ', 'ju': 'じゅ', 'jo': 'じょ',
  'jya': 'じゃ', 'jyu': 'じゅ', 'jyo': 'じょ', 'zya': 'じゃ', 'zyu': 'じゅ', 'zyo': 'じょ',
  'cha': 'ちゃ', 'chu': 'ちゅ', 'cho': 'ちょ', 'tya': 'ちゃ', 'tyu': 'ちゅ', 'tyo': 'ちょ',
  'nya': 'にゃ', 'nyu': 'にゅ', 'nyo': 'にょ', 'hya': 'ひゃ', 'hyu': 'ひゅ', 'hyo': 'ひょ', 'bya': 'びゃ', 'byu': 'びゅ', 'byo': 'びょ',
  'pya': 'ぴゃ', 'pyu': 'ぴゅ', 'pyo': 'ぴょ', 'mya': 'みゃ', 'myu': 'みゅ', 'myo': 'みょ', 'rya': 'りゃ', 'ryu': 'りゅ', 'ryo': 'りょ',
  'xtu': 'っ', 'ltu': 'っ', 'xtsu': 'っ', 'ltsu': 'っ', 'xa': 'ぁ', 'xi': 'ぃ', 'xu': 'ぅ', 'xe': 'ぇ', 'xo': 'ぉ',
  'la': 'ぁ', 'li': 'ぃ', 'lu': 'ぅ', 'le': 'ぇ', 'lo': 'ぉ', 'xya': 'ゃ', 'xyu': 'ゅ', 'xyo': 'ょ', 'lya': 'ゃ', 'lyu': 'ゅ', 'lyo': 'ょ',
  '-': 'ー',
};
final _maxLen = _basic.keys.map((k) => k.length).reduce((a, b) => a > b ? a : b);
const _vowels = 'aiueo';
final _consonant = RegExp('[bcdfghjklmpqrstvwxyz]');

/// 영문(로마자)을 히라가나로 바꿉니다. 이미 가나인 글자와 끝나지 않은 로마자는 그대로 둡니다.
String romajiToKana(String input) {
  final s = input.toLowerCase();
  final out = StringBuffer();
  var i = 0;
  while (i < s.length) {
    final c = s[i];
    final rest = s.substring(i);
    // 작은 っ: 같은 자음 두 번(kk, tt, ss …)
    if (rest.length >= 2 && c == rest[1] && _consonant.hasMatch(c)) {
      out.write('っ');
      i += 1;
      continue;
    }
    // ん: n' , nn, 또는 n 다음에 모음·y 가 아닌 글자
    if (c == 'n') {
      final next = rest.length > 1 ? rest[1] : '';
      if (next == "'") {
        out.write('ん');
        i += 2;
        continue;
      }
      if (next == 'n') {
        // nn: 뒤에 모음·y 가 오면 앞 n 만 ん("konnichi" → こんにち), 아니면 둘 다 ん("tenn" → てん)
        final after = rest.length > 2 ? rest[2] : '';
        final one = after.isNotEmpty && (_vowels.contains(after) || after == 'y');
        out.write('ん');
        i += one ? 1 : 2;
        continue;
      }
      if (next.isNotEmpty && !_vowels.contains(next) && next != 'y') {
        out.write('ん');
        i += 1;
        continue;
      }
    }
    String? hit;
    for (var len = rest.length < _maxLen ? rest.length : _maxLen; len >= 1; len--) {
      final key = rest.substring(0, len);
      if (_basic.containsKey(key)) {
        hit = key;
        break;
      }
    }
    if (hit != null) {
      out.write(_basic[hit]);
      i += hit.length;
      continue;
    }
    // 끝에 남은 미완성 로마자는 다음 글자를 기다립니다
    final isPrefix = _basic.keys.any((k) => k.startsWith(rest) && k != rest) || rest == 'n';
    if (isPrefix && rest.length < _maxLen) {
      out.write(rest);
      break;
    }
    out.write(c);
    i += 1;
  }
  return out.toString();
}

/// 끝에 남은 n 을 ん 으로 확정합니다. 찾을 때만 씁니다.
String finalizeKana(String text) => text.endsWith('n') ? '${text.substring(0, text.length - 1)}ん' : text;

// ── 병음 ──
final _skip = RegExp(r"[\s()（）·,.'’\-]");

/// 한자 말의 병음(성조 없음, 붙여 씀). 표에 없는 글자가 있으면 null.
String? pinyinOf(String word) {
  final out = StringBuffer();
  for (final r in word.runes) {
    final ch = String.fromCharCode(r);
    if (_skip.hasMatch(ch)) continue;
    final p = pinyinOfChar(ch);
    if (p == null) return null;
    out.write(p);
  }
  return out.isEmpty ? null : out.toString();
}

final _hanOrKana = RegExp('[぀-ヿ一-鿿]');
final _han = RegExp('[一-鿿]');

List<String> _names(DishesContent c, List<String> langs) => [
      for (final item in [...c.dishes.map((d) => d.name), ...c.families.map((f) => f.name)])
        for (final l in langs) item[l] ?? '',
      for (final cat in c.categories) ...[for (final l in langs) cat.label[l] ?? '', ...cat.terms],
    ];

/// 입력 중인 글(composing)에 맞는 후보. 일본어: 읽기가 같은 말, 중국어: 병음이 같은 말. 최대 limit 개.
List<String> imeCandidates(ImeMode mode, String composing, DishesContent c, {int limit = 8}) {
  final k = composing.trim();
  if (k.isEmpty || mode == ImeMode.abc) return const [];
  final seen = <String>{};
  final out = <String>[];
  if (mode == ImeMode.ja) {
    final q = normalizeDish(finalizeKana(k));
    if (RegExp('[a-z]').hasMatch(q)) return const []; // 아직 로마자가 남아 있으면 기다림
    for (final w in _names(c, ['ja'])) {
      if (!_hanOrKana.hasMatch(w)) continue;
      final reading = readingOf(w) ?? w;
      if ((normalizeDish(reading).startsWith(q) || normalizeDish(w).startsWith(q)) && seen.add(w)) out.add(w);
    }
  } else {
    final q = k.toLowerCase().replaceAll(RegExp(r"[\s']"), '');
    if (!RegExp('^[a-zv]+\$').hasMatch(q)) return const [];
    for (final w in _names(c, ['zh', 'zh-Hant'])) {
      if (!_han.hasMatch(w)) continue;
      final py = pinyinOf(w);
      if (py != null && py.startsWith(q) && seen.add(w)) out.add(w);
    }
  }
  // 짧은 말이 앞에 오게(입력기에서 흔한 말이 먼저 나오듯)
  out.sort((a, b) => a.length - b.length);
  return out.take(limit).toList();
}

// 입력기(IME) 흉내: 검색창에 영문으로 치면 일본어는 가나로, 중국어는 병음으로 한자 후보를 보여 줍니다.
// 화면 없이 테스트하는 순수 함수만 둡니다. 후보는 음식 사전에 있는 말만 나옵니다(일반 입력기처럼 모든 한자를 다루지는 않음).
import { DISH_FAMILIES, DISHES } from "./dishData";
import { DISH_CATEGORIES } from "./dishCategories";
import { normalize, readingOf } from "./dishSearch";
import { PINYIN } from "./pinyinData";

export type ImeMode = "abc" | "ja" | "zh";

// ── 로마자 → 히라가나 ──
const BASIC: Record<string, string> = {
  a: "あ", i: "い", u: "う", e: "え", o: "お",
  ka: "か", ki: "き", ku: "く", ke: "け", ko: "こ", sa: "さ", shi: "し", si: "し", su: "す", se: "せ", so: "そ",
  ta: "た", chi: "ち", ti: "ち", tsu: "つ", tu: "つ", te: "て", to: "と", na: "な", ni: "に", nu: "ぬ", ne: "ね", no: "の",
  ha: "は", hi: "ひ", fu: "ふ", hu: "ふ", he: "へ", ho: "ほ", ma: "ま", mi: "み", mu: "む", me: "め", mo: "も",
  ya: "や", yu: "ゆ", yo: "よ", ra: "ら", ri: "り", ru: "る", re: "れ", ro: "ろ", wa: "わ", wo: "を",
  ga: "が", gi: "ぎ", gu: "ぐ", ge: "げ", go: "ご", za: "ざ", ji: "じ", zi: "じ", zu: "ず", ze: "ぜ", zo: "ぞ",
  da: "だ", di: "ぢ", du: "づ", de: "で", do: "ど", ba: "ば", bi: "び", bu: "ぶ", be: "べ", bo: "ぼ",
  pa: "ぱ", pi: "ぴ", pu: "ぷ", pe: "ぺ", po: "ぽ",
  kya: "きゃ", kyu: "きゅ", kyo: "きょ", gya: "ぎゃ", gyu: "ぎゅ", gyo: "ぎょ",
  sha: "しゃ", shu: "しゅ", sho: "しょ", sya: "しゃ", syu: "しゅ", syo: "しょ", ja: "じゃ", ju: "じゅ", jo: "じょ", jya: "じゃ", jyu: "じゅ", jyo: "じょ", zya: "じゃ", zyu: "じゅ", zyo: "じょ",
  cha: "ちゃ", chu: "ちゅ", cho: "ちょ", tya: "ちゃ", tyu: "ちゅ", tyo: "ちょ",
  nya: "にゃ", nyu: "にゅ", nyo: "にょ", hya: "ひゃ", hyu: "ひゅ", hyo: "ひょ", bya: "びゃ", byu: "びゅ", byo: "びょ",
  pya: "ぴゃ", pyu: "ぴゅ", pyo: "ぴょ", mya: "みゃ", myu: "みゅ", myo: "みょ", rya: "りゃ", ryu: "りゅ", ryo: "りょ",
  xtu: "っ", ltu: "っ", xtsu: "っ", ltsu: "っ", xa: "ぁ", xi: "ぃ", xu: "ぅ", xe: "ぇ", xo: "ぉ", la: "ぁ", li: "ぃ", lu: "ぅ", le: "ぇ", lo: "ぉ",
  xya: "ゃ", xyu: "ゅ", xyo: "ょ", lya: "ゃ", lyu: "ゅ", lyo: "ょ", "-": "ー",
};
const KEYS = Object.keys(BASIC);
const MAXLEN = Math.max(...KEYS.map((k) => k.length));
// 아직 끝나지 않은 로마자(예: "k", "sh")는 다음 글자를 기다립니다.
const isPrefix = (s: string) => KEYS.some((k) => k.startsWith(s) && k !== s) || s === "n";
const VOWELS = "aiueo";

/** 영문(로마자)을 히라가나로 바꿉니다. 이미 가나인 글자와 끝나지 않은 로마자는 그대로 둡니다. */
export function romajiToKana(input: string): string {
  const s = input.toLowerCase();
  let out = "";
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    const rest = s.slice(i);
    // 작은 っ: 같은 자음 두 번(kk, tt, ss …)
    if (rest.length >= 2 && c === rest[1] && /[bcdfghjklmpqrstvwxyz]/.test(c)) {
      out += "っ";
      i += 1;
      continue;
    }
    // ん: nn, n' , 또는 n 다음에 모음·y 가 아닌 글자
    if (c === "n") {
      const next = rest[1];
      if (next === "'") { out += "ん"; i += 2; continue; }
      // nn: 뒤에 모음·y 가 오면 앞 n 만 ん("konnichi" → こんにち), 아니면 둘 다 ん("tenn" → てん)
      if (next === "n") {
        const after = rest[2];
        const one = !!after && (VOWELS.includes(after) || after === "y");
        out += "ん"; i += one ? 1 : 2; continue;
      }
      if (next && !VOWELS.includes(next) && next !== "y") { out += "ん"; i += 1; continue; }
    }
    let hit = "";
    for (let len = Math.min(MAXLEN, rest.length); len >= 1; len--) {
      const key = rest.slice(0, len);
      if (BASIC[key] !== undefined) { hit = key; break; }
    }
    if (hit) { out += BASIC[hit]; i += hit.length; continue; }
    if (isPrefix(rest) && rest.length < MAXLEN) { out += rest; break; } // 끝에 남은 미완성 로마자
    out += c;
    i += 1;
  }
  return out;
}

/** 끝에 남은 n 을 ん 으로 확정합니다("かいせn" → "かいせん"). 입력기에서 엔터를 쳐 확정하는 것과 같아서, 찾을 때만 씁니다. */
export function finalizeKana(text: string): string {
  return text.replace(/n$/, "ん");
}

// ── 병음 ──
/** 한자 말의 병음(성조 없음, 붙여 씀). 표에 없는 글자가 있으면 null. */
export function pinyinOf(word: string): string | null {
  let out = "";
  for (const ch of Array.from(word)) {
    if (/[\s()（）·,.'’\-]/.test(ch)) continue;
    const p = PINYIN[ch];
    if (!p) return null;
    out += p;
  }
  return out || null;
}

const HAN_OR_KANA = /[぀-ヿ一-鿿]/;
const HAN = /[一-鿿]/;

function names(langs: readonly ("ja" | "zh" | "zh-Hant")[]): string[] {
  const out: string[] = [];
  for (const item of [...DISHES, ...DISH_FAMILIES]) for (const l of langs) out.push(item.name[l]);
  for (const c of DISH_CATEGORIES) {
    for (const l of langs) out.push(c.label[l]);
    for (const t of c.terms) out.push(t);
  }
  return out;
}

/** 입력 중인 글(composing)에 맞는 후보. 일본어: 읽기가 같은 말, 중국어: 병음이 같은 말. 최대 limit 개. */
export function imeCandidates(mode: ImeMode, composing: string, limit = 8): string[] {
  const k = composing.trim();
  if (!k || mode === "abc") return [];
  const seen = new Set<string>();
  const add = (list: string[], w: string) => { if (!seen.has(w)) { seen.add(w); list.push(w); } };
  const out: string[] = [];
  if (mode === "ja") {
    const q = normalize(finalizeKana(k));
    if (/[a-z]/.test(q)) return []; // 아직 로마자가 남아 있으면 기다림
    for (const w of names(["ja"])) {
      if (!HAN_OR_KANA.test(w)) continue;
      const reading = readingOf(w) ?? w;
      if (normalize(reading).startsWith(q) || normalize(w).startsWith(q)) add(out, w);
    }
  } else {
    const q = k.toLowerCase().replace(/[\s']/g, "");
    if (!/^[a-zv]+$/.test(q)) return [];
    for (const w of names(["zh", "zh-Hant"])) {
      if (!HAN.test(w)) continue;
      const py = pinyinOf(w);
      if (py && py.startsWith(q)) add(out, w);
    }
  }
  // 짧은 말이 앞에 오게(입력기에서 흔한 말이 먼저 나오듯)
  return out.sort((a, b) => a.length - b.length).slice(0, limit);
}

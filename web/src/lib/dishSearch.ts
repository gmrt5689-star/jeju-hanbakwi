// 제주 음식 사전 검색(화면 없이 테스트하는 순수 함수).
// 1) 검색어의 글자 모양으로 어느 나라 말인지 알아내고, 2) 네 언어 이름·다른 표기 어디든 걸리면 찾고,
// 3) 재료(갈래)에 걸리면 그 갈래의 요리를 모두, 요리 이름에만 걸리면 그 요리만 갈래 아래에 묶어 돌려줍니다.
import { DISH_FAMILIES, DISH_GROUPS, DISHES, type Dish, type DishFamily, type DishGroupId } from "./dishData";
import { DISH_CATEGORIES, type DishCategory } from "./dishCategories";
import { MENU_LANGS, type MenuLang } from "./menuData";

/** 비교용으로 다듬기: 소문자, 띄어쓰기·문장부호 없애기. */
export function normalize(text: string): string {
  // 히라가나는 가타카나로 맞춥니다(えび = エビ, らーめん = ラーメン). 일본어 키보드로 한자 변환 전에 친 글자도 찾으려고.
  const folded = text.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
  return folded.toLowerCase().replace(/[\s()（）·,.'’\-]/g, "");
}

/**
 * 한자가 든 일본어 말의 읽는 법(히라가나). 일본 손님은 한자로 바꾸기 전에 "あまい" 처럼 가나로 칠 때가 많습니다.
 * 긴 말부터 바꿔서, 한자 말이 모두 가나로 바뀐 읽기만 검색 말로 더합니다.
 */
const READINGS: [string, string][] = [
  ["参鶏湯", "サムゲタン"], ["太刀魚", "たちうお"], ["黒豚", "くろぶた"], ["海鮮", "かいせん"], ["海女", "あま"], ["雲丹", "うに"],
  ["刺身", "さしみ"], ["牛肉", "ぎゅうにく"], ["豚肉", "ぶたにく"], ["鶏肉", "とりにく"], ["料理", "りょうり"], ["新鮮", "しんせん"],
  ["濃厚", "のうこう"], ["甘味", "かんみ"], ["焼き物", "やきもの"], ["人参", "にんじん"], ["蕎麦", "そば"],
  ["甘", "あま"], ["辛", "から"], ["口", "くち"], ["味", "あじ"], ["肉", "にく"], ["魚", "さかな"], ["麺", "めん"], ["餅", "もち"],
  ["貝", "かい"], ["鍋", "なべ"], ["湯", "ゆ"], ["飯", "はん"], ["粥", "かゆ"], ["汁", "しる"], ["豚", "ぶた"], ["鶏", "とり"],
  ["類", "るい"], ["焼", "や"], ["物", "もの"], ["香", "こう"], ["鮑", "あわび"], ["鯖", "さば"], ["海", "うみ"], ["牛", "ぎゅう"],
];
const KANJI = /[一-鿿]/;
export function readingOf(word: string): string | null {
  if (!KANJI.test(word)) return null;
  let out = word;
  for (const [k, r] of READINGS) out = out.split(k).join(r);
  return KANJI.test(out) ? null : out; // 모르는 한자가 남으면 읽기를 만들지 않습니다(중국어 말 등)
}
/** 말 목록에 읽기(가나)를 더합니다. */
export function withReadings(list: string[]): string[] {
  return [...list, ...list.map(readingOf).filter((r): r is string => !!r)];
}

const HANGUL = /[가-힣]/;
const KANA = /[぀-ヿ]/;
const HAN = /[一-鿿]/;

/**
 * 검색어가 어느 나라 말인지. 한글 → ko, 가나 → ja, 영문 → en.
 * 한자만 있으면 일본어·간체·번체 모두 가능하므로, 어느 쪽 이름에 더 많이 걸리는지 보고 정합니다. (같으면 간체)
 */
export function detectLang(query: string): MenuLang {
  if (HANGUL.test(query)) return "ko";
  if (KANA.test(query)) return "ja";
  if (HAN.test(query)) {
    const q = normalize(query);
    const hits = (lang: MenuLang) =>
      [...DISHES.map((d) => d.name[lang]), ...DISH_FAMILIES.map((f) => f.name[lang])].filter((n) => normalize(n).includes(q)).length;
    // 간체·번체·일본어 이름 중 가장 많이 걸리는 쪽 (같으면 간체 → 번체 → 일본어 순)
    const best = (["zh", "zh-Hant", "ja"] as const).reduce((a, b) => (hits(b) > hits(a) ? b : a));
    return best;
  }
  return "en";
}

function terms(item: { name: Record<MenuLang, string>; aliases?: string[] }): string[] {
  return withReadings([...MENU_LANGS.map((l) => item.name[l]), ...(item.aliases ?? [])]).map(normalize).filter(Boolean);
}

/** 검색어가 이 이름들에 걸리는지. 이름 일부를 쳐도 되고("갈치조" → 갈치조림), 이름이 들어간 긴 말을 쳐도 됩니다("갈치요리" → 갈치). */
function matches(q: string, list: string[]): boolean {
  return list.some((t) => t.includes(q) || (q.length >= 2 && t.length >= 2 && q.includes(t)));
}

export type DishGroup = { family: DishFamily; dishes: Dish[]; wholeFamily: boolean };

/** 검색 결과: 알아낸 언어와, 재료(갈래)별로 묶은 요리. 재료가 통째로 걸린 갈래를 먼저 보여 줍니다. */
/** 묶음의 검색어와 다섯 언어 이름표(둘러보기 버튼에 쓰는 말). */
function wordsOf(c: DishCategory): string[] {
  return withReadings([...c.terms, ...Object.values(c.label)]);
}

/**
 * 비슷한 말 묶음 찾기: 먼저 똑같은 말("국" → 국물), 없으면 묶음 말이 들어간 긴 말("생선요리" → 생선)로 찾습니다.
 * 똑같은 말을 먼저 보는 건, "국수" 가 "국"(국물)이 아니라 국수 묶음으로 가게 하려는 것입니다.
 */
export function findCategory(query: string): DishCategory | null {
  const q = normalize(query);
  if (!q) return null;
  const exact = DISH_CATEGORIES.find((c) => wordsOf(c).some((t) => normalize(t) === q));
  if (exact) return exact;
  return DISH_CATEGORIES.find((c) => withReadings(c.terms).some((t) => normalize(t).length >= 2 && q.includes(normalize(t)) && q.length <= normalize(t).length + 3)) ?? null;
}

export function searchDishes(query: string): { lang: MenuLang; groups: DishGroup[]; category: DishCategory | null } {
  const q = normalize(query);
  const lang = detectLang(query);
  if (!q) return { lang, groups: [], category: null };

  // 묶음 이름을 그대로 쳤으면(생선, fish, 魚 …) 그 묶음의 요리만 보여 줍니다.
  // 이름 글자 맞추기를 같이 하면 "魚" 가 "鮑魚(전복)" 에도 걸리는 것처럼 엉뚱한 요리가 섞입니다.
  const exactCategory = DISH_CATEGORIES.find((c) => wordsOf(c).some((t) => normalize(t) === q));
  if (exactCategory) {
    const groups = DISH_FAMILIES.map((family) => ({
      family,
      dishes: DISHES.filter((d) => d.family === family.id && exactCategory.match(d)),
      wholeFamily: false,
    })).filter((g) => g.dishes.length > 0);
    return { lang, groups, category: exactCategory };
  }

  const groups: DishGroup[] = [];
  for (const family of DISH_FAMILIES) {
    const own = DISHES.filter((d) => d.family === family.id);
    const familyTerms = terms(family);
    // 재료 이름 자체(또는 그 일부)를 쳤으면 갈래 통째로: "갈치", "갈"
    if (familyTerms.some((t) => t.includes(q))) {
      groups.push({ family, dishes: own, wholeFamily: true });
      continue;
    }
    // 요리 이름을 좁혀 쳤으면 그 요리만: "갈치조" → 갈치조림 (재료 이름이 들어 있어도 요리가 먼저)
    const narrow = own.filter((d) => terms(d).some((t) => t.includes(q)));
    if (narrow.length) {
      groups.push({ family, dishes: narrow, wholeFamily: false });
      continue;
    }
    // 재료 이름이 들어간 긴 말이면 갈래 통째로: "갈치요리"
    if (matches(q, familyTerms)) {
      groups.push({ family, dishes: own, wholeFamily: true });
      continue;
    }
    const loose = own.filter((d) => matches(q, terms(d)));
    if (loose.length) groups.push({ family, dishes: loose, wholeFamily: false });
  }
  // 비슷한 말 묶음에 걸리면 그 묶음의 요리를 더합니다(이미 나온 요리는 그대로).
  const category = findCategory(query);
  if (category) {
    for (const family of DISH_FAMILIES) {
      const add = DISHES.filter((d) => d.family === family.id && category.match(d));
      if (!add.length) continue;
      const g = groups.find((x) => x.family.id === family.id);
      if (!g) groups.push({ family, dishes: add, wholeFamily: false });
      else if (!g.wholeFamily) g.dishes = DISHES.filter((d) => d.family === family.id && (g.dishes.includes(d) || add.includes(d)));
    }
  }
  return { lang, groups: [...groups.filter((g) => g.wholeFamily), ...groups.filter((g) => !g.wholeFamily)], category };
}

export type DishSection = { group: (typeof DISH_GROUPS)[number]; families: DishGroup[] };

/** 재료별 결과를 대분류(육·해·공) 아래로 한 번 더 묶습니다. 대분류 순서는 육 → 해 → 공, 그 안의 순서는 그대로. */
export function bySection(groups: readonly DishGroup[]): DishSection[] {
  return DISH_GROUPS.map((group) => ({ group, families: groups.filter((g) => g.family.group === group.id) })).filter(
    (s) => s.families.length > 0,
  );
}

/** 둘러보기: 대분류에 속한 재료들. */
export function familiesIn(groupId: DishGroupId): DishFamily[] {
  return DISH_FAMILIES.filter((f) => f.group === groupId);
}

/** 둘러보기: 재료에 속한 요리들. */
export function dishesIn(familyId: string): Dish[] {
  return DISHES.filter((d) => d.family === familyId);
}

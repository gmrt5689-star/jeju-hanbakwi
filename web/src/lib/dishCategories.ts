// 비슷한 말로 찾기: 요리 이름을 몰라도 "생선", "fish", "国物(국물)" 처럼 종류로 치면 그 종류의 요리가 모두 나옵니다.
// 묶음마다 다섯 언어의 검색어(terms)와, 결과 위에 보여 줄 이름(label)을 둡니다.
import type { Dish } from "./dishData";
import type { MenuLang } from "./menuData";

export type DishCategory = {
  id: string;
  kind: "type" | "taste"; // 종류(생선·국물 …) / 맛(달콤한·고소한 …). 맛은 둘러보기 화면에 버튼으로도 보여 줍니다.
  emoji: string;
  label: Record<MenuLang, string>;
  terms: string[]; // 다섯 언어의 비슷한 말. 비교할 때는 띄어쓰기·대소문자를 무시합니다.
  match: (d: Dish) => boolean;
};

const inFamily = (...ids: string[]) => (d: Dish) => ids.includes(d.family);
const isDish = (...ids: string[]) => (d: Dish) => ids.includes(d.id);

// 순서가 중요합니다: "안 매운" 이 "매운" 보다 먼저 와야 "안매운" 을 쳤을 때 매운 요리가 나오지 않습니다.
export const DISH_CATEGORIES: DishCategory[] = [
  {
    kind: "type",
    id: "mild",
    emoji: "🙂",
    label: { ko: "안 매운 요리", en: "Not spicy", ja: "辛くない料理", zh: "不辣的菜", "zh-Hant": "不辣的菜" },
    terms: ["안매운", "안 매운", "순한", "안맵게", "mild", "not spicy", "no spicy", "辛くない", "不辣", "不要辣"],
    match: (d) => d.spice === 0,
  },
  {
    kind: "type",
    id: "spicy",
    emoji: "🌶️",
    label: { ko: "매운 요리", en: "Spicy dishes", ja: "辛い料理", zh: "辣的菜", "zh-Hant": "辣的菜" },
    terms: ["매운", "매운거", "매운것", "맵게", "spicy", "hot", "辛い", "辛口", "辣"],
    match: (d) => d.spice >= 2,
  },
  {
    kind: "type",
    id: "fish",
    emoji: "🐟",
    label: { ko: "생선 종류", en: "Fish", ja: "魚料理", zh: "鱼类", "zh-Hant": "魚類" },
    terms: ["생선", "물고기", "생선요리", "fish", "魚", "さかな", "鱼", "鱼类", "魚類"],
    match: inFamily("galchi", "mackerel"),
  },
  {
    kind: "type",
    id: "shellfish",
    emoji: "🐚",
    label: { ko: "조개·해산물", en: "Shellfish & seafood", ja: "貝・海鮮", zh: "贝类·海鲜", "zh-Hant": "貝類·海鮮" },
    terms: ["조개", "패류", "해산물", "shellfish", "seafood", "貝", "海鮮", "贝", "贝类", "海鲜", "貝類"],
    match: inFamily("abalone", "urchin", "seafood"),
  },
  {
    kind: "type",
    id: "meat",
    emoji: "🍖",
    label: { ko: "고기 요리", en: "Meat", ja: "肉料理", zh: "肉类", "zh-Hant": "肉類" },
    terms: ["고기", "육류", "고기요리", "meat", "肉", "肉料理", "肉类", "肉類"],
    match: inFamily("pork", "beef", "chicken", "pheasant"),
  },
  {
    kind: "type",
    id: "soup",
    emoji: "🥣",
    label: { ko: "국물 요리", en: "Soups & stews", ja: "スープ・鍋", zh: "汤类", "zh-Hant": "湯類" },
    terms: ["국", "탕", "국물", "찌개", "soup", "stew", "broth", "スープ", "鍋", "汤", "湯", "汤类", "湯類"],
    match: isDish("seongge-miyeokguk", "haemul-ttukbaegi", "samgyetang", "haejangguk", "gogi-guksu", "dakbokkeumtang", "kkwong-shabu", "haemul-ramyeon"),
  },
  {
    kind: "type",
    id: "noodle",
    emoji: "🍜",
    label: { ko: "국수·면", en: "Noodles", ja: "麺類", zh: "面食", "zh-Hant": "麵食" },
    terms: ["면", "국수", "면요리", "noodle", "noodles", "ramen", "麺", "麺類", "面", "面条", "麵", "麵條"],
    match: isDish("gogi-guksu", "haemul-ramyeon"),
  },
  {
    kind: "type",
    id: "rice",
    emoji: "🍚",
    label: { ko: "밥·죽", en: "Rice & porridge", ja: "ご飯・お粥", zh: "米饭·粥", "zh-Hant": "米飯·粥" },
    terms: ["밥", "죽", "rice", "porridge", "ご飯", "ごはん", "粥", "饭", "飯", "米饭", "米飯"],
    match: isDish("jeonbok-juk", "seongge-bibimbap"),
  },
  {
    kind: "type",
    id: "grilled",
    emoji: "🍢",
    label: { ko: "구이", en: "Grilled", ja: "焼き物", zh: "烤物", "zh-Hant": "烤物" },
    terms: ["구이", "구운", "grilled", "grill", "bbq", "barbecue", "焼き", "焼き物", "烤", "烧烤", "燒烤"],
    match: isDish("mackerel-gui", "black-pork", "jeonbok-gui"),
  },
  {
    kind: "type",
    id: "raw",
    emoji: "🍣",
    label: { ko: "회", en: "Raw (sashimi)", ja: "刺身", zh: "生鱼片", "zh-Hant": "生魚片" },
    terms: ["회", "날것", "raw", "sashimi", "刺身", "生鱼片", "生魚片"],
    match: isDish("mackerel-hoe", "seafood-platter"),
  },
  {
    kind: "type",
    id: "snack",
    emoji: "🍡",
    label: { ko: "간식·디저트", en: "Snacks & desserts", ja: "おやつ・甘味", zh: "小吃·甜点", "zh-Hant": "小吃·甜點" },
    terms: ["간식", "디저트", "후식", "dessert", "snack", "sweets", "おやつ", "甘味", "デザート", "小吃", "甜点", "甜點", "点心", "點心"],
    match: inFamily("tteok"),
  },
  // ---- 맛 ----
  {
    kind: "taste",
    id: "savory",
    emoji: "🥜",
    label: { ko: "고소한 맛", en: "Nutty & savory", ja: "香ばしい味", zh: "香", "zh-Hant": "香" },
    terms: ["고소한", "고소", "nutty", "savory", "香ばしい", "香"],
    match: isDish("jeonbok-juk", "seongge-bibimbap", "black-pork", "bing-tteok"),
  },
  {
    kind: "taste",
    id: "light",
    emoji: "🍃",
    label: { ko: "담백한 맛", en: "Light & clean", ja: "あっさり", zh: "清淡", "zh-Hant": "清淡" },
    terms: ["담백한", "담백", "깔끔한", "light", "clean", "あっさり", "さっぱり", "清淡"],
    match: isDish("mackerel-hoe", "dombe-gogi", "samgyetang", "jeonbok-gui", "kkwong-shabu", "seongge-miyeokguk", "bing-tteok"),
  },
  {
    kind: "taste",
    id: "rich",
    emoji: "🍲",
    label: { ko: "진하고 든든한 맛", en: "Rich & hearty", ja: "濃厚・がっつり", zh: "浓郁", "zh-Hant": "濃郁" },
    terms: ["진한", "든든한", "진하고든든한", "rich", "hearty", "濃厚", "こってり", "がっつり", "浓郁", "濃郁", "浓厚"],
    match: isDish("gogi-guksu", "haejangguk", "samgyetang", "haemul-ttukbaegi", "black-pork"),
  },
  {
    kind: "taste",
    id: "sweet",
    emoji: "🍯",
    label: { ko: "달콤한 맛", en: "Sweet", ja: "甘い味", zh: "甜", "zh-Hant": "甜" },
    terms: ["달콤한", "단", "단맛", "달달한", "sweet", "甘い", "甘口", "甜", "甜的"],
    match: isDish("chicken", "omegi-tteok"),
  },
  {
    kind: "taste",
    id: "salty",
    emoji: "🧂",
    label: { ko: "짭짤한 맛", en: "Salty", ja: "しょっぱい味", zh: "咸", "zh-Hant": "鹹" },
    terms: ["짭짤한", "짠", "salty", "しょっぱい", "塩辛い", "咸", "鹹"],
    match: isDish("mackerel-gui", "galchi-jorim", "haemul-ttukbaegi", "dombe-gogi"),
  },
  {
    kind: "taste",
    id: "hearty-spicy",
    emoji: "🔥",
    label: { ko: "얼큰한 맛", en: "Spicy broth", ja: "ピリ辛スープ", zh: "香辣", "zh-Hant": "香辣" },
    terms: ["얼큰한", "칼칼한", "얼큰", "spicybroth", "spicy soup", "ピリ辛", "香辣", "麻辣"],
    match: isDish("haemul-ramyeon", "dakbokkeumtang", "haemul-ttukbaegi", "galchi-jorim", "haejangguk"),
  },
  {
    kind: "taste",
    id: "refreshing",
    emoji: "😌",
    label: { ko: "시원한(개운한) 맛", en: "Refreshing", ja: "すっきり", zh: "爽口", "zh-Hant": "爽口" },
    terms: ["시원한", "개운한", "시원", "refreshing", "soothing", "すっきり", "爽口", "清爽"],
    match: (d) => Boolean(d.siwon),
  },
  {
    kind: "taste",
    id: "crispy",
    emoji: "✨",
    label: { ko: "바삭한 식감", en: "Crispy", ja: "サクサク", zh: "酥脆", "zh-Hant": "酥脆" },
    terms: ["바삭한", "바삭", "crispy", "crunchy", "サクサク", "カリカリ", "酥脆", "脆"],
    match: isDish("chicken"),
  },
  {
    kind: "taste",
    id: "chewy",
    emoji: "🍡",
    label: { ko: "쫄깃한 식감", en: "Chewy", ja: "もちもち", zh: "有嚼劲", "zh-Hant": "有嚼勁" },
    terms: ["쫄깃한", "쫀득한", "쫄깃", "chewy", "もちもち", "有嚼劲", "有嚼勁", "软糯", "軟糯"],
    match: isDish("omegi-tteok", "jeonbok-gui", "mackerel-hoe"),
  },
  {
    kind: "taste",
    id: "soft",
    emoji: "☁️",
    label: { ko: "부드러운 식감", en: "Soft & tender", ja: "やわらかい", zh: "软嫩", "zh-Hant": "軟嫩" },
    terms: ["부드러운", "soft", "tender", "やわらかい", "柔らかい", "软嫩", "軟嫩", "软", "軟"],
    match: isDish("jeonbok-juk", "samgyetang", "dombe-gogi", "seongge-miyeokguk"),
  },
  {
    kind: "taste",
    id: "fresh",
    emoji: "🌊",
    label: { ko: "싱싱한 맛", en: "Fresh from the sea", ja: "新鮮", zh: "新鲜", "zh-Hant": "新鮮" },
    terms: ["싱싱한", "신선한", "fresh", "新鮮", "新鲜"],
    match: isDish("mackerel-hoe", "seafood-platter", "seongge-bibimbap"),
  },
];

// 요리 옆에 곁들이면 좋은 소스. 외국인이 "무엇에 찍어 먹는지" 몰라 맛을 놓치지 않게,
// 그리고 다대기·고추장처럼 넣는 양으로 맵기를 스스로 맞출 수 있다는 걸 알려 주려고 맵기(0~4, 4 = 불닭볶음면)도 함께 둡니다.
import type { MenuLang } from "./menuData";

type Text = Record<MenuLang, string>;

export type Sauce = { id: string; name: Text; desc: Text; spice: number };

export const SAUCES: Sauce[] = [
  {
    id: "meljeot",
    name: { ko: "멜젓", en: "Meljeot (salted anchovy sauce)", ja: "メルジョッ（イワシの塩辛だれ）", zh: "鳀鱼酱（Meljeot）", "zh-Hant": "鯷魚醬（Meljeot）" },
    desc: {
      ko: "제주식 멸치젓이에요. 구운 흑돼지를 찍어 먹어요.",
      en: "Jeju-style salted anchovy sauce — dip your grilled pork in it.",
      ja: "済州式のイワシの塩辛。焼いた黒豚をつけて食べます。",
      zh: "济州式腌鳀鱼酱，烤黑猪肉蘸着吃。",
      "zh-Hant": "濟州式醃鯷魚醬，烤黑豬肉蘸著吃。",
    },
    spice: 0,
  },
  {
    id: "ssamjang",
    name: { ko: "쌈장", en: "Ssamjang (soybean dipping paste)", ja: "サムジャン（味噌だれ）", zh: "包饭酱", "zh-Hant": "包飯醬" },
    desc: {
      ko: "된장과 고추장을 섞은 쌈 소스예요.",
      en: "Soybean and chili paste for lettuce wraps.",
      ja: "味噌とコチュジャンを合わせた、包んで食べるときのたれです。",
      zh: "大酱和辣椒酱混合的包菜蘸酱。",
      "zh-Hant": "大醬和辣椒醬混合的包菜蘸醬。",
    },
    spice: 0,
  },
  {
    id: "saeujeot",
    name: { ko: "새우젓", en: "Saeujeot (salted tiny shrimp)", ja: "セウジョッ（アミの塩辛）", zh: "虾酱", "zh-Hant": "蝦醬" },
    desc: {
      ko: "짭짤한 새우젓이에요. 삶은 돼지고기와 잘 어울려요.",
      en: "Salty fermented tiny shrimp — perfect with boiled pork.",
      ja: "しょっぱいアミの塩辛。ゆで豚によく合います。",
      zh: "咸鲜的发酵小虾酱，配白切猪肉。",
      "zh-Hant": "鹹鮮的發酵小蝦醬，配白切豬肉。",
    },
    spice: 0,
  },
  {
    id: "chogochujang",
    name: { ko: "초고추장", en: "Chogochujang (tangy chili sauce)", ja: "チョコチュジャン（酢コチュジャン）", zh: "醋辣酱", "zh-Hant": "醋辣醬" },
    desc: {
      ko: "새콤달콤하고 매콤한 회 소스예요.",
      en: "Sweet, tangy and spicy — the classic sauce for raw seafood.",
      ja: "甘酸っぱくピリ辛な、刺身の定番だれです。",
      zh: "酸甜微辣，是生鱼片的经典蘸酱。",
      "zh-Hant": "酸甜微辣，是生魚片的經典蘸醬。",
    },
    spice: 1,
  },
  {
    id: "soy-wasabi",
    name: { ko: "간장·와사비", en: "Soy sauce & wasabi", ja: "醤油とわさび", zh: "酱油和芥末", "zh-Hant": "醬油和芥末" },
    desc: {
      ko: "고추가 맵지 않게 먹고 싶을 때 회와 함께 드세요.",
      en: "A non-chili option for raw fish.",
      ja: "唐辛子の辛さが苦手なら、刺身はこちらで。",
      zh: "不想吃辣椒时，生鱼片可以蘸这个。",
      "zh-Hant": "不想吃辣椒時，生魚片可以蘸這個。",
    },
    spice: 0,
  },
  {
    id: "dadaegi",
    name: { ko: "다대기", en: "Dadaegi (chili seasoning)", ja: "タデギ（唐辛子の薬味）", zh: "辣椒调味酱（Dadaegi）", "zh-Hant": "辣椒調味醬（Dadaegi）" },
    desc: {
      ko: "국물에 조금씩 넣어 매운 정도를 직접 맞춰요. 안 넣으면 맵지 않아요.",
      en: "Add a little at a time to make the soup as spicy as you like. Skip it for no heat.",
      ja: "少しずつ入れて辛さを自分で調整。入れなければ辛くありません。",
      zh: "一点点加进汤里自己调辣度，不加就不辣。",
      "zh-Hant": "一點點加進湯裡自己調辣度，不加就不辣。",
    },
    spice: 2,
  },
  {
    id: "gochujang",
    name: { ko: "고추장", en: "Gochujang (chili paste)", ja: "コチュジャン", zh: "韩式辣椒酱", "zh-Hant": "韓式辣椒醬" },
    desc: {
      ko: "매운 게 걱정되면 따로 달라고 해서 조금만 넣어요.",
      en: "Worried about heat? Ask for it on the side and add just a little.",
      ja: "辛さが心配なら別添えにしてもらい、少しずつ入れましょう。",
      zh: "怕辣的话可以要求单独放，少量添加。",
      "zh-Hant": "怕辣的話可以要求單獨放，少量添加。",
    },
    spice: 1,
  },
  {
    id: "yangnyeom",
    name: { ko: "양념 소스", en: "Yangnyeom sauce (sweet & spicy)", ja: "ヤンニョムソース（甘辛）", zh: "甜辣酱", "zh-Hant": "甜辣醬" },
    desc: {
      ko: "달콤 매콤한 치킨 소스예요. 매운 게 싫다면 간장 맛을 골라요.",
      en: "Sweet-and-spicy chicken glaze. Prefer no heat? Choose soy-garlic.",
      ja: "甘辛いチキンのたれ。辛いのが苦手なら醤油味を選んで。",
      zh: "甜辣炸鸡酱。不吃辣可以选酱油蒜香味。",
      "zh-Hant": "甜辣炸雞醬。不吃辣可以選醬油蒜香味。",
    },
    spice: 1,
  },
  {
    id: "salt",
    name: { ko: "소금·후추", en: "Salt & pepper", ja: "塩こしょう", zh: "盐和胡椒", "zh-Hant": "鹽和胡椒" },
    desc: {
      ko: "삼계탕은 싱겁게 나와요. 소금을 조금씩 넣어 간을 맞춰요.",
      en: "Samgyetang comes unseasoned — add salt to taste.",
      ja: "薄味で出てくるので、塩で好みの味に。",
      zh: "参鸡汤原味清淡，加盐自己调味。",
      "zh-Hant": "參雞湯原味清淡，加鹽自己調味。",
    },
    spice: 0,
  },
];

export const SAUCE_UI: Record<MenuLang, string> = {
  ko: "곁들이면 좋은 소스",
  en: "Goes well with",
  ja: "おすすめのたれ",
  zh: "推荐蘸酱",
  "zh-Hant": "推薦蘸醬",
};

/** id 로 소스를 찾습니다. 없는 id 는 건너뜁니다(화면이 깨지지 않게). */
export function saucesOf(ids: readonly string[] | undefined): Sauce[] {
  return (ids ?? []).map((id) => SAUCES.find((s) => s.id === id)).filter((s): s is Sauce => Boolean(s));
}

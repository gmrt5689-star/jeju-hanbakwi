// QR 로 여는 메뉴 화면(예시)의 데이터.
// 발표의 "QR 하나로, 같은 공식 번역" 을 실제로 만져 볼 수 있게 한 가상의 가게입니다.
// 번역은 기계 번역이 아니라 사람이 다듬은 "공식 번역본" 이라는 설정이라, 음식 이름을 글자 그대로 옮기지 않고
// 현지 이름(Momguk 등)에 짧은 풀이를 붙였습니다.

// zh = 간체(중국·싱가포르), zh-Hant = 번체(대만·홍콩). 외국인 관광객 국적 상위 나라의 글을 모두 덮습니다.
export const MENU_LANGS = ["ko", "en", "ja", "zh", "zh-Hant"] as const;
export type MenuLang = (typeof MENU_LANGS)[number];

// 언어 고르기 버튼에 그 언어로 적힌 이름을 보여 줍니다. (나라 국기는 언어와 1:1 이 아니라 쓰지 않음)
export const LANG_LABEL: Record<MenuLang, string> = { ko: "한국어", en: "English", ja: "日本語", zh: "简体中文", "zh-Hant": "繁體中文" };

type Text = Record<MenuLang, string>;

// 빼고 싶은 재료. 한국 식품 알레르기 표시 품목 중 이 가게 메뉴에 들어가는 것만 골랐습니다.
export const ALLERGENS = ["pork", "crustacean", "mollusc", "fish", "wheat", "buckwheat", "soy"] as const;
export type Allergen = (typeof ALLERGENS)[number];

export const ALLERGEN_LABEL: Record<Allergen, Text> = {
  pork: { ko: "돼지고기", en: "Pork", ja: "豚肉", zh: "猪肉", "zh-Hant": "豬肉" },
  crustacean: { ko: "갑각류(새우·게)", en: "Crustaceans (shrimp, crab)", ja: "甲殻類（エビ・カニ）", zh: "甲壳类（虾、蟹）", "zh-Hant": "甲殼類（蝦、蟹）" },
  mollusc: { ko: "조개·오징어", en: "Shellfish & squid", ja: "貝・イカ", zh: "贝类·鱿鱼", "zh-Hant": "貝類·魷魚" },
  fish: { ko: "생선", en: "Fish", ja: "魚", zh: "鱼", "zh-Hant": "魚" },
  wheat: { ko: "밀", en: "Wheat", ja: "小麦", zh: "小麦", "zh-Hant": "小麥" },
  buckwheat: { ko: "메밀", en: "Buckwheat", ja: "そば", zh: "荞麦", "zh-Hant": "蕎麥" },
  soy: { ko: "대두", en: "Soy", ja: "大豆", zh: "大豆", "zh-Hant": "大豆" },
};

export type MenuItem = {
  sauces?: string[]; // 곁들이면 좋은 소스 id (lib/sauceData.ts)
  spice: number; // 맵기 0~4 (고추 개수, 한국 사람 입맛 기준). lib/spice.ts
  id: string;
  name: Text;
  desc: Text;
  price: number; // 원
  allergens: Allergen[];
  vegan: boolean;
  photo?: string; // 먹거리 구역과 같은 공개 라이선스 사진. 없으면 그림 글자로 대신합니다.
  emoji: string;
};

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "momguk",
    name: { ko: "몸국", en: "Momguk (Pork & Gulfweed Soup)", ja: "モムグク（豚と海藻のスープ）", zh: "Momguk 猪骨海藻汤", "zh-Hant": "Momguk 豬骨海藻湯" },
    desc: {
      ko: "돼지고기 국물에 모자반을 넣고 메밀가루로 걸쭉하게 끓인 제주 전통 국이에요.",
      en: "Jeju's traditional soup: pork broth simmered with gulfweed (mojaban), thickened with buckwheat flour.",
      ja: "豚のだしに海藻モジャバンを入れ、そば粉でとろみをつけた済州の伝統スープです。",
      zh: "用猪骨汤加入马尾藻（모자반），再以荞麦粉勾芡的济州传统汤品。",
      "zh-Hant": "用豬骨湯加入馬尾藻（모자반），再以蕎麥粉勾芡的濟州傳統湯品。",
    },
    price: 10000,
    allergens: ["pork", "buckwheat"],
    vegan: false,
    spice: 0,
    sauces: ["dadaegi"],
    emoji: "🍲",
  },
  {
    id: "gogi-guksu",
    name: { ko: "고기국수", en: "Gogi-guksu (Pork Noodle Soup)", ja: "コギグクス（豚肉そうめん）", zh: "Gogi-guksu 猪肉面", "zh-Hant": "Gogi-guksu 豬肉麵" },
    desc: {
      ko: "진한 돼지뼈 국물에 국수를 말고 삶은 돼지고기를 듬뿍 올렸어요.",
      en: "Wheat noodles in rich pork-bone broth, topped with slices of boiled pork.",
      ja: "濃厚な豚骨スープの麺に、ゆで豚をたっぷりのせました。",
      zh: "浓郁猪骨汤配面条，上面铺满白切猪肉。",
      "zh-Hant": "濃郁豬骨湯配麵條，上面鋪滿白切豬肉。",
    },
    price: 10000,
    allergens: ["pork", "wheat"],
    vegan: false,
    photo: "/photos/food-gogi-guksu.jpg",
    spice: 0,
    sauces: ["dadaegi"],
    emoji: "🍜",
  },
  {
    id: "black-pork",
    name: { ko: "흑돼지 구이", en: "Grilled Jeju Black Pork", ja: "済州黒豚焼き", zh: "济州黑猪烤肉", "zh-Hant": "濟州黑豬烤肉" },
    desc: {
      ko: "두툼한 흑돼지를 바로 구워 상추·깻잎에 쌈장과 함께 싸 먹어요.",
      en: "Thick-cut black pork grilled at your table, wrapped in lettuce and perilla leaves with ssamjang sauce.",
      ja: "厚切りの黒豚をその場で焼き、サンチュやエゴマの葉にサムジャンを添えて包みます。",
      zh: "厚切黑猪肉现场烤制，配包饭酱用生菜和苏子叶包着吃。",
      "zh-Hant": "厚切黑豬肉現場烤製，配包飯醬用生菜和蘇子葉包著吃。",
    },
    price: 18000,
    allergens: ["pork", "soy"],
    vegan: false,
    photo: "/photos/food-pork-ssam.jpg",
    spice: 0,
    sauces: ["meljeot", "ssamjang"],
    emoji: "🥓",
  },
  {
    id: "galchi",
    name: { ko: "갈치조림", en: "Braised Hairtail", ja: "タチウオの煮付け", zh: "辣炖带鱼", "zh-Hant": "辣燉帶魚" },
    desc: {
      ko: "제주 은갈치와 무를 매콤한 양념에 졸였어요. (2인분)",
      en: "Jeju silver hairtail and radish braised in a spicy red-pepper sauce. (serves 2)",
      ja: "済州産タチウオと大根をピリ辛だれで煮込みました。（2人前）",
      zh: "济州银带鱼与萝卜用香辣酱汁炖煮。（2人份）",
      "zh-Hant": "濟州銀帶魚與蘿蔔用香辣醬汁燉煮。（2人份）",
    },
    price: 35000,
    allergens: ["fish", "soy"],
    vegan: false,
    photo: "/photos/food-galchi-jorim.jpg",
    spice: 2,
    emoji: "🐟",
  },
  {
    id: "seafood-ramyeon",
    name: { ko: "해물라면", en: "Seafood Ramyeon", ja: "海鮮ラーメン", zh: "海鲜拉面", "zh-Hant": "海鮮拉麵" },
    desc: {
      ko: "새우·바지락·오징어를 넣어 얼큰하게 끓인 라면이에요.",
      en: "Spicy instant-style noodles cooked with shrimp, clams and squid.",
      ja: "エビ・アサリ・イカを入れたピリ辛のラーメンです。",
      zh: "加入虾、蛤蜊和鱿鱼煮成的香辣拉面。",
      "zh-Hant": "加入蝦、蛤蜊和魷魚煮成的香辣拉麵。",
    },
    price: 9000,
    allergens: ["crustacean", "mollusc", "wheat", "soy"],
    vegan: false,
    photo: "/photos/food-haemul-ramyeon.jpg",
    spice: 2,
    emoji: "🦐",
  },
  {
    id: "bibimbap",
    name: { ko: "산채비빔밥", en: "Wild Greens Bibimbap", ja: "山菜ビビンバ", zh: "山野菜拌饭", "zh-Hant": "山野菜拌飯" },
    desc: {
      ko: "양념한 산나물과 고추장을 밥에 비벼 먹어요. 고기·생선·달걀이 들어가지 않아요.",
      en: "Rice with seasoned wild greens and gochujang. No meat, fish or egg.",
      ja: "味付けした山菜とコチュジャンをご飯に混ぜて。肉・魚・卵は使っていません。",
      zh: "米饭拌调味山野菜和辣椒酱，不含肉、鱼、蛋。",
      "zh-Hant": "米飯拌調味山野菜和辣椒醬，不含肉、魚、蛋。",
    },
    price: 11000,
    allergens: ["wheat", "soy"],
    vegan: true,
    spice: 1,
    sauces: ["gochujang"],
    emoji: "🥗",
  },
  {
    id: "omegi",
    name: { ko: "오메기떡", en: "Omegi-tteok (Millet Rice Cake)", ja: "オメギトック（粟餅）", zh: "Omegi-tteok 粟米年糕", "zh-Hant": "Omegi-tteok 粟米年糕" },
    desc: {
      ko: "차조로 빚어 팥고물을 묻힌 쫀득한 제주 떡이에요.",
      en: "Chewy Jeju rice cakes made of glutinous millet, coated with red bean.",
      ja: "もちきびで作り、小豆をまぶしたもちもちの済州の餅です。",
      zh: "用糯粟制成、裹上红豆的软糯济州年糕。",
      "zh-Hant": "用糯粟製成、裹上紅豆的軟糯濟州年糕。",
    },
    price: 6000,
    allergens: [],
    vegan: true,
    spice: 0,
    emoji: "🍡",
  },
];

// 화면의 고정 문구. 가게 손님이 고른 언어로 모두 바뀌어야 "공식 번역본" 이 됩니다.
export const MENU_UI: Record<
  MenuLang,
  {
    shop: string;
    badge: string;
    language: string;
    filterTitle: string;
    veganOnly: string;
    vegan: string;
    contains: string;
    conflictCount: (n: number) => string;
    showStaff: string;
  }
> = {
  ko: {
    shop: "원조 할머니 몸국",
    badge: "제주 공식 번역 (예시)",
    language: "언어",
    filterTitle: "빼고 싶은 재료",
    veganOnly: "비건만 보기",
    vegan: "비건",
    contains: "들어 있어요",
    conflictCount: (n) => `${n}개 메뉴에 고른 재료가 들어 있어요`,
    showStaff: "주문할 때 직원에게 이 화면을 보여 주세요",
  },
  en: {
    shop: "Grandma's Original Momguk",
    badge: "Jeju Official Translation (demo)",
    language: "Language",
    filterTitle: "Exclude ingredients",
    veganOnly: "Vegan only",
    vegan: "Vegan",
    contains: "Contains",
    conflictCount: (n) => `${n} ${n === 1 ? "dish contains" : "dishes contain"} what you excluded`,
    showStaff: "Show this screen to the staff when you order",
  },
  ja: {
    shop: "元祖おばあちゃんのモムグク",
    badge: "済州公式翻訳（デモ）",
    language: "言語",
    filterTitle: "除きたい食材",
    veganOnly: "ヴィーガンのみ",
    vegan: "ヴィーガン",
    contains: "含む",
    conflictCount: (n) => `${n}品に除きたい食材が含まれています`,
    showStaff: "注文の際、この画面をスタッフに見せてください",
  },
  zh: {
    shop: "元祖奶奶 Momguk",
    badge: "济州官方翻译（示例）",
    language: "语言",
    filterTitle: "要避开的食材",
    veganOnly: "仅看纯素",
    vegan: "纯素",
    contains: "含有",
    conflictCount: (n) => `有 ${n} 道菜含有您要避开的食材`,
    showStaff: "点餐时请把此画面出示给店员",
  },
  "zh-Hant": {
    shop: "元祖奶奶 Momguk",
    badge: "濟州官方翻譯（示例）",
    language: "語言",
    filterTitle: "要避開的食材",
    veganOnly: "僅看純素",
    vegan: "純素",
    contains: "含有",
    conflictCount: (n) => `有 ${n} 道菜含有您要避開的食材`,
    showStaff: "點餐時請把此畫面出示給店員",
  },
};

// 기계 번역이었다면: 홍콩 영수증 이야기와 이어지도록 가게 이름의 "글자 그대로 번역"을 함께 보여 줍니다.
export const MACHINE_SHOP_NAME = "Original Grandmother Body Soup";

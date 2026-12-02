// 제주 음식 사전(예시) 데이터. 어느 나라 말로 검색해도 같은 공식 번역과 사진이 나오게 하려는 화면에 씁니다.
// 재료(갈래) 아래에 요리를 묶어 두어, "갈치" 를 치면 갈치구이 · 갈치조림 · 갈치국으로 갈래가 나뉘어 보입니다.
// 번역은 글자 그대로 옮기지 않고, 현지 이름이 있으면 그것을 쓰고 짧은 풀이를 붙였습니다.
import type { MenuLang } from "./menuData";

export type Text = Record<MenuLang, string>;

// 대분류: 홈 먹거리 구역과 같은 육·해·공. 대분류 → 재료(중분류) → 요리(소분류) 순서로 내려갑니다.
export type DishGroupId = "land" | "sea" | "air";
export const DISH_GROUPS: { id: DishGroupId; name: Text; emoji: string }[] = [
  { id: "land", name: { ko: "육 · 땅에서", en: "Land", ja: "陸 · 大地の恵み", zh: "陆 · 陆地美食", "zh-Hant": "陸 · 陸地美食" }, emoji: "🐮🐷" },
  { id: "sea", name: { ko: "해 · 바다에서", en: "Sea", ja: "海 · 海の幸", zh: "海 · 海洋美食", "zh-Hant": "海 · 海洋美食" }, emoji: "🐙🦐" },
  { id: "air", name: { ko: "공 · 날개 달린 것", en: "Air · Poultry", ja: "空 · 鶏肉", zh: "空 · 禽类", "zh-Hant": "空 · 禽類" }, emoji: "🐥🦆" },
];

export type DishFamily = {
  id: string;
  group: DishGroupId;
  name: Text;
  aliases: string[]; // 다른 표기·흔한 영어 이름 등 검색어
  emoji: string;
};

export type Dish = {
  sauces?: string[]; // 곁들이면 좋은 소스 id (lib/sauceData.ts)
  siwon?: boolean; // 한국 사람이 "시원하다(개운하다)" 고 하는 국물 요리 (lib/siwon.ts)
  spice: number; // 맵기 0~4 (고추 개수, 한국 사람 입맛 기준). lib/spice.ts
  id: string;
  family: string;
  name: Text;
  desc: Text;
  aliases?: string[];
  photo?: string; // 먹거리 구역과 같은 공개 라이선스 사진. 없으면 그림 글자로 대신합니다.
  emoji: string;
};

export const DISH_FAMILIES: DishFamily[] = [
  { id: "galchi", group: "sea", name: { ko: "갈치", en: "Hairtail", ja: "タチウオ", zh: "带鱼", "zh-Hant": "帶魚" }, aliases: ["cutlassfish", "beltfish", "galchi", "太刀魚", "刀鱼"], emoji: "🐟" },
  { id: "mackerel", group: "sea", name: { ko: "고등어", en: "Mackerel", ja: "サバ", zh: "青花鱼", "zh-Hant": "青花魚" }, aliases: ["godeungeo", "鯖", "鲭鱼"], emoji: "🐟" },
  { id: "okdom", group: "sea", name: { ko: "옥돔", en: "Tilefish", ja: "アマダイ", zh: "方头鱼", "zh-Hant": "方頭魚" }, aliases: ["okdom", "甘鯛", "马头鱼"], emoji: "🐠" },
  { id: "pork", group: "land", name: { ko: "돼지고기", en: "Pork", ja: "豚肉", zh: "猪肉", "zh-Hant": "豬肉" }, aliases: ["흑돼지", "black pork", "黒豚", "黑猪"], emoji: "🐷" },
  { id: "seafood", group: "sea", name: { ko: "해물", en: "Seafood", ja: "海鮮", zh: "海鲜", "zh-Hant": "海鮮" }, aliases: ["해산물", "새우", "shrimp", "エビ", "虾", "海女", "haenyeo"], emoji: "🦐" },
  { id: "abalone", group: "sea", name: { ko: "전복", en: "Abalone", ja: "アワビ", zh: "鲍鱼", "zh-Hant": "鮑魚" }, aliases: ["jeonbok", "鮑"], emoji: "🐚" },
  { id: "urchin", group: "sea", name: { ko: "성게", en: "Sea Urchin", ja: "ウニ", zh: "海胆", "zh-Hant": "海膽" }, aliases: ["uni", "雲丹"], emoji: "🟠" },
  { id: "bomal", group: "sea", name: { ko: "보말", en: "Top Shell (bomal)", ja: "ボマル（巻貝）", zh: "海螺（Bomal）", "zh-Hant": "海螺（Bomal）" }, aliases: ["sea snail", "top shell", "巻貝", "海螺"], emoji: "🐌" },
  { id: "chicken", group: "air", name: { ko: "닭", en: "Chicken", ja: "鶏肉", zh: "鸡肉", "zh-Hant": "雞肉" }, aliases: ["치킨", "チキン", "鸡", "炸鸡"], emoji: "🐔" },
  { id: "pheasant", group: "air", name: { ko: "꿩", en: "Pheasant", ja: "キジ", zh: "野鸡", "zh-Hant": "野雞" }, aliases: ["kkwong", "雉", "雉鸡"], emoji: "🦃" },
  { id: "duck", group: "air", name: { ko: "오리", en: "Duck", ja: "鴨", zh: "鸭", "zh-Hant": "鴨" }, aliases: ["ori", "アヒル", "鸭子"], emoji: "🦆" },
  { id: "beef", group: "land", name: { ko: "소고기", en: "Beef", ja: "牛肉", zh: "牛肉", "zh-Hant": "牛肉" }, aliases: ["쇠고기", "hangover"], emoji: "🐮" },
  { id: "tteok", group: "land", name: { ko: "떡", en: "Rice Cake", ja: "餅", zh: "年糕", "zh-Hant": "年糕" }, aliases: ["tteok", "トック", "糕"], emoji: "🍡" },
];

export const DISHES: Dish[] = [
  // 갈치
  {
    id: "galchi-gui",
    family: "galchi",
    name: { ko: "갈치구이", en: "Grilled Hairtail", ja: "タチウオの塩焼き", zh: "烤带鱼", "zh-Hant": "烤帶魚" },
    desc: {
      ko: "소금을 뿌려 노릇하게 구운 제주 은갈치예요.",
      en: "Jeju silver hairtail, salted and grilled until golden.",
      ja: "塩をふってこんがり焼いた済州産のタチウオです。",
      zh: "撒盐烤至金黄的济州银带鱼。",
      "zh-Hant": "撒鹽烤至金黃的濟州銀帶魚。",
    },
    spice: 0,
    emoji: "🐟",
  },
  {
    id: "galchi-jorim",
    family: "galchi",
    name: { ko: "갈치조림", en: "Braised Hairtail", ja: "タチウオの煮付け", zh: "辣炖带鱼", "zh-Hant": "辣燉帶魚" },
    desc: {
      ko: "갈치와 무를 매콤한 양념에 졸였어요.",
      en: "Hairtail and radish braised in a spicy red-pepper sauce.",
      ja: "タチウオと大根をピリ辛だれで煮込みました。",
      zh: "带鱼和萝卜用香辣酱汁炖煮。",
      "zh-Hant": "帶魚和蘿蔔用香辣醬汁燉煮。",
    },
    photo: "/photos/food-galchi-jorim.jpg",
    spice: 2,
    emoji: "🍲",
  },
  {
    id: "galchi-guk",
    family: "galchi",
    name: { ko: "갈치국", en: "Hairtail Soup", ja: "タチウオのスープ", zh: "带鱼汤", "zh-Hant": "帶魚湯" },
    desc: {
      ko: "싱싱한 갈치에 늙은 호박과 배추를 넣어 맑게 끓인 제주 국이에요.",
      en: "A clear Jeju soup of fresh hairtail with pumpkin and napa cabbage.",
      ja: "新鮮なタチウオにカボチャと白菜を入れた、済州の澄んだスープです。",
      zh: "新鲜带鱼加南瓜和白菜煮成的济州清汤。",
      "zh-Hant": "新鮮帶魚加南瓜和白菜煮成的濟州清湯。",
    },
    siwon: true,
    spice: 0,
    emoji: "🥣",
  },
  // 고등어
  {
    id: "mackerel-gui",
    family: "mackerel",
    name: { ko: "고등어구이", en: "Grilled Mackerel", ja: "サバの塩焼き", zh: "烤青花鱼", "zh-Hant": "烤青花魚" },
    desc: {
      ko: "기름진 고등어를 소금구이로 구웠어요.",
      en: "Rich, oily mackerel grilled with salt.",
      ja: "脂ののったサバを塩焼きにしました。",
      zh: "肥美的青花鱼盐烤。",
      "zh-Hant": "肥美的青花魚鹽烤。",
    },
    spice: 0,
    emoji: "🐟",
  },
  {
    id: "mackerel-hoe",
    family: "mackerel",
    name: { ko: "고등어회", en: "Mackerel Sashimi", ja: "サバの刺身", zh: "青花鱼生鱼片", "zh-Hant": "青花魚生魚片" },
    desc: {
      ko: "금방 상하는 고등어를 바로 잡아 회로 먹는, 제주에서만 맛볼 수 있는 별미예요.",
      en: "Raw mackerel spoils fast, so fresh mackerel sashimi is a treat you find in Jeju.",
      ja: "傷みやすいサバを獲れたてで刺身に。済州ならではの味です。",
      zh: "青花鱼容易变质，现捕现切的生鱼片是济州才有的美味。",
      "zh-Hant": "青花魚容易变質，現捕現切的生魚片是濟州才有的美味。",
    },
    spice: 0,
    sauces: ["chogochujang", "soy-wasabi"],
    emoji: "🍣",
  },
  {
    id: "mackerel-jorim",
    family: "mackerel",
    name: { ko: "고등어조림", en: "Braised Mackerel", ja: "サバの煮付け", zh: "炖青花鱼", "zh-Hant": "燉青花魚" },
    desc: {
      ko: "고등어와 무를 매콤하게 졸였어요.",
      en: "Mackerel and radish braised in a spicy sauce.",
      ja: "サバと大根をピリ辛に煮込みました。",
      zh: "青花鱼和萝卜辣味炖煮。",
      "zh-Hant": "青花魚和蘿蔔辣味燉煮。",
    },
    spice: 2,
    emoji: "🍲",
  },
  // 옥돔
  {
    id: "okdom-gui",
    family: "okdom",
    name: { ko: "옥돔구이", en: "Grilled Tilefish", ja: "アマダイの焼き物", zh: "烤方头鱼", "zh-Hant": "烤方頭魚" },
    desc: {
      ko: "반쯤 말린 옥돔을 구운, 제주를 대표하는 생선구이예요.",
      en: "Half-dried tilefish, grilled — Jeju's signature grilled fish.",
      ja: "半干しのアマダイを焼いた、済州を代表する焼き魚です。",
      zh: "半干方头鱼烤制而成，是济州的代表性烤鱼。",
      "zh-Hant": "半乾方頭魚烤製而成，是濟州的代表性烤魚。",
    },
    spice: 0,
    emoji: "🐠",
  },
  {
    id: "okdom-miyeokguk",
    family: "okdom",
    name: { ko: "옥돔미역국", en: "Tilefish Seaweed Soup", ja: "アマダイのわかめスープ", zh: "方头鱼海带汤", "zh-Hant": "方頭魚海帶湯" },
    desc: {
      ko: "옥돔과 미역으로 끓인 담백한 국이에요.",
      en: "A light soup of tilefish and seaweed.",
      ja: "アマダイとワカメのあっさりしたスープです。",
      zh: "方头鱼和海带煮成的清淡汤。",
      "zh-Hant": "方頭魚和海帶煮成的清淡湯。",
    },
    siwon: true,
    spice: 0,
    emoji: "🥣",
  },
  // 돼지고기
  {
    id: "black-pork",
    family: "pork",
    name: { ko: "흑돼지구이", en: "Grilled Jeju Black Pork", ja: "済州黒豚焼き", zh: "烤济州黑猪肉", "zh-Hant": "烤濟州黑豬肉" },
    desc: {
      ko: "두툼한 흑돼지를 구워 상추·깻잎에 싸 먹어요.",
      en: "Thick-cut black pork grilled at your table, wrapped in lettuce and perilla leaves.",
      ja: "厚切りの黒豚を焼いて、サンチュやエゴマの葉で包んで食べます。",
      zh: "厚切黑猪肉烤好后，用生菜和苏子叶包着吃。",
      "zh-Hant": "厚切黑豬肉烤好後，用生菜和蘇子葉包著吃。",
    },
    photo: "/photos/food-pork-ssam.jpg",
    spice: 0,
    sauces: ["meljeot", "ssamjang"],
    emoji: "🥓",
  },
  {
    id: "gogi-guksu",
    family: "pork",
    name: { ko: "고기국수", en: "Gogi-guksu (Pork Noodle Soup)", ja: "コギグクス（豚肉そうめん）", zh: "猪肉面（Gogi-guksu）", "zh-Hant": "豬肉麵（Gogi-guksu）" },
    desc: {
      ko: "진한 돼지뼈 국물에 국수를 말고 삶은 돼지고기를 올렸어요.",
      en: "Noodles in rich pork-bone broth, topped with slices of boiled pork.",
      ja: "濃厚な豚骨スープの麺に、ゆで豚をのせました。",
      zh: "浓郁猪骨汤配面条，上面铺着白切猪肉。",
      "zh-Hant": "濃郁豬骨湯配麵條，上面鋪著白切豬肉。",
    },
    aliases: ["noodle", "麺", "面"],
    photo: "/photos/food-gogi-guksu.jpg",
    spice: 0,
    sauces: ["dadaegi"],
    emoji: "🍜",
  },
  {
    id: "momguk",
    family: "pork",
    name: { ko: "몸국", en: "Momguk (Pork & Gulfweed Soup)", ja: "モムグク（豚と海藻のスープ）", zh: "猪骨海藻汤（Momguk）", "zh-Hant": "豬骨海藻湯（Momguk）" },
    desc: {
      ko: "돼지고기 국물에 모자반을 넣고 메밀가루로 걸쭉하게 끓인 제주 전통 국이에요.",
      en: "Jeju's traditional soup: pork broth with gulfweed (mojaban), thickened with buckwheat flour.",
      ja: "豚のだしに海藻モジャバンを入れ、そば粉でとろみをつけた済州の伝統スープです。",
      zh: "猪骨汤加入马尾藻，再以荞麦粉勾芡的济州传统汤品。",
      "zh-Hant": "豬骨湯加入馬尾藻，再以蕎麥粉勾芡的濟州傳統湯品。",
    },
    aliases: ["seaweed", "海藻"],
    spice: 0,
    sauces: ["dadaegi"],
    emoji: "🍲",
  },
  {
    id: "dombe-gogi",
    family: "pork",
    name: { ko: "돔베고기", en: "Dombe-gogi (Sliced Boiled Pork)", ja: "トンベコギ（ゆで豚）", zh: "白切猪肉（Dombe-gogi）", "zh-Hant": "白切豬肉（Dombe-gogi）" },
    desc: {
      ko: "삶은 돼지고기를 나무 도마(돔베)째 썰어 내는 제주식 수육이에요.",
      en: "Boiled pork sliced and served right on a wooden cutting board (dombe), Jeju style.",
      ja: "ゆでた豚肉を木のまな板（トンベ）ごと切って出す、済州式の料理です。",
      zh: "把煮好的猪肉放在木砧板（돔베）上直接切片上桌，是济州的吃法。",
      "zh-Hant": "把煮好的豬肉放在木砧板（돔베）上直接切片上桌，是濟州的吃法。",
    },
    spice: 0,
    sauces: ["saeujeot", "meljeot"],
    emoji: "🍖",
  },
  // 해물
  {
    id: "haemul-ttukbaegi",
    family: "seafood",
    name: { ko: "해물뚝배기", en: "Seafood Hot Pot (Ttukbaegi)", ja: "海鮮トゥッペギ", zh: "海鲜砂锅", "zh-Hant": "海鮮砂鍋" },
    desc: {
      ko: "전복·새우·게·조개를 된장 국물에 보글보글 끓였어요.",
      en: "Abalone, shrimp, crab and clams bubbling in a soybean-paste broth.",
      ja: "アワビ・エビ・カニ・貝を味噌ベースのスープでぐつぐつ煮込みました。",
      zh: "鲍鱼、虾、蟹、蛤蜊用大酱汤咕嘟咕嘟炖煮。",
      "zh-Hant": "鮑魚、蝦、蟹、蛤蜊用大醬湯咕嘟咕嘟燉煮。",
    },
    aliases: ["전복", "abalone", "アワビ", "鲍鱼"],
    siwon: true,
    spice: 1,
    emoji: "🍲",
  },
  {
    id: "haemul-ramyeon",
    family: "seafood",
    name: { ko: "해물라면", en: "Seafood Ramyeon", ja: "海鮮ラーメン", zh: "海鲜拉面", "zh-Hant": "海鮮拉麵" },
    desc: {
      ko: "새우·바지락·오징어를 넣어 얼큰하게 끓인 라면이에요.",
      en: "Spicy instant-style noodles cooked with shrimp, clams and squid.",
      ja: "エビ・アサリ・イカを入れたピリ辛のラーメンです。",
      zh: "加入虾、蛤蜊和鱿鱼煮成的香辣拉面。",
      "zh-Hant": "加入蝦、蛤蜊和魷魚煮成的香辣拉麵。",
    },
    aliases: ["ramen", "noodle", "ラーメン", "面"],
    photo: "/photos/food-haemul-ramyeon.jpg",
    siwon: true,
    spice: 2,
    emoji: "🍜",
  },
  {
    id: "seafood-platter",
    family: "seafood",
    name: { ko: "해산물 모둠", en: "Haenyeo Seafood Platter", ja: "海女の海鮮盛り合わせ", zh: "海女海鲜拼盘", "zh-Hant": "海女海鮮拼盤" },
    desc: {
      ko: "해녀가 잡은 소라·해삼·문어 등을 한 접시에 담았어요.",
      en: "Conch, sea cucumber, octopus and more, caught by Jeju's haenyeo divers.",
      ja: "海女がとったサザエ・ナマコ・タコなどを盛り合わせました。",
      zh: "海女捕捞的海螺、海参、章鱼等装成一盘。",
      "zh-Hant": "海女捕撈的海螺、海參、章魚等裝成一盤。",
    },
    aliases: ["octopus", "문어", "タコ", "章鱼"],
    photo: "/photos/food-seafood.jpg",
    spice: 0,
    sauces: ["chogochujang", "soy-wasabi"],
    emoji: "🐙",
  },
  // 전복
  {
    id: "jeonbok-juk",
    family: "abalone",
    name: { ko: "전복죽", en: "Abalone Porridge", ja: "アワビ粥", zh: "鲍鱼粥", "zh-Hant": "鮑魚粥" },
    desc: {
      ko: "전복 내장으로 초록빛을 낸 고소한 죽이에요.",
      en: "Savory rice porridge, tinted green by the abalone innards.",
      ja: "アワビの肝で緑色に仕上げた、香ばしいお粥です。",
      zh: "用鲍鱼内脏煮出淡绿色的香浓粥。",
      "zh-Hant": "用鮑魚內臟煮出淡綠色的香濃粥。",
    },
    aliases: ["porridge", "粥"],
    spice: 0,
    emoji: "🥣",
  },
  {
    id: "jeonbok-gui",
    family: "abalone",
    name: { ko: "전복구이", en: "Butter-grilled Abalone", ja: "アワビのバター焼き", zh: "黄油烤鲍鱼", "zh-Hant": "黃油烤鮑魚" },
    desc: {
      ko: "버터를 둘러 전복을 구웠어요.",
      en: "Abalone grilled in butter.",
      ja: "アワビをバターで焼きました。",
      zh: "用黄油烤制的鲍鱼。",
      "zh-Hant": "用黃油烤製的鮑魚。",
    },
    spice: 0,
    emoji: "🐚",
  },
  // 성게
  {
    id: "seongge-miyeokguk",
    family: "urchin",
    name: { ko: "성게미역국", en: "Sea Urchin Seaweed Soup", ja: "ウニのわかめスープ", zh: "海胆海带汤", "zh-Hant": "海膽海帶湯" },
    desc: {
      ko: "성게알과 미역을 넣어 시원하게 끓인 국이에요.",
      en: "A refreshing seaweed soup with fresh sea urchin roe.",
      ja: "ウニとワカメを入れた、すっきりしたスープです。",
      zh: "加入海胆和海带煮成的鲜美汤。",
      "zh-Hant": "加入海膽和海帶煮成的鮮美湯。",
    },
    siwon: true,
    spice: 0,
    emoji: "🥣",
  },
  {
    id: "seongge-bibimbap",
    family: "urchin",
    name: { ko: "성게비빔밥", en: "Sea Urchin Bibimbap", ja: "ウニビビンバ", zh: "海胆拌饭", "zh-Hant": "海膽拌飯" },
    desc: {
      ko: "밥 위에 성게알을 듬뿍 올려 비벼 먹어요.",
      en: "Rice topped generously with sea urchin roe — mix and enjoy.",
      ja: "ご飯にウニをたっぷりのせて、混ぜて食べます。",
      zh: "米饭上铺满海胆，拌匀后享用。",
      "zh-Hant": "米飯上鋪滿海膽，拌匀後享用。",
    },
    aliases: ["bibimbap", "ビビンバ", "拌饭"],
    spice: 1,
    sauces: ["gochujang"],
    emoji: "🍚",
  },
  // 보말
  {
    id: "bomal-juk",
    family: "bomal",
    name: { ko: "보말죽", en: "Top Shell Porridge", ja: "ボマル粥", zh: "海螺粥", "zh-Hant": "海螺粥" },
    desc: {
      ko: "작은 바다고둥 보말로 끓인 죽이에요.",
      en: "Rice porridge cooked with small sea snails (bomal).",
      ja: "小さな巻貝ボマルで作ったお粥です。",
      zh: "用小海螺（보말）熬成的粥。",
      "zh-Hant": "用小海螺（보말）熬成的粥。",
    },
    aliases: ["porridge", "粥"],
    spice: 0,
    emoji: "🥣",
  },
  {
    id: "bomal-kalguksu",
    family: "bomal",
    name: { ko: "보말칼국수", en: "Top Shell Noodle Soup", ja: "ボマルカルグクス（貝の手打ち麺）", zh: "海螺刀切面", "zh-Hant": "海螺刀切麵" },
    desc: {
      ko: "보말 국물에 칼국수를 넣어 끓였어요.",
      en: "Hand-cut noodles in a sea-snail broth.",
      ja: "ボマルのスープで煮込んだ手打ち麺です。",
      zh: "海螺汤配手擀刀切面。",
      "zh-Hant": "海螺湯配手擀刀切麵。",
    },
    aliases: ["noodle", "麺", "面"],
    siwon: true,
    spice: 0,
    sauces: ["dadaegi"],
    emoji: "🍜",
  },
  // 닭
  {
    id: "chicken",
    family: "chicken",
    name: { ko: "치킨", en: "Korean Fried Chicken", ja: "韓国風フライドチキン", zh: "韩式炸鸡", "zh-Hant": "韓式炸雞" },
    desc: {
      ko: "후라이드와 양념을 반반으로 즐기는 한국식 치킨이에요.",
      en: "Korean fried chicken — try half crispy, half sweet-and-spicy.",
      ja: "フライドと甘辛ヤンニョムの半々で楽しむ韓国チキンです。",
      zh: "原味和甜辣酱各半的韩式炸鸡。",
      "zh-Hant": "原味和甜辣醬各半的韓式炸雞。",
    },
    photo: "/photos/food-chicken.jpg",
    spice: 1,
    sauces: ["yangnyeom"],
    emoji: "🍗",
  },
  {
    id: "samgyetang",
    family: "chicken",
    name: { ko: "삼계탕", en: "Samgyetang (Ginseng Chicken Soup)", ja: "サムゲタン（参鶏湯）", zh: "参鸡汤", "zh-Hant": "參雞湯" },
    desc: {
      ko: "어린 닭에 인삼과 찹쌀을 넣고 푹 끓인 보양식이에요.",
      en: "A whole young chicken stuffed with ginseng and sticky rice, slow-simmered.",
      ja: "若鶏に高麗人参ともち米を詰めて煮込んだ滋養料理です。",
      zh: "童子鸡塞入人参和糯米慢炖的滋补汤。",
      "zh-Hant": "童子雞塞入人參和糯米慢燉的滋補湯。",
    },
    aliases: ["ginseng", "人参", "参鶏湯"],
    photo: "/photos/food-samgyetang.jpg",
    spice: 0,
    sauces: ["salt"],
    emoji: "🥣",
  },
  {
    id: "dakbokkeumtang",
    family: "chicken",
    name: { ko: "닭볶음탕", en: "Dakbokkeumtang (Spicy Braised Chicken)", ja: "タッポックムタン（鶏の甘辛煮込み）", zh: "辣炖鸡块", "zh-Hant": "辣燉雞塊" },
    desc: {
      ko: "닭과 감자를 고추장 양념에 칼칼하게 졸였어요.",
      en: "Chicken and potatoes braised in a spicy gochujang sauce.",
      ja: "鶏肉とじゃがいもをコチュジャンだれで煮込みました。",
      zh: "鸡块和土豆用辣椒酱炖煮。",
      "zh-Hant": "雞塊和土豆用辣椒醬燉煮。",
    },
    spice: 2,
    emoji: "🍲",
  },
  {
    id: "jjimdak",
    family: "chicken",
    name: { ko: "찜닭", en: "Jjimdak (Soy-braised Chicken)", ja: "チムタク（鶏の醤油煮）", zh: "安东炖鸡", "zh-Hant": "安東燉雞" },
    desc: {
      ko: "간장 양념에 닭·당면·채소를 달짝지근하게 졸였어요.",
      en: "Chicken, glass noodles and vegetables braised in sweet soy sauce.",
      ja: "鶏肉・春雨・野菜を甘い醤油だれで煮込みました。",
      zh: "鸡肉、粉条和蔬菜用甜酱油炖煮。",
      "zh-Hant": "雞肉、粉條和蔬菜用甜醬油燉煮。",
    },
    spice: 1,
    emoji: "🍲",
  },
  {
    id: "dakgangjeong",
    family: "chicken",
    name: { ko: "닭강정", en: "Dakgangjeong (Sweet Crispy Chicken Bites)", ja: "タッカンジョン（甘辛から揚げ）", zh: "韩式甜脆炸鸡块", "zh-Hant": "韓式甜脆炸雞塊" },
    desc: {
      ko: "바삭하게 튀긴 닭에 달콤한 소스를 버무렸어요. 시장 간식으로 인기예요.",
      en: "Crispy fried chicken bites tossed in a sweet glaze — a popular market snack.",
      ja: "カリッと揚げた鶏に甘いたれを絡めた、市場で人気のおやつです。",
      zh: "炸得酥脆的鸡块裹上甜酱，是市场里的人气小吃。",
      "zh-Hant": "炸得酥脆的雞塊裹上甜醬，是市場裡的人氣小吃。",
    },
    spice: 1,
    emoji: "🍗",
  },
  {
    id: "dakgalbi",
    family: "chicken",
    name: { ko: "닭갈비", en: "Dakgalbi (Spicy Stir-fried Chicken)", ja: "タッカルビ", zh: "铁板辣炒鸡（Dakgalbi）", "zh-Hant": "鐵板辣炒雞（Dakgalbi）" },
    desc: {
      ko: "닭고기와 양배추·떡을 매콤한 양념에 철판에 볶아요.",
      en: "Chicken, cabbage and rice cakes stir-fried in a spicy sauce on a hot plate.",
      ja: "鶏肉とキャベツ・トッポッキを辛いたれで鉄板炒めにします。",
      zh: "鸡肉、卷心菜和年糕用辣酱在铁板上翻炒。",
      "zh-Hant": "雞肉、捲心菜和年糕用辣醬在鐵板上翻炒。",
    },
    spice: 2,
    emoji: "🍳",
  },
  {
    id: "kkwong-memil",
    family: "pheasant",
    name: { ko: "꿩메밀국수", en: "Pheasant Buckwheat Noodles", ja: "キジそば", zh: "野鸡荞麦面", "zh-Hant": "野雞蕎麥麵" },
    desc: {
      ko: "꿩 국물에 메밀국수를 만 제주 향토 음식이에요.",
      en: "Buckwheat noodles in pheasant broth — a Jeju local dish.",
      ja: "キジのだしにそばを入れた、済州の郷土料理です。",
      zh: "用野鸡汤配荞麦面的济州乡土料理。",
      "zh-Hant": "用野雞湯配蕎麥麵的濟州鄉土料理。",
    },
    aliases: ["buckwheat", "noodle", "そば", "荞麦"],
    siwon: true,
    spice: 0,
    sauces: ["dadaegi"],
    emoji: "🍜",
  },
  {
    id: "kkwong-shabu",
    family: "pheasant",
    name: { ko: "꿩샤브샤브", en: "Pheasant Shabu-shabu", ja: "キジしゃぶしゃぶ", zh: "野鸡涮锅", "zh-Hant": "野雞涮鍋" },
    desc: {
      ko: "얇게 썬 꿩고기를 끓는 국물에 살짝 데쳐 먹어요.",
      en: "Thin slices of pheasant swished in simmering broth.",
      ja: "薄切りのキジ肉を煮立ったスープにくぐらせて食べます。",
      zh: "薄切野鸡肉在滚汤里轻涮着吃。",
      "zh-Hant": "薄切野雞肉在滾湯裡輕涮著吃。",
    },
    spice: 0,
    emoji: "🥘",
  },
  {
    id: "ori-baeksuk",
    family: "duck",
    name: { ko: "오리백숙", en: "Ori-baeksuk (Herbal Duck Soup)", ja: "オリペクスク（鴨の薬膳煮込み）", zh: "药膳炖鸭", "zh-Hant": "藥膳燉鴨" },
    desc: {
      ko: "오리를 한방 재료와 함께 푹 고아 낸 보양식이에요.",
      en: "A whole duck slow-simmered with medicinal herbs — a nourishing dish.",
      ja: "鴨を漢方の材料とじっくり煮込んだ滋養料理です。",
      zh: "整只鸭加药材慢炖的滋补料理。",
      "zh-Hant": "整只鴨加藥材慢燉的滋補料理。",
    },
    spice: 0,
    sauces: ["salt"],
    emoji: "🥣",
  },
  {
    id: "ori-jumulleok",
    family: "duck",
    name: { ko: "오리주물럭", en: "Ori-jumulleok (Spicy Grilled Duck)", ja: "鴨のピリ辛焼き", zh: "辣烤鸭肉", "zh-Hant": "辣烤鴨肉" },
    desc: {
      ko: "오리고기를 매콤한 양념에 버무려 구워요.",
      en: "Duck meat marinated in a spicy sauce and grilled.",
      ja: "鴨肉をピリ辛だれに漬けて焼きます。",
      zh: "鸭肉用辣酱腌制后烤制。",
      "zh-Hant": "鴨肉用辣醬醃製後烤製。",
    },
    spice: 2,
    sauces: ["ssamjang"],
    emoji: "🍖",
  },
  // 소고기
  {
    id: "haejangguk",
    family: "beef",
    name: { ko: "해장국", en: "Haejang-guk (Hangover Soup)", ja: "ヘジャンクク（酔い覚ましスープ）", zh: "醒酒汤", "zh-Hant": "醒酒湯" },
    desc: {
      ko: "소뼈 국물에 우거지를 넣은 든든한 해장국이에요.",
      en: "A hearty beef-bone soup with cabbage greens — Korea's hangover cure.",
      ja: "牛骨スープに干し菜を入れた、二日酔いに効く韓国のスープです。",
      zh: "牛骨汤加干白菜叶的韩式醒酒汤。",
      "zh-Hant": "牛骨湯加乾白菜葉的韓式醒酒湯。",
    },
    photo: "/photos/food-haejangguk.jpg",
    siwon: true,
    spice: 1,
    sauces: ["dadaegi"],
    emoji: "🥣",
  },
  // 떡
  {
    id: "omegi-tteok",
    family: "tteok",
    name: { ko: "오메기떡", en: "Omegi-tteok (Millet Rice Cake)", ja: "オメギトック（粟餅）", zh: "粟米年糕（Omegi-tteok）", "zh-Hant": "粟米年糕（Omegi-tteok）" },
    desc: {
      ko: "차조로 빚어 팥고물을 묻힌 쫀득한 제주 떡이에요.",
      en: "Chewy Jeju rice cakes made of glutinous millet, coated with red bean.",
      ja: "もちきびで作り、小豆をまぶしたもちもちの済州の餅です。",
      zh: "用糯粟制成、裹上红豆的软糯济州年糕。",
      "zh-Hant": "用糯粟製成、裹上紅豆的軟糯濟州年糕。",
    },
    spice: 0,
    emoji: "🍡",
  },
  {
    id: "bing-tteok",
    family: "tteok",
    name: { ko: "빙떡", en: "Bing-tteok (Buckwheat Crepe Roll)", ja: "ピントック（そば粉のクレープ巻き）", zh: "荞麦卷饼（Bing-tteok）", "zh-Hant": "蕎麥捲餅（Bing-tteok）" },
    desc: {
      ko: "얇게 부친 메밀전에 무채를 넣고 돌돌 만 제주 떡이에요.",
      en: "A thin buckwheat crepe rolled around seasoned radish — a Jeju classic.",
      ja: "薄いそば粉のクレープで大根の和え物を巻いた、済州の伝統料理です。",
      zh: "薄荞麦饼卷入萝卜丝的济州传统点心。",
      "zh-Hant": "薄蕎麥餅捲入蘿蔔絲的濟州傳統點心。",
    },
    aliases: ["buckwheat", "そば", "荞麦"],
    spice: 0,
    emoji: "🌯",
  },
];

// 결과 화면의 짧은 안내. 검색한 언어로 바뀝니다.
export const DISH_UI: Record<MenuLang, { showing: string; noResult: string; count: (n: number) => string; ko: string }> = {
  ko: { showing: "한국어로 보고 있어요", noResult: "찾는 음식이 없어요. 다른 이름으로 검색해 보세요.", count: (n) => `${n}가지`, ko: "한국어" },
  en: { showing: "Showing in English", noResult: "No dishes found. Try another name.", count: (n) => `${n} ${n === 1 ? "dish" : "dishes"}`, ko: "In Korean" },
  ja: { showing: "日本語で表示しています", noResult: "見つかりませんでした。別の名前で検索してください。", count: (n) => `${n}品`, ko: "韓国語" },
  zh: { showing: "正在以中文显示", noResult: "没有找到相关菜品，请换个名称试试。", count: (n) => `${n}道`, ko: "韩语" },
  "zh-Hant": { showing: "正在以中文顯示", noResult: "沒有找到相關菜品，請換個名稱試試。", count: (n) => `${n}道`, ko: "韓語" },
};

// 검색창 아래 예시 검색어: 네 언어를 섞어, 어느 나라 말로 쳐도 된다는 걸 보여 줍니다.
export const DISH_EXAMPLES = ["갈치", "black pork", "ウニ", "鲍鱼", "mackerel", "보말"];

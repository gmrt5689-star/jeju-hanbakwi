// QR 로 여는 관광지 안내(예시)의 다섯 언어 문구. 관광지 입구 안내판의 QR 을 찍으면
// "지금 들어갈 수 있는지 · 붐비는지 · 언제 여는지" 를 손님의 언어로 보여 줍니다.
import type { MenuLang } from "./menuData";
import type { Schedule, Status } from "./openStatus";

type Text = Record<MenuLang, string>;
const t = (ko: string, en: string, ja: string, zh: string, zhHant: string): Text => ({ ko, en, ja, zh, "zh-Hant": zhHant });

export const PLACE_NAMES: Record<string, Text> = {
  seongsan: t("성산일출봉", "Seongsan Ilchulbong (Sunrise Peak)", "城山日出峰", "城山日出峰", "城山日出峰"),
  udo: t("우도", "Udo Island", "牛島（ウド）", "牛岛", "牛島"),
  seopjikoji: t("섭지코지", "Seopjikoji", "ソプチコジ", "涉地可支", "涉地可支"),
  pyoseon: t("표선해수욕장", "Pyoseon Beach", "表善海水浴場", "表善海水浴场", "表善海水浴場"),
  bijarim: t("비자림", "Bijarim Forest", "榧子林（ビジャリム）", "榧子林", "榧子林"),
  suwolbong: t("수월봉", "Suwolbong Peak", "水月峰", "水月峰", "水月峰"),
  sanbangsan: t("산방산", "Sanbangsan Mountain", "山房山", "山房山", "山房山"),
  osulloc: t("오설록 녹차밭", "O'sulloc Tea Fields", "オソルロック茶畑", "O'sulloc 绿茶园", "O'sulloc 綠茶園"),
  panpo: t("판포포구", "Panpo Port", "パンポ浦口", "板浦浦口", "板浦浦口"),
  cheonjiyeon: t("천지연폭포", "Cheonjiyeon Waterfall", "天地淵瀑布", "天地渊瀑布", "天地淵瀑布"),
  jusangjeolli: t("주상절리", "Jusangjeolli Cliffs", "柱状節理帯", "柱状节理带", "柱狀節理帶"),
  saeyeongyo: t("새연교", "Saeyeon Bridge", "セヨン橋", "新缘桥", "新緣橋"),
  soesokkak: t("쇠소깍", "Soesokkak", "ソェソッカク", "牛沼口（Soesokkak）", "牛沼口（Soesokkak）"),
  sangumburi: t("산굼부리", "Sangumburi Crater", "サングムブリ火口", "山君不离火山口", "山君不離火山口"),
  hamdeok: t("함덕해수욕장", "Hamdeok Beach", "咸徳海水浴場", "咸德海水浴场", "咸德海水浴場"),
  geumoreum: t("금오름", "Geumoreum Volcanic Cone", "今岳（クムオルム）", "金岳（Geumoreum）", "金岳（Geumoreum）"),
  saebyeol: t("새별오름", "Saebyeol Oreum", "セビョルオルム", "晓星岳（Saebyeol Oreum）", "曉星岳（Saebyeol Oreum）"),
  iho: t("이호테우 해변", "Iho Tewoo Beach", "梨湖テウ海辺", "梨湖Tewoo海边", "梨湖Tewoo海邊"),
  aquaplanet: t("아쿠아플라넷 제주", "Aqua Planet Jeju", "アクアプラネット済州", "济州水族馆（Aqua Planet）", "濟州水族館（Aqua Planet）"),
  dongmun: t("동문재래시장", "Dongmun Traditional Market", "東門在来市場", "东门传统市场", "東門傳統市場"),
  manjanggul: t("만장굴", "Manjanggul Lava Tube", "万丈窟", "万丈窟", "萬丈窟"),
};

// 관광지마다 따로 알아둘 것(날씨·계절)
export const PLACE_NOTES: Record<string, Text> = {
  aquaplanet: t("비 오는 날에 특히 붐벼요.", "Especially busy on rainy days.", "雨の日は特に混みます。", "下雨天特别拥挤。", "下雨天特別擁擠。"),
  dongmun: t(
    "저녁 야시장 때 가장 붐벼요.",
    "Busiest during the evening night market.",
    "夕方の夜市の時間が一番混みます。",
    "傍晚夜市时最拥挤。",
    "傍晚夜市時最擁擠。",
  ),
  saebyeol: t(
    "봄(3월) 들불축제 때 아주 붐벼요.",
    "Very crowded during the Fire Festival in March.",
    "春（3月）の野火祭りの時期はとても混みます。",
    "春季（3月）野火节期间非常拥挤。",
    "春季（3月）野火節期間非常擁擠。",
  ),
  udo: t(
    "바람이 세면 배가 안 떠요. 출발 전 운항 여부를 꼭 확인하세요. 렌터카는 섬에 들어갈 수 없어요.",
    "Ferries stop in strong wind — check before you go. Rental cars are not allowed on the island.",
    "風が強いと船が欠航します。出発前に運航状況を確認してください。レンタカーは島に入れません。",
    "风大时停航，出发前请确认是否开船。租赁车辆不能上岛。",
    "風大時停航，出發前請確認是否開船。租賃車輛不能上島。",
  ),
  panpo: t(
    "물놀이는 여름(7~8월)에 가장 붐벼요.",
    "Busiest for swimming and snorkeling in July–August.",
    "海遊びは夏（7〜8月）が一番混みます。",
    "夏季（7~8月）戏水的人最多。",
    "夏季（7~8月）戲水的人最多。",
  ),
};

export const PLACE_UI: Record<
  MenuLang,
  {
    badge: string;
    question: string;
    crowd: string;
    crowdLevels: string[];
    hours: string;
    anytime: string;
    lastEntry: string;
    dayoffRule: (nth: number, weekday: number) => string;
    notice: string;
    states: { open: string; closing: string; before: (open: string) => string; after: string; dayoff: string };
  }
> = {
  ko: {
    badge: "QR 공식 안내 (예시)",
    question: "지금 들어갈 수 있나요?",
    crowd: "붐빔",
    crowdLevels: ["한산해요", "보통이에요", "붐벼요", "매우 붐벼요"],
    hours: "운영 시간",
    anytime: "언제든 갈 수 있어요",
    lastEntry: "마지막 입장",
    dayoffRule: (n, w) => `매월 ${["", "첫째", "둘째", "셋째", "넷째"][n]} ${"일월화수목금토"[w]}요일 휴무`,
    notice: "운영 시간·휴무일·붐빔은 예시예요. 실제 서비스에서는 공식 실시간 자료와 연결해요.",
    states: { open: "들어갈 수 있어요", closing: "곧 입장 마감이에요", before: (o) => `${o}에 열어요`, after: "오늘 입장이 끝났어요", dayoff: "오늘은 휴무일이에요" },
  },
  en: {
    badge: "Official QR Guide (demo)",
    question: "Can I go in now?",
    crowd: "Crowd",
    crowdLevels: ["Quiet", "Moderate", "Busy", "Very busy"],
    hours: "Hours",
    anytime: "Open anytime",
    lastEntry: "Last entry",
    dayoffRule: (n, w) => `Closed on the ${["", "1st", "2nd", "3rd", "4th"][n]} ${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][w]} of each month`,
    notice: "Hours, closing days and crowd levels are sample data. A real service would use official live data.",
    states: { open: "Open — you can go in", closing: "Last entry soon", before: (o) => `Opens at ${o}`, after: "Entry closed for today", dayoff: "Closed today" },
  },
  ja: {
    badge: "公式QR案内（デモ）",
    question: "今入れますか？",
    crowd: "混雑",
    crowdLevels: ["空いています", "普通", "混んでいます", "とても混んでいます"],
    hours: "営業時間",
    anytime: "いつでも行けます",
    lastEntry: "最終入場",
    dayoffRule: (n, w) => `毎月第${n}${"日月火水木金土"[w]}曜日は休み`,
    notice: "営業時間・休業日・混雑はサンプルです。実際のサービスでは公式のリアルタイム情報と連携します。",
    states: { open: "入場できます", closing: "まもなく入場終了", before: (o) => `${o}に開きます`, after: "本日の入場は終了しました", dayoff: "本日は休業日です" },
  },
  zh: {
    badge: "官方QR指南（示例）",
    question: "现在可以入场吗？",
    crowd: "拥挤程度",
    crowdLevels: ["人少", "一般", "拥挤", "非常拥挤"],
    hours: "开放时间",
    anytime: "全天开放",
    lastEntry: "最晚入场",
    dayoffRule: (n, w) => `每月第${n}个星期${"日一二三四五六"[w]}休息`,
    notice: "开放时间、休息日和拥挤程度为示例数据，实际服务将连接官方实时数据。",
    states: { open: "可以入场", closing: "即将停止入场", before: (o) => `${o}开放`, after: "今日已停止入场", dayoff: "今天休息" },
  },
  "zh-Hant": {
    badge: "官方QR指南（示例）",
    question: "現在可以入場嗎？",
    crowd: "擁擠程度",
    crowdLevels: ["人少", "一般", "擁擠", "非常擁擠"],
    hours: "開放時間",
    anytime: "全天開放",
    lastEntry: "最晚入場",
    dayoffRule: (n, w) => `每月第${n}個星期${"日一二三四五六"[w]}休息`,
    notice: "開放時間、休息日和擁擠程度為示例資料，實際服務將連接官方即時資料。",
    states: { open: "可以入場", closing: "即將停止入場", before: (o) => `${o}開放`, after: "今日已停止入場", dayoff: "今天休息" },
  },
};

/** 상태를 그 언어의 한 줄로. 예) "Opens at 09:00" */
export function statusText(status: Status, schedule: Schedule, lang: MenuLang): string {
  const s = PLACE_UI[lang].states;
  if (status.state === "before") return s.before(schedule.open ?? "");
  return s[status.state];
}

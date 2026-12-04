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
  hallasan: t("한라산(성판악)", "Hallasan (Seongpanak Trail)", "漢拏山（城板岳コース）", "汉拿山（城板岳路线）", "漢拏山（城板岳路線）"),
  beophwan: t("법환 다이빙(범섬)", "Beophwan Diving (Beomseom Islet)", "法環ダイビング（虎島）", "法还潜水（虎岛）", "法還潛水（虎島）"),
  park981: t("9.81파크(카트)", "9.81 Park (Go-karts)", "9.81パーク（カート）", "9.81公园（卡丁车）", "9.81公園（卡丁車）"),
  hueree: t("휴애리(꽃 축제)", "Hueree Park (Flower Festival)", "休愛里（花祭り）", "休爱里（花节）", "休愛里（花節）"),
  gasiri: t("가시리 유채꽃길", "Gasi-ri Canola Flower Road", "加時里 菜の花ロード", "加时里油菜花路", "加時里油菜花路"),
  worldcup: t("제주월드컵경기장", "Jeju World Cup Stadium", "済州ワールドカップ競技場", "济州世界杯体育场", "濟州世界盃體育場"),
  wind1947: t("윈드1947 테마파크", "WIND1947 Theme Park", "WIND1947 テーマパーク", "WIND1947 主题乐园", "WIND1947 主題樂園"),
  horsepark: t("제주승마공원(애월)", "Jeju Horse Riding Park (Aewol)", "済州乗馬公園（涯月）", "济州骑马公园（涯月）", "濟州騎馬公園（涯月）"),
  sanbangride: t("산방산 승마체험", "Sanbangsan Horse Riding", "山房山 乗馬体験", "山房山骑马体验", "山房山騎馬體驗"),
  shooting: t("제주실탄사격장", "Jeju Live-fire Shooting Range", "済州実弾射撃場", "济州实弹射击场", "濟州實彈射擊場"),
  deureukumda: t("드르쿰다 승마장", "Deureukumda Horse Riding", "ドゥルクムダ乗馬場", "Deureukumda 骑马场", "Deureukumda 騎馬場"),
  gimnyeongdive: t("김녕 체험다이빙", "Gimnyeong Trial Diving", "金寧 体験ダイビング", "金宁体验潜水", "金寧體驗潛水"),
  run_gujwa: t("구좌 해안도로 코스", "Gujwa Coastal Road Course", "旧左 海岸道路コース", "旧左海岸公路路线", "舊左海岸公路路線"),
  run_seogwipo: t("서귀포 감귤마라톤 코스", "Seogwipo Tangerine Marathon Course", "西帰浦 みかんマラソンコース", "西归浦柑橘马拉松路线", "西歸浦柑橘馬拉松路線"),
  run_jeju: t("제주시 탑동 코스", "Jeju City Tapdong Course", "済州市 塔洞コース", "济州市塔洞路线", "濟州市塔洞路線"),
  chagwido: t("차귀도 다이빙(고산)", "Chagwido Diving (Gosan)", "遮帰島ダイビング（高山）", "遮归岛潜水（高山）", "遮歸島潛水（高山）"),
  seongsandive: t("성산 다이빙", "Seongsan Diving", "城山ダイビング", "城山潜水", "城山潛水"),
  jorangmal: t("가시리 조랑말체험공원", "Gasi-ri Pony Park", "加時里 ポニー体験公園", "加时里矮种马体验公园", "加時里矮種馬體驗公園"),
  jejumuseum: t("국립제주박물관", "Jeju National Museum", "国立済州博物館", "国立济州博物馆", "國立濟州博物館"),
  stonepark: t("제주돌문화공원", "Jeju Stone Park", "済州石文化公園", "济州石文化公园", "濟州石文化公園"),
  haenyeo: t("해녀박물관", "Haenyeo Museum", "海女博物館", "海女博物馆", "海女博物館"),
  aerospace: t("제주항공우주박물관", "Jeju Aerospace Museum", "済州航空宇宙博物館", "济州航空宇宙博物馆", "濟州航空宇宙博物館"),
  leejungseop: t("이중섭미술관", "Lee Jung-seop Art Museum", "李仲燮美術館", "李仲燮美术馆", "李仲燮美術館"),
  kimtschang: t("김창열미술관(저지)", "Kim Tschang-yeul Art Museum (Jeoji)", "金昌烈美術館（楮旨）", "金昌烈美术馆（楮旨）", "金昌烈美術館（楮旨）"),
  bunker: t("빛의 벙커(성산)", "Bunker de Lumières (Seongsan)", "光のバンカー（城山）", "光之地堡（城山）", "光之地堡（城山）"),
  seongeup: t("성읍민속마을", "Seongeup Folk Village", "城邑民俗村", "城邑民俗村", "城邑民俗村"),
  hallimpark: t("한림공원", "Hallim Park", "翰林公園", "翰林公园", "翰林公園"),
  jeonnongro: t("전농로 벚꽃길", "Jeonnong-ro Cherry Blossom Road", "典農路 桜並木", "典农路樱花路", "典農路櫻花路"),
  seongsancanola: t("성산 유채꽃밭", "Seongsan Canola Fields", "城山 菜の花畑", "城山油菜花田", "城山油菜花田"),
  aewolcitrus: t("감귤 따기(애월)", "Tangerine Picking (Aewol)", "みかん狩り（涯月）", "摘橘子（涯月）", "摘橘子（涯月）"),
  pyoseoncitrus: t("감귤 따기(표선)", "Tangerine Picking (Pyoseon)", "みかん狩り（表善）", "摘橘子（表善）", "摘橘子（表善）"),
  figure: t("피규어뮤지엄(창천)", "Figure Museum Jeju (Changcheon)", "フィギュアミュージアム済州（倉川）", "济州手办博物馆（仓川）", "濟州公仔博物館（倉川）"),
  wimi: t("감귤 따기(위미)", "Tangerine Picking (Wimi)", "みかん狩り（為美）", "摘橘子（为美）", "摘橘子（為美）"),
  folkvillage: t("제주민속촌", "Jeju Folk Village", "済州民俗村", "济州民俗村", "濟州民俗村"),
  jmoa: t("제주도립미술관", "Jeju Museum of Art", "済州道立美術館", "济州道立美术馆", "濟州道立美術館"),
  bonte: t("본태박물관", "Bonte Museum", "本態博物館", "本态博物馆", "本態博物館"),
  hellokitty: t("헬로키티 아일랜드", "Hello Kitty Island", "ハローキティアイランド", "Hello Kitty 岛", "Hello Kitty 島"),
  snoopy: t("스누피가든", "Snoopy Garden", "スヌーピーガーデン", "史努比花园", "史努比花園"),
  baengnokdam: t("한라산 정상(백록담)", "Hallasan Summit (Baengnokdam)", "漢拏山山頂（白鹿潭）", "汉拿山顶（白鹿潭）", "漢拏山頂（白鹿潭）"),
  gwaneumsa: t("한라산(관음사)", "Hallasan (Gwaneumsa Trail)", "漢拏山（観音寺コース）", "汉拿山（观音寺路线）", "漢拏山（觀音寺路線）"),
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
    "바람이 세면 배가 안 떠요. 출발 전 운항 여부를 꼭 확인하세요. 렌터카는 원칙적으로 들어갈 수 없어요(교통약자·영유아 동반, 우도 1박 이상 숙박 등 예외는 증빙 후 가능). 섬 안에서는 버스·전기자전거를 빌려 다녀요.",
    "Ferries stop in strong wind — check before you go. Rental cars are generally not allowed on the island (exceptions with proof, e.g. travelers with limited mobility or infants, or staying overnight on Udo). Get around by bus or rented e-bike.",
    "風が強いと船が欠航します。出発前に運航状況を確認してください。レンタカーは原則として島に入れません（交通弱者・乳幼児連れ、牛島に1泊以上など例外は証明書類で可）。島内はバスやレンタル電動自転車で回ります。",
    "风大时停航，出发前请确认是否开船。租赁车辆原则上不能上岛（行动不便者、携带婴幼儿、在牛岛住宿一晚以上等例外需出示证明）。岛内可乘公交或租电动自行车。",
    "風大時停航，出發前請確認是否開船。租賃車輛原則上不能上島（行動不便者、攜帶嬰幼兒、在牛島住宿一晚以上等例外需出示證明）。島內可搭公車或租電動自行車。",
  ),
  hallasan: t(
    "백록담 정상 코스는 탐방 예약이 필요해요. 정상까지 왕복 8~9시간이니 아침 일찍 출발하세요.",
    "The summit (Baengnokdam) trail requires an online reservation. Round trip takes 8–9 hours — start early.",
    "白鹿潭山頂コースは事前予約が必要です。往復8〜9時間かかるので朝早く出発しましょう。",
    "白鹿潭登顶路线需要提前预约。往返约8~9小时，请尽早出发。",
    "白鹿潭登頂路線需要提前預約。往返約8~9小時，請盡早出發。",
  ),
  gwaneumsa: t(
    "백록담 정상 코스는 탐방 예약이 필요해요. 성판악보다 가파르니 왕복 9~10시간을 잡고 아침 일찍 출발하세요.",
    "The summit trail requires an online reservation. Steeper than Seongpanak — allow 9–10 hours round trip and start early.",
    "白鹿潭山頂コースは事前予約が必要です。城板岳より急なので往復9〜10時間を見て朝早く出発しましょう。",
    "白鹿潭登顶路线需要提前预约。比城板岳路线更陡，往返约9~10小时，请尽早出发。",
    "白鹿潭登頂路線需要提前預約。比城板岳路線更陡，往返約9~10小時，請盡早出發。",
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

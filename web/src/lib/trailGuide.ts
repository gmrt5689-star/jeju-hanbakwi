// QR 로 여는 길 안내(한라산 등반 · 올레길 · 자전거 섬 일주). 들머리·안내판의 QR 이 /trail/길?lang=언어 를 담습니다.
// 주소에 언어가 없으면 손님 휴대폰의 언어 설정을 보고 그 나라 말로 엽니다(browserLang).
import { MENU_LANGS, type MenuLang } from "./menuData";

export const TRAIL_GUIDE_KEYS = ["hallasan", "olle", "bike"] as const;
export type TrailGuideKey = (typeof TRAIL_GUIDE_KEYS)[number];

/** 동선 짜기의 주제 이름 → 길 안내 화면. 이 세 주제만 QR 안내가 있습니다. */
export const TOPIC_GUIDE: Record<string, TrailGuideKey> = { "한라산 등반": "hallasan", 올레길: "olle", "자전거 섬 일주": "bike" };

/** 휴대폰 언어 설정(navigator.languages) → 화면 언어. 대만·홍콩·마카오 중국어는 번체, 다른 중국어는 간체, 모르는 언어는 영어. */
export function browserLang(langs: readonly string[]): MenuLang {
  for (const raw of langs) {
    const l = raw.toLowerCase();
    if (l.startsWith("zh")) return /hant|tw|hk|mo/.test(l) ? "zh-Hant" : "zh";
    const base = l.split("-")[0];
    if ((MENU_LANGS as readonly string[]).includes(base)) return base as MenuLang;
  }
  return "en";
}

type Text = Record<MenuLang, string>;
const t = (ko: string, en: string, ja: string, zh: string, zhHant: string): Text => ({ ko, en, ja, zh, "zh-Hant": zhHant });

export type TrailGuide = { emoji: string; title: Text; summary: Text; tips: Text[]; safety: { title: Text; body: Text; tel: string } };

// 연락처: 119 는 화재·구급, 1330 은 관광 통역 안내(24시간, 외국어). 올레는 제주올레 안심 콜센터.
const EMERGENCY = {
  title: t("위급할 때 119 · 통역 안내 1330", "Emergency 119 · Interpreter line 1330", "緊急時は119 · 通訳案内1330", "紧急情况拨打119 · 翻译咨询1330", "緊急情況撥打119 · 翻譯諮詢1330"),
  body: t(
    "다치거나 길을 잃으면 119 에 전화하세요. 1330 은 24시간 외국어로 관광 안내와 통역을 도와줘요.",
    "Call 119 if you are hurt or lost. 1330 is a 24-hour travel helpline with interpretation in foreign languages.",
    "けがをしたり道に迷ったら119へ。1330は24時間、外国語で観光案内と通訳をしてくれます。",
    "受伤或迷路时请拨打119。1330是24小时外语旅游咨询和翻译热线。",
    "受傷或迷路時請撥打119。1330是24小時外語旅遊諮詢和翻譯專線。",
  ),
  tel: "119",
};

export const TRAIL_GUIDES: Record<TrailGuideKey, TrailGuide> = {
  hallasan: {
    emoji: "🏔️",
    title: t("한라산 등반", "Hallasan Hiking", "漢拏山 登山", "汉拿山登山", "漢拏山登山"),
    summary: t(
      "정상 백록담(1,947m)으로 가는 길은 성판악과 관음사 두 곳이에요. 성판악 길로 왕복 약 8~9시간 걸려요.",
      "Two trails reach the summit crater Baengnokdam (1,947 m): Seongpanak and Gwaneumsa. Seongpanak takes about 8–9 hours round trip.",
      "山頂の白鹿潭（1,947m）へ行く道は城板岳と観音寺の2つ。城板岳コースで往復約8〜9時間です。",
      "登顶白鹿潭（1,947米）有城板岳和观音寺两条路线。城板岳路线往返约8~9小时。",
      "登頂白鹿潭（1,947公尺）有城板岳和觀音寺兩條路線。城板岳路線往返約8~9小時。",
    ),
    tips: [
      t("정상 코스는 미리 탐방 예약을 해야 해요(한라산국립공원 누리집).", "Summit trails need an online reservation in advance (Hallasan National Park website).", "山頂コースは事前の入山予約が必要です（漢拏山国立公園のサイト）。", "登顶路线需提前在汉拿山国立公园网站预约。", "登頂路線需提前在漢拏山國立公園網站預約。"),
      t("구간마다 올라갈 수 있는 마감 시간이 있고 계절마다 달라요. 아침 일찍 출발하세요.", "Each section has a cut-off time for going up, which changes by season. Start early in the morning.", "区間ごとに登れる締切時間があり、季節で変わります。朝早く出発しましょう。", "各路段都有上山截止时间，随季节变化。请早上尽早出发。", "各路段都有上山截止時間，隨季節變化。請早上盡早出發。"),
      t("산 위 날씨는 빨리 바뀌어요. 물·간식·겉옷·등산화를 꼭 챙기세요.", "Mountain weather changes fast. Bring water, snacks, a warm layer and hiking shoes.", "山の天気は急に変わります。水・行動食・上着・登山靴を必ず用意してください。", "山上天气变化快，请带好水、零食、外套和登山鞋。", "山上天氣變化快，請帶好水、零食、外套和登山鞋。"),
      t("겨울에는 눈이 쌓여 아이젠이 필요해요.", "In winter the trails are snowy — bring crampons.", "冬は雪が積もるのでアイゼンが必要です。", "冬季积雪，需要准备冰爪。", "冬季積雪，需要準備冰爪。"),
    ],
    safety: EMERGENCY,
  },
  olle: {
    emoji: "🥾",
    title: t("제주올레 걷기", "Jeju Olle Trail", "済州オルレ ウォーキング", "济州偶来小路徒步", "濟州偶來小路健行"),
    summary: t(
      "섬 둘레를 잇는 걷기 길이에요. 본섬 21코스와 우도 1-1코스, 한 코스는 10~21km로 보통 4~6시간 걸어요.",
      "A walking trail that circles the island: 21 main courses plus course 1-1 on Udo. Each course is 10–21 km, usually 4–6 hours.",
      "島をぐるりとつなぐ散策路です。本島21コースと牛島1-1コース。1コース10〜21kmで、ふつう4〜6時間歩きます。",
      "环岛徒步路线：本岛21条路线加牛岛1-1路线。每条10~21公里，一般走4~6小时。",
      "環島健行路線：本島21條路線加牛島1-1路線。每條10~21公里，一般走4~6小時。",
    ),
    tips: [
      t("파란 화살표는 정방향(1코스 → 21코스), 주황 화살표는 역방향이에요.", "Blue arrows point the forward direction (course 1 → 21); orange arrows point the reverse.", "青い矢印は順方向（1コース→21コース）、オレンジの矢印は逆方向です。", "蓝色箭头是正方向（1号→21号路线），橙色箭头是反方向。", "藍色箭頭是正方向（1號→21號路線），橘色箭頭是反方向。"),
      t("나무에 묶인 파랑·주황 리본과 조랑말 모양 '간세' 표지를 따라 걸어요.", "Follow the blue and orange ribbons tied to trees and the pony-shaped 'Ganse' markers.", "木に結ばれた青とオレンジのリボンと、ポニー形の「カンセ」標識をたどって歩きます。", "沿着树上的蓝橙丝带和小马形状的“Ganse”标志走。", "沿著樹上的藍橘絲帶和小馬形狀的「Ganse」標誌走。"),
      t("코스의 시작·중간·끝 지점 스탬프로 패스포트에 도장을 찍어요.", "Stamp your Olle passport at the start, middle and end points of each course.", "各コースのスタート・中間・ゴール地点のスタンプでパスポートに押印します。", "在每条路线的起点、中间点和终点为护照盖章。", "在每條路線的起點、中間點和終點為護照蓋章。"),
      t("해안길은 미끄럽고 그늘이 적어요. 물과 모자를 챙기세요.", "Coastal paths can be slippery with little shade. Bring water and a hat.", "海沿いの道は滑りやすく日陰が少ないです。水と帽子を持って行きましょう。", "海岸路段湿滑、遮阴少，请带水和帽子。", "海岸路段濕滑、遮陰少，請帶水和帽子。"),
    ],
    safety: {
      title: t("제주올레 안심 콜센터 ☎ 064-762-2190", "Jeju Olle Safety Call Center ☎ +82-64-762-2190", "済州オルレ 安心コールセンター ☎ +82-64-762-2190", "济州偶来安心呼叫中心 ☎ +82-64-762-2190", "濟州偶來安心客服中心 ☎ +82-64-762-2190"),
      body: t(
        "혼자 걷는다면 걷기 전에 일정을 알려 주세요. 1시간마다 안부 전화로 안전을 확인해 줘요. 평일 08:00~18:30 · 주말·공휴일 09:00~18:00. 위급할 때는 119.",
        "Walking alone? Share your plan before you start and they will call every hour to check on you. Weekdays 08:00–18:30 · weekends & holidays 09:00–18:00. Emergency: 119.",
        "一人で歩くなら出発前に予定を伝えてください。1時間ごとに安否確認の電話をくれます。平日08:00〜18:30・土日祝09:00〜18:00。緊急時は119。",
        "独自徒步请在出发前告知行程，每小时会打电话确认安全。工作日08:00~18:30 · 周末和节假日09:00~18:00。紧急情况拨打119。",
        "獨自健行請在出發前告知行程，每小時會打電話確認安全。平日08:00~18:30 · 週末和假日09:00~18:00。緊急情況撥打119。",
      ),
      tel: "+82-64-762-2190",
    },
  },
  bike: {
    emoji: "🚲",
    title: t("자전거 섬 일주(환상자전거길)", "Jeju Island Cycling Loop", "済州 自転車 島一周", "济州环岛自行车道", "濟州環島自行車道"),
    summary: t(
      "해안을 따라 섬을 한 바퀴 도는 약 234km 자전거길이에요. 보통 3~4일에 나눠 달려요.",
      "A cycling route of about 234 km around the island along the coast. Most riders take 3–4 days.",
      "海岸沿いに島を一周する約234kmの自転車道です。ふつう3〜4日に分けて走ります。",
      "沿海岸环岛一圈约234公里的自行车道，一般分3~4天骑完。",
      "沿海岸環島一圈約234公里的自行車道，一般分3~4天騎完。",
    ),
    tips: [
      t("인증센터 10곳에서 도장을 찍어요. 번호는 용두암에서 시계 반대 방향으로 이어져요.", "Collect stamps at 10 certification booths. They are numbered counterclockwise from Yongduam.", "認証センター10か所でスタンプを押します。番号は龍頭岩から反時計回りに続きます。", "在10个认证中心盖章，编号从龙头岩开始按逆时针方向排列。", "在10個認證中心蓋章，編號從龍頭岩開始按逆時針方向排列。"),
      t("서쪽 해안은 바람이 세고, 남쪽 송악산~표선은 오르막·내리막이 이어져요.", "The west coast is windy, and the south from Songaksan to Pyoseon has rolling hills.", "西海岸は風が強く、南の松岳山〜表善は上り下りが続きます。", "西海岸风大，南部松岳山至表善一带上下坡较多。", "西海岸風大，南部松岳山至表善一帶上下坡較多。"),
      t("차와 함께 쓰는 길도 있어요. 헬멧을 쓰고, 어두우면 앞뒤 불을 켜세요.", "Some sections share the road with cars. Wear a helmet and use front and rear lights after dark.", "車と共用の道もあります。ヘルメットをかぶり、暗いときは前後のライトをつけましょう。", "部分路段与汽车共用，请戴头盔，天黑时打开前后车灯。", "部分路段與汽車共用，請戴安全帽，天黑時打開前後車燈。"),
    ],
    safety: EMERGENCY,
  },
};

/** 화면 바깥 문구(언어마다). */
export const TRAIL_GUIDE_UI: Record<MenuLang, { badge: string; tips: string; auto: string; call: string }> = {
  ko: { badge: "QR 길 안내", tips: "알아 두세요", auto: "휴대폰 언어에 맞춰 열었어요", call: "전화 걸기" },
  en: { badge: "QR Trail Guide", tips: "Good to know", auto: "Opened in your phone's language", call: "Call" },
  ja: { badge: "QR ルート案内", tips: "知っておきたいこと", auto: "スマホの言語で表示しています", call: "電話する" },
  zh: { badge: "QR 路线指南", tips: "注意事项", auto: "已按手机语言显示", call: "拨打电话" },
  "zh-Hant": { badge: "QR 路線指南", tips: "注意事項", auto: "已依手機語言顯示", call: "撥打電話" },
};

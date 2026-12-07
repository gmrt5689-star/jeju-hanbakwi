import type { Copy } from "./revision";
// 첫 화면에 보여 줄 임시 데이터입니다.
// 지금 단계(1일차)에는 서버(api)가 없어서 여기에 적어 둡니다.
// 서버를 만든 뒤에는 이 값들을 api 에서 받아 오도록 옮겨야 합니다. (AGENTS.md: 데이터는 api 에서)

export type TravelMode = "car" | "bus";

export type Region = {
  id: string;
  name: string; // 권역 이름
  area: string; // 대표 지역
  mountain: Copy; // 산·오름 (남부처럼 폭포를 넣을 때는 mountainKind 를 "waterfall" 로)
  mountainKind?: "waterfall"; // 첫 칸 아이콘을 산 대신 폭포(물방울)로
  activityKind?: "forest"; // 셋째 칸 아이콘을 위치 표시 대신 숲(나무)으로
  sea: Copy; // 바다
  activity: string; // 체험·문화
  // 제주공항에서 이 권역의 대표 관광지까지 걸리는 대략적인 시간(분). 길 상황에 따라 달라집니다.
  minutes: Record<TravelMode, number>;
};

export const REGIONS: Region[] = [
  {
    id: "east",
    name: "동부",
    area: "성산·구좌",
    mountain: "성산일출봉",
    sea: "우도",
    activity: "비자림·아쿠아플라넷",
    activityKind: "forest",
    minutes: { car: 60, bus: 100 },
  },
  {
    id: "west",
    name: "서부",
    area: "한경·안덕",
    mountain: "산방산·형제섬·새별오름·금오름",
    sea: "수월봉·판포포구",
    activity: "오설록 녹차밭",
    minutes: { car: 60, bus: 90 },
  },
  {
    id: "south",
    name: "남부",
    area: "서귀포·중문",
    mountain: "천지연폭포",
    mountainKind: "waterfall",
    sea: "주상절리",
    activity: "새연교",
    minutes: { car: 60, bus: 70 },
  },
  {
    id: "north",
    name: "북부",
    area: "애월·조천·구좌",
    mountain: "산굼부리",
    sea: "함덕·이호테우",
    activity: "만장굴·동문시장",
    minutes: { car: 40, bus: 70 }, // 공항에서 함덕 약 25분, 산굼부리 약 35분, 만장굴 약 40분
  },
];

// 이웃한 권역끼리 옮겨 가는 대략적인 시간(분). 섬을 둘러 가며 이웃한 순서(동부 → 남부 → 서부 → 북부 → 동부)입니다.
// 공항에서 1시간이면 어디든 가고, 이웃 권역끼리는 그보다 가깝다는 것을 보여 주려고 둡니다.
export type NeighborHop = { from: string; to: string; minutes: Record<TravelMode, number> };

export const NEIGHBOR_HOPS: NeighborHop[] = [
  { from: "동부", to: "남부", minutes: { car: 50, bus: 80 } },
  { from: "남부", to: "서부", minutes: { car: 30, bus: 50 } },
  { from: "서부", to: "북부", minutes: { car: 40, bus: 60 } },
  { from: "북부", to: "동부", minutes: { car: 40, bus: 60 } },
];

export const TRAVEL_MODES: { id: TravelMode; label: string }[] = [
  { id: "car", label: "렌터카" },
  { id: "bus", label: "버스" },
];

// 서부 한 바퀴: 서쪽 여행을 시작하는 대표 장소 세 곳.
// 사진은 공개 라이선스 사진(위키미디어 공용 등)을 쓰고, 저작자·라이선스를 화면에 함께 보여 줍니다.
// 사진이 없으면 photo 를 비워 두고 대체 그림으로 보여 줍니다.
// sourceUrl 이 없으면 출처를 글자로만 보여 줍니다(직접 받은 사진 등).
// focus: 칸에 맞게 잘려 보일 때 어느 쪽을 보여 줄지(CSS object-position, 예: "80% 50%"). 비우면 가운데.
export type Photo = { src: string; alt: string; credit: string; sourceUrl?: string; focus?: string };

export type WestSpot = {
  id: string;
  title: string;
  place: string; // 주소 대략
  photo?: Photo;
  // 같은 칸을 반반으로 나눠 왼쪽에 붙일 사진. photo 는 오른쪽에 들어갑니다.
  sidePhoto?: Photo;
  scenery: string; // 경치
  story?: { title: string; text: string }; // 유래·전설
  extra?: { title: string; nameEn?: string; text: string }; // 곁들이는 것 (음식 등)
};

export const WEST_SPOTS: WestSpot[] = [
  {
    id: "suwolbong",
    title: "수월봉",
    place: "제주시 한경면 고산리",
    // 정상에서 차귀도 쪽 바다를 본 풍경(오른쪽, 직접 찍은 사진)과 바닷가 지층 절벽(왼쪽)을 같은 칸에 반반으로 붙입니다.
    photo: {
      src: "/photos/suwolbong-view-mine.jpg",
      alt: "수월봉 언덕에서 내려다본 차귀도와 푸른 바다, 오른쪽의 고산 해안",
      credit: "직접 촬영",
      focus: "20% 50%", // 반 칸에서도 왼쪽의 차귀도와 가운데 섬이 함께 보이도록
    },
    sidePhoto: {
      src: "/photos/S052.jpg",
      alt: "바다 쪽으로 드러난 수월봉의 화산재 지층 절벽",
      credit: "Sohyeon Bak · CC BY-SA 3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Suwol_Peak_Geo_Park_3.jpg",
    },
    scenery:
      "제주 서쪽 끝의 낮은 봉우리예요. 바닷가 절벽에 화산재가 켜켜이 쌓인 줄무늬 지층이 드러나 있고, 정상에서는 차귀도 너머로 지는 노을을 볼 수 있어요.",
  },
  {
    id: "sanbangsan",
    title: "산방산과 형제섬",
    place: "서귀포시 안덕면 사계리",
    // 왼쪽은 올레 10코스에서 본 사계 해안과 산방산, 오른쪽은 사계 바닷가에서 본 형제섬. 형제섬 사진은 한국관광공사 관광정보에 실린 제주관광공사 사진으로,
    // 사진에 찍힌 표시(© 제주관광공사 비짓제주)를 지우지 않고 원본 그대로 씁니다.
    photo: {
      src: "/photos/hyeongjeseom-kto.jpg",
      alt: "사계 바닷가 검은 바위 너머 바다에 나란히 떠 있는 형제섬",
      credit: "제주관광공사 비짓제주 (한국관광공사 관광정보)",
      sourceUrl: "https://www.wegive.co.kr/contents/wetownDetail/128793",
    },
    sidePhoto: {
      src: "/photos/sanbangsan-olle10.jpg",
      alt: "제주올레 10코스에서 본 사계 해안과 바다 너머의 산방산",
      credit: "Jeju Olle Foundation · CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Jejuolle_Route_10.jpg",
      focus: "82% 50%", // 산방산이 사진 오른쪽에 있어 반 칸에서도 보이도록
    },
    scenery:
      "종 모양으로 솟은 바위산이에요. 중턱의 산방굴사에 오르면 용머리해안과 바다가 보여요. 사계 앞바다에는 두 섬이 형제처럼 나란히 떠 있는 형제섬이 있어, 해돋이 사진 명소로 꼽혀요.",
    story: {
      title: "산방산의 유래",
      // 위 설문대할망 이야기와 이어지도록 설문대할망 쪽 전설을 씁니다. (옥황상제가 던졌다는 이야기 등 다른 전해 오는 이야기도 있어요)
      text: "한라산을 만든 설문대할망이 산꼭대기가 너무 뾰족해 불편하다며 봉우리를 꺾어 던졌는데, 그 봉우리가 날아가 떨어진 것이 산방산이고 꺾인 자리가 움푹 파여 백록담이 되었다고 전해져요. 그래서 산방산을 백록담 자리에 거꾸로 엎어 보면 꼭 맞는다는 이야기도 있어요. 형제섬은 두 섬이 형제처럼 마주 보고 있어 붙은 이름이에요.",
    },
  },
  {
    id: "osulloc",
    title: "오설록 녹차밭",
    place: "서귀포시 안덕면 서광리",
    // 티뮤지엄 전망대에서 내려다본 녹차밭. 제주데이터허브의 무장애여행정보(오설록) 사진을 자르거나 고치지 않고 원본 그대로 씁니다(크기만 줄임). 칸에서는 가운데가 보이고, 누르면 전체가 보입니다.
    photo: {
      src: "/photos/osulloc-field-original.jpg",
      alt: "티뮤지엄 전망대에서 내려다본 오설록 녹차밭과 잔디밭",
      credit: "제주특별자치도 · 제주데이터허브 무장애여행정보(오설록)",
      sourceUrl: "https://jejudatahub.net/data/view/data/TOURISM/635",
    },
    // 티뮤지엄 건물은 왼쪽 반 칸에 둡니다.
    sidePhoto: {
      src: "/photos/S009.jpg",
      alt: "넓은 녹차밭 옆에 있는 오설록 티뮤지엄",
      credit: "골뱅이 · CC BY-SA 3.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:O%27Sulloc_Tea_Museum,_Jeju_(%EC%98%A4%EC%84%A4%EB%A1%9D_%EB%85%B9%EC%B0%A8%EB%B0%95%EB%AC%BC%EA%B4%80,_%EC%A0%9C%EC%A3%BC)_-_panoramio.jpg",
    },
    scenery:
      "끝없이 펼쳐진 녹차밭 사이를 걸을 수 있어요. 옆의 티뮤지엄에서 차 문화 전시를 보고, 녹차 아이스크림·롤케이크 같은 녹차 디저트를 맛볼 수 있어요.",
  },
];

// 수월봉·대정·산방산 권역으로 한꺼번에 묶어 보여 줄 곳 (서로 차로 30분 안쪽)
export const WEST_BUNDLE_IDS = ["sanbangsan", "osulloc", "suwolbong"];

// 중문·서귀포 권역 [남부]: 서로 차로 30분 남짓이라 하루에 묶어 돌 수 있는 곳들.
// 사진은 공개 라이선스 사진(위키미디어 공용)만 쓰고 저작자·라이선스를 함께 보여 줍니다. (비짓제주 사진은 이용 허락이 없어 쓰지 않음)
export const SOUTH_SPOTS: WestSpot[] = [
  {
    id: "jungmun",
    title: "중문색달해수욕장과 주상절리대",
    place: "서귀포시 중문동·대포동",
    sidePhoto: {
      src: "/photos/saekdal-beach.jpg",
      alt: "중문색달해수욕장의 넓은 모래 해변과 파도",
      credit: "Jisoo-U · CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Jungmun_Beach_1.jpg",
    },
    photo: {
      src: "/photos/daepo-jusangjeolli.jpg",
      alt: "대포 해안을 따라 늘어선 육각형 돌기둥 절벽",
      credit: "Jocelyndurrey · CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%EB%8C%80%ED%8F%AC_%EC%A3%BC%EC%83%81%EC%A0%88%EB%A6%AC_(3).jpg",
    },
    scenery:
      "중문관광단지 앞 모래 해변은 파도가 좋아 서핑하는 사람이 많아요. 가까운 대포 해안에는 용암이 식으며 갈라진 육각형 돌기둥이 늘어선 주상절리대가 있어, 파도가 부딪칠 때 장관이에요.",
  },
  {
    id: "seogwipo-sea",
    title: "새연교와 쇠소깍",
    place: "서귀포시 서홍동·하효동",
    sidePhoto: {
      src: "/photos/saeyeongyo.jpg",
      alt: "서귀포항과 새섬을 잇는 새연교",
      credit: "Jocelyndurrey · CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%EC%83%88%EC%97%B0%EA%B5%90_(3).jpg",
      focus: "35% 50%", // 다리의 돛 모양 기둥이 반 칸에서도 보이도록
    },
    photo: {
      src: "/photos/soesokkak-5.jpg",
      alt: "숲과 바위 절벽 사이로 맑은 물이 고인 쇠소깍",
      credit: "Jocelyndurrey · CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%EC%87%A0%EC%86%8C%EA%B9%8D_(5).jpg",
    },
    // 서귀포라는 이름의 유래. 오래전부터 바다 건너 손님이 다녀간 섬이라는 결을 은근히 담아, 발표 주제(여러 나라 손님)와 잇습니다.
    story: {
      title: "서귀포라는 이름 이야기",
      text: "2천 년도 더 전, 진시황의 명으로 불로초를 찾아 바다를 건너온 서복이 정방폭포 절벽에 '서불과지(서복이 이곳을 지나가다)'라는 글을 새기고 서쪽으로 돌아갔다고 해요. 그래서 '서쪽으로 돌아간 포구', 서귀포라는 이름이 붙었다고 전해져요. 제주는 그때부터 바다 건너 먼 곳의 손님이 머물다 가는 섬이었어요.",
    },
    scenery:
      "새연교는 서귀포항과 새섬을 잇는 다리로, 제주 전통 배 '테우'를 본뜬 모양이고 밤에는 조명이 켜져요. 쇠소깍은 한라산에서 흘러온 물이 바다와 만나는 곳이라, 맑은 물 위에서 카약이나 테우를 탈 수 있어요.",
  },
  {
    id: "cheonjiyeon",
    title: "천지연폭포",
    place: "서귀포시 천지동",
    photo: {
      src: "/photos/S006.jpg",
      alt: "숲 사이로 떨어지는 천지연폭포",
      credit: "Martin Chen · CC BY 2.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Korea-Jeju-Cheonjiyeon_Waterfall-01.jpg",
    },
    scenery:
      "천지연폭포는 서귀포 시내 가까이에서 평탄한 숲길을 따라 들어가는 폭포로, 밤에도 조명을 켜고 문을 열어요.",
  },
];
export const SOUTH_BUNDLE_IDS = ["jungmun", "seogwipo-sea", "cheonjiyeon"];

// 성산·표선 권역 [동부]: 성산일출봉·우도·섭지코지·표선·비자림을 하루에 묶어 볼 수 있는 곳들. 사진은 사용자가 위키미디어 후보 중에서 골랐습니다.
export const EAST_SPOTS: WestSpot[] = [
  {
    id: "seongsan-udo",
    title: "성산일출봉과 우도",
    place: "서귀포시 성산읍·제주시 우도면",
    sidePhoto: {
      src: "/photos/seongsan-ilchulbong.jpg",
      alt: "바다 위로 솟은 성산일출봉 분화구",
      credit: "Justin De La Ornellas · CC BY 2.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Seongsan_Jeju_Island_%EC%A0%9C%EC%A3%BC%EB%8F%84.jpg",
    },
    photo: {
      src: "/photos/udo-sunrise-peak.jpg",
      alt: "우도 바닷가 검은 바위 너머로 보이는 성산일출봉",
      credit: "gary4now · CC BY 3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Sunrise_peak_from_Udo_island_-_panoramio.jpg",
      focus: "50% 30%", // 세로 사진이라 위쪽의 성산일출봉이 반 칸에서도 보이도록
    },
    // 이야기 두 가지: 성산일출봉은 앞의 설문대할망 이야기를 잇고, 우도는 결이 다른 이름 이야기로 다양하게.
    story: {
      title: "성산일출봉과 우도에 얽힌 이야기",
      text: "섬을 만든 설문대할망이 성산일출봉 바위에 등잔을 올려놓고 밤새 바느질을 했다고 전해져요. 그래서 그 바위를 '등경돌'이라고 불러요. 우도는 섬 모양이 소가 머리를 들고 누워 있는 것 같아 '소 우(牛)' 자를 써 우도라고 불러요.",
    },
    scenery:
      "성산일출봉은 바다에서 솟은 분화구로, 30분쯤 계단을 오르면 정상에서 해돋이를 볼 수 있는 유네스코 세계자연유산이에요. 성산항에서 배로 15분이면 닿는 우도에서는 바다 건너 성산일출봉이 한눈에 보여요.",
  },
  {
    id: "seopjikoji-pyoseon",
    title: "섭지코지와 표선해수욕장",
    place: "서귀포시 성산읍 고성리·표선면 표선리",
    sidePhoto: {
      src: "/photos/seopjikoji.jpg",
      alt: "섭지코지 언덕에서 내려다본 푸른 바다와 해안선",
      credit: "song songroov · CC BY 3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Seopjikoji-ro,_Seongsan-eup,_Seogwipo-si,_Jeju-do,_South_Korea_-_panoramio.jpg",
    },
    photo: {
      src: "/photos/pyoseon-beach.jpg",
      alt: "넓고 얕은 표선해수욕장의 백사장",
      credit: "Jocelyndurrey · CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%ED%91%9C%EC%84%A0%ED%95%B4%EB%B9%84%EC%B9%98%ED%95%B4%EB%B3%80_(1).jpg",
    },
    scenery:
      "섭지코지는 바다로 길게 뻗은 언덕길을 따라 걸으며 성산일출봉과 등대를 함께 볼 수 있는 곳이에요. 표선해수욕장은 썰물 때 넓은 백사장이 드러나는 얕은 해변이라 아이와 물놀이하기 좋아요.",
  },
  {
    id: "bijarim",
    title: "비자림",
    place: "제주시 구좌읍 평대리",
    photo: {
      src: "/photos/bijarim.jpg",
      alt: "초록 잎이 우거진 비자림 숲",
      credit: "ProjectManhattan · CC BY-SA 3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bijarim_forest,_Jeju.jpg",
    },
    scenery:
      "수백 년 된 비자나무 2,800여 그루가 모여 있는 숲이에요. 평탄한 숲길을 한 시간쯤 천천히 걸으며 맑은 공기를 마실 수 있어요.",
  },
];
export const EAST_BUNDLE_IDS = ["seongsan-udo", "seopjikoji-pyoseon", "bijarim"];

// 북부(제주시): 공항에서 가까워 첫날·마지막 날에 들르기 좋은 네 곳. 함덕·만장굴 사진은 api/static/photos 의 S021·S003 과 같습니다.
export const NORTH_SPOTS: WestSpot[] = [
  {
    id: "geum-oreum",
    title: "금오름",
    place: "제주시 한림읍 금악리",
    photo: {
      src: "/photos/geum-oreum-crater.jpg",
      alt: "초록 풀로 덮인 금오름 분화구",
      credit: "Yeon So Jeong · CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Geumoreum(%EA%B8%88%EC%98%A4%EB%A6%84).jpg",
    },
    scenery:
      "20분 남짓이면 정상에 올라 분화구 둘레를 한 바퀴 걸을 수 있어요. 서쪽 바다와 비양도, 둥근 오름들이 한눈에 보여요.",
  },
  {
    id: "hamdeok",
    title: "함덕해수욕장",
    place: "제주시 조천읍 함덕리",
    photo: {
      src: "/photos/hamdeok-beach.jpg",
      alt: "옥빛 바다와 흰 모래가 펼쳐진 함덕해수욕장",
      credit: "Hong Da Hyeon · CC0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg",
    },
    scenery:
      "공항에서 차로 30분 거리예요. 물이 얕고 옥빛이라 아이와 함께 놀기 좋고, 서우봉에 오르면 바다가 내려다보여요.",
  },
  {
    id: "manjanggul",
    title: "만장굴",
    place: "제주시 구좌읍 김녕리",
    photo: {
      src: "/photos/manjanggul.jpg",
      alt: "어두운 만장굴 용암동굴 안쪽",
      credit: "Gary Cycles · CC BY 2.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Manjanggul_Lava_tube.jpg",
    },
    scenery:
      "화산이 만든 7km가 넘는 용암동굴로, 유네스코 세계자연유산이에요. 1km쯤 걸어 들어가면 높이 7m가 넘는 용암 돌기둥이 나와요. 한여름에도 서늘해 겉옷을 챙기면 좋아요.",
  },
  {
    id: "dongmun",
    title: "동문시장",
    place: "제주시 이도1동",
    photo: {
      src: "/photos/dongmun-market-alley.jpg",
      alt: "가게가 늘어선 동문시장 골목",
      credit: "Grapesurgeon · CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Jeju_Dongmun_Traditional_Market_04.jpg",
    },
    // 권역 구역이 "이야기"로 이어지므로, 북부에도 이름 유래가 분명한 동문시장 하나만 이야기를 둡니다.
    story: {
      title: "동문시장 이름 이야기",
      text: "옛 제주성의 동쪽 문(동문) 밖에 생긴 시장이라 동문시장이에요. 광복 무렵부터 이어 온 제주에서 가장 오래된 상설시장이에요.",
    },
    scenery:
      "귤·옥돔·오메기떡 같은 제주 먹거리가 가득해요. 저녁에는 야시장이 열려 여행 마지막 날 들르기 좋아요.",
  },
];
export const NORTH_BUNDLE_IDS = ["geum-oreum", "hamdeok", "manjanggul", "dongmun"];
// 한라산 권역: 오르는 길마다 달라서 관음사·성판악 탐방로와 정상 백록담을 한 묶음으로 보여 줍니다.
export const HALLASAN_SPOTS: WestSpot[] = [
  {
    id: "halla-gwaneumsa",
    title: "관음사 탐방로",
    place: "제주시 아라동 (북쪽 코스)",
    photo: {
      src: "/photos/halla-gwaneumsa.jpg",
      alt: "눈 덮인 한라산 숲 속 탐방로",
      credit: "Emilynoh · CC BY-SA 3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Halla_mountain_winter_trail.jpg",
    },
    scenery:
      "북쪽 제주시에서 오르는 길로, 정상까지 가장 가파르고 경치가 변화무쌍해요. 계절마다 숲 색이 달라지고 겨울에는 눈꽃이 펴요. 백록담까지 8.7km, 오르는 데 5시간쯤 걸려요.",
  },
  {
    id: "halla-seongpanak",
    title: "성판악 탐방로",
    place: "1131번 도로변 (동쪽 코스)",
    photo: {
      src: "/photos/halla-seongpanak-stairs.jpg",
      alt: "한라산 국립공원의 산봉우리를 배경으로 숲 사이로 이어진 나무 계단 탐방로",
      credit: "Basile Morin · CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Wooden_staircase_along_Yeongsil_Trail_with_the_mountains_of_Hallasan_Park_Jeju_Island_South_Korea.jpg",
    },
    scenery:
      "백록담까지 9.6km로 가장 긴 대신 경사가 완만해 가장 많이들 오르는 길이에요. 숲길을 지나 정상 가까이에서야 탁 트인 풍경이 열려요. 정상은 사전 예약이 필요해요.",
  },
  {
    id: "halla-baengnokdam",
    title: "백록담",
    place: "서귀포시·제주시 경계, 한라산 정상 (1,947m)",
    photo: {
      src: "/photos/halla-baengnokdam.jpg",
      alt: "한라산 정상의 분화구 호수 백록담",
      credit: "Sadopaul · CC BY 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Baengnokdam_(2025-01)_3.jpg",
    },
    scenery:
      "한라산 꼭대기의 화산 분화구예요. 비가 오면 물이 고여 호수가 되고, 맑은 날엔 제주 바다까지 내려다보여요. 한국(남한)에서 가장 높은 곳이에요.",
  },
];
export const HALLASAN_BUNDLE_IDS = ["halla-gwaneumsa", "halla-seongpanak", "halla-baengnokdam"];
// 제주월드컵경기장·군산오름은 뒤에 테마파크 등 다른 묶음으로 옮길 예정이라 지금은 뺐습니다.

// 제주 내국인·외국인 관광객 (단위: 만 명, 제주도관광협회 집계).
// 외국인 2022(8.6만)·2023(70.7만)·2024·2025년은 보도로 확인한 값, 2021년 이전 외국인은 협회 연도별 집계를 옮긴 값입니다.
// 내국인 2023년 이전은 연도별 전체 관광객에서 외국인을 뺀 값입니다.
export const VISITOR_TREND: { year: number; domestic: number; foreign: number }[] = [
  { year: 2011, domestic: 769, foreign: 105 },
  { year: 2012, domestic: 801, foreign: 168 },
  { year: 2013, domestic: 852, foreign: 233 },
  { year: 2014, domestic: 896, foreign: 333 },
  { year: 2015, domestic: 1104, foreign: 262 },
  { year: 2016, domestic: 1225, foreign: 360 },
  { year: 2017, domestic: 1352, foreign: 123 },
  { year: 2018, domestic: 1309, foreign: 122 },
  { year: 2019, domestic: 1356, foreign: 173 },
  { year: 2020, domestic: 1002, foreign: 21 },
  { year: 2021, domestic: 1191, foreign: 5 },
  { year: 2022, domestic: 1380, foreign: 9 },
  { year: 2023, domestic: 1264, foreign: 71 },
  { year: 2024, domestic: 1186, foreign: 191 },
  { year: 2025, domestic: 1162, foreign: 224 },
];

// 흐름을 네 구간으로 나눠 막대 색을 다르게 칠합니다. (from~to 년도 포함)
// 같은 칸에서 내국인은 이 색 그대로, 외국인은 같은 색을 옅게 해서 위에 얹습니다.
export type TrendPhase = { label: string; from: number; to: number; color: string };
export const TREND_PHASES: TrendPhase[] = [
  { label: "꾸준한 성장", from: 2011, to: 2019, color: "var(--color-secondary)" },
  { label: "코로나로 감소", from: 2020, to: 2021, color: "var(--color-muted)" },
  { label: "해외여행이 막혀 반짝 증가", from: 2022, to: 2022, color: "var(--chart-domestic)" },
  { label: "내국인 감소 · 외국인 회복", from: 2023, to: 2025, color: "var(--color-primary)" },
];

// 제주 방문객 구성 (2025년, 제주도관광협회 집계, 단위: 만 명)
export const VISITORS_2025 = { domestic: 1162, foreign: 224 };

// 외국인 관광객의 국적 비율 (2025년, %). group 으로 중국어권·서구권·그 밖을 나눠 색을 다르게 칠합니다.
// 사드처럼 외교 문제로 흔들리는 위험은 중국 한 나라(70.2%)에 해당하고, 대만·홍콩은 언어권만 같습니다.
export type CountryGroup = "chinese" | "western" | "other";
export const FOREIGN_SHARE_2025: { label: string; percent: number; group: CountryGroup }[] = [
  { label: "중국", percent: 70.2, group: "chinese" },
  { label: "대만", percent: 10.4, group: "chinese" },
  { label: "홍콩", percent: 2.2, group: "chinese" },
  { label: "일본", percent: 3.7, group: "other" },
  { label: "미국", percent: 2.5, group: "western" },
  { label: "싱가포르", percent: 2.1, group: "other" },
  { label: "기타", percent: 8.9, group: "other" },
];

// 위 통계를 대조한 자료. 발표 중 질문이 나오면 바로 열어 볼 수 있게 출처 아래에 작은 링크로 남깁니다.
export const WHY_SOURCE_LINKS: { label: string; href: string }[] = [
  { label: "서울신문 2026.1.31 (2025년 방문객·국적별)", href: "https://m.seoul.co.kr/news/newsView.php?id=20260131500004" },
  { label: "헤럴드경제 (외국인 10명 중 7명 중국인)", href: "https://www.heraldk.com/article/2026020117423014177" },
  { label: "공공데이터포털 제주 관광객 통계", href: "https://www.data.go.kr/data/15007317/fileData.do" },
];

// 한국에 온 외국인 중 제주까지 온 비율의 재료 (2025년, 단위: 만 명).
// 한국 방문: 한국관광공사 2025년 연간 방한객(1,894만) 국적별 / 제주 방문: 제주도관광협회 2025년 국적별 집계.
// 제주 직항으로 바로 들어온 손님도 두 숫자에 함께 들어가므로 대략의 비교값입니다.
// direct: 2025년 대부분 기간 제주 직항이 있었는지 (일본은 2025년 12월에 6년 만에 다시 열림)
export const JEJU_REACH_2025: { label: string; korea: number; jeju: number; direct: boolean }[] = [
  { label: "중국", korea: 548, jeju: 158.8, direct: true },
  { label: "대만", korea: 189, jeju: 23.4, direct: true },
  { label: "홍콩", korea: 62, jeju: 5.0, direct: true },
  { label: "미국", korea: 148, jeju: 5.5, direct: false },
  { label: "일본", korea: 365, jeju: 8.2, direct: false },
];

// 사드 갈등 전후 제주 외국인 관광객 (단위: 만 명)
export const THAAD_DROP = { beforeYear: 2016, before: 360, afterYear: 2017, after: 123 };

// 제주 신화: 설문대할망. 산방산 이야기로 들어가기 전에 보여 줍니다.
export const SEOLMUNDAE_STORY = {
  title: "설문대할망 이야기",
  // 발표에서 10~15초 안에 말할 수 있게 짧게 두고, 마지막 줄로 "왜 이 이야기를 하는지"(제주만의 매력)를 잇습니다.
  paragraphs: [
    "아주 먼 옛날, 몸집이 어마어마하게 큰 설문대할망이 치마폭에 흙을 날라 제주섬과 한라산을 만들었고, 치마 구멍으로 흘러내린 흙덩이들이 오름이 되었대요.",
    "이렇게 산과 오름마다 이야기가 있다는 것, 다른 여행지에는 없는 제주만의 매력이에요.",
  ],
};

// 육해공 먹거리: 취향에 맞게 땅·바다·하늘(날개 달린 것)의 음식을 다 맛볼 수 있다는 점을 보여 줍니다.
export type FoodGroup = {
  id: "land" | "sea" | "air";
  title: string;
  subtitle: string;
  // 부제 오른쪽에 붙이는 작은 귀여운 그림(이모지)과, 화면 읽기 프로그램이 읽을 이름
  emoji: { char: string; label: string };
  items: string[];
  note: string;
};

export const FOOD_GROUPS: FoodGroup[] = [
  {
    id: "land",
    title: "육",
    subtitle: "땅에서",
    emoji: { char: "🐮🐷", label: "소와 흑돼지" },
    items: ["흑돼지", "소고기", "양고기", "말고기"],
    note: "흑돼지와 소고기가 무척 맛있고, 기호에 따라 양고기와 말고기도 맛볼 수 있어요.",
  },
  {
    id: "sea",
    title: "해",
    subtitle: "바다에서",
    emoji: { char: "🐙🦐", label: "문어와 새우" },
    items: ["옥돔", "갈치", "방어", "문어", "해물라면", "전복", "딱새우", "한치"],
    note: "사면이 바다인 섬이라 철마다 다른 해산물을 다양하게 즐길 수 있어요.",
  },
  {
    id: "air",
    title: "공",
    subtitle: "날개 달린 것",
    emoji: { char: "🐥🦆", label: "병아리와 오리" },
    items: ["치킨", "삼계탕"],
    note: "익숙한 치킨 프랜차이즈(bhc, 교촌 등)와 배달 서비스가 잘 갖춰져 있어, 낯선 음식이 부담스러운 날에도 걱정 없어요.",
  },
];

// 먹거리 구역 맨 아래의 실제 음식 사진 8장. 사용자가 위키미디어 후보 중에서 골랐습니다.
// 특정 가게 사진이 아니라 같은 음식의 공개 라이선스 사진이라, 이름도 음식 이름으로만 적습니다.
export const FOOD_PHOTOS: { name: string; photo: Photo }[] = [
  {
    name: "갈치조림",
    photo: { src: "/photos/food-galchi-jorim.jpg", alt: "애호박과 함께 매콤하게 졸인 갈치조림", credit: "Dr 방원장 · CC BY 4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Galchi-aehobak-jorim.jpg" },
  },
  {
    name: "고기국수",
    photo: { src: "/photos/food-gogi-guksu.jpg", alt: "돼지고기 수육을 올린 고기국수", credit: "신동혁 · CC0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Gogi-guksu.jpg" },
  },
  {
    name: "돼지고기 쌈",
    photo: { src: "/photos/food-pork-ssam.jpg", alt: "깻잎에 구운 돼지고기를 싼 쌈", credit: "대경라이프 · CC BY-SA 4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Samgyeopsal-gui-ssam.jpg" },
  },
  {
    name: "해산물 모둠",
    photo: { src: "/photos/food-seafood.jpg", alt: "굴·멍게 등 여러 가지 날해산물을 담은 모둠 접시", credit: "LWY · CC BY 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Korean.cuisine-Hoe-01.jpg" },
  },
  {
    name: "해물라면",
    photo: { src: "/photos/food-haemul-ramyeon.jpg", alt: "조개와 새우가 들어간 해물라면", credit: "lazy fri13th · CC BY 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Haemul-ramyeon.jpg" },
  },
  {
    name: "해장국",
    photo: { src: "/photos/food-haejangguk.jpg", alt: "뚝배기에 담긴 해장국", credit: "lazy fri13th · CC BY 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Haejang-guk_3.jpg" },
  },
  {
    name: "삼계탕",
    photo: { src: "/photos/food-samgyetang.jpg", alt: "뚝배기에 담긴 삼계탕", credit: "ayustety · CC BY-SA 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Korean.food-Samgyetang-01.jpg" },
  },
  {
    name: "치킨",
    photo: { src: "/photos/food-chicken.jpg", alt: "양념치킨과 후라이드치킨 반반", credit: "ewhity · CC0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Korean_fried_chicken_(banban).jpg" },
  },
];

// 언어 도움 "직접 겪어 보니" 카드의 사진: 발표자가 홍콩에서 받은 영수증을 번역기로 비춘 화면.
// 품목 줄만 남기고 가게 번호·전화·결제 번호·날짜·바코드는 잘라 냈습니다.
// 맵기 오해 경험담의 사진: 컵라면 뚜껑의 1~8 눈금(나트륨 함량 비교 표시)을 외국인이 맵기 단계로 읽습니다.
export const SPICE_STORY_PHOTO: Photo = {
  src: "/photos/cupramen-sodium.webp",
  alt: "컵라면 뚜껑. 위쪽의 1부터 8까지 반원 눈금은 맵기가 아니라 나트륨 함량 비교 표시",
  credit: "직접 촬영",
};

export const LANGUAGE_STORY_PHOTO: Photo = {
  src: "/photos/hongkong-receipt-items.jpg",
  alt: "번역기로 비춘 홍콩 편의점 영수증. 품목이 \"가쿠 카사 다우사 다우사 탕수수\"처럼 알아볼 수 없게 번역됨",
  credit: "직접 촬영",
};

// 취향 따라 고르는 여행: 권역 말고도 "평소 좋아하던 것" 을 찾아가는 방법을 네 묶음으로 짧게 보여 줍니다.
// 하나하나 설명하면 너무 많아 보여, 묶음 이름 + 이름표(칩)로만 적습니다. note 는 꼭 알아야 할 한 줄.
export const TRIP_GROUPS: { emoji: string; title: string; items: { name: string; badge?: string }[]; note?: string }[] = [
  {
    emoji: "🥾",
    title: "걷기·하이킹·자전거",
    items: [{ name: "한라산 등반", badge: "예약" }, { name: "올레길" }, { name: "자전거 섬 일주" }],
    note: "한라산 정상(백록담) 코스인 성판악·관음사는 미리 탐방 예약을 해야 해요.",
  },
  {
    emoji: "🌊",
    title: "액티비티·관람",
    items: [{ name: "스쿠버다이빙" }, { name: "승마" }, { name: "카트·ATV" }, { name: "실탄 사격" }, { name: "마라톤", badge: "매년" }, { name: "축구 관람" }],
    note: "바다를 따라 달리는 마라톤 대회는 해마다 열려요.",
  },
  {
    emoji: "🏛️",
    title: "전시·테마파크",
    items: [{ name: "민속촌" }, { name: "미술관" }, { name: "박물관" }, { name: "헬로키티 아일랜드·스누피가든" }],
  },
  { emoji: "🌸", title: "계절별 즐길 거리", items: [{ name: "꽃 축제 (봄·가을)" }, { name: "감귤 따기 (겨울)" }] },
];

// ───────── 제주의 네 가지 매력 + 알뜰 여행 ─────────
// 발표 취지 "잘 알리자": 매력을 몰라서 못 오는 손님에게 한눈에 보여 줍니다.
// 정확히 확인하기 어려운 값(요금 등)은 숫자 대신 "무료/저렴"처럼 바뀌지 않는 사실만 적습니다.
export type Charm = { id: "seasons" | "volcano" | "ocean" | "culture"; title: string; body: string; examples: string[] };
export const JEJU_CHARMS: Charm[] = [
  {
    id: "seasons",
    title: "사계절 자연 관광",
    body: "철마다 섬의 색이 바뀌어요. 언제 와도 그 계절만의 풍경이 있어요.",
    examples: ["봄 유채꽃·벚꽃", "여름 에메랄드빛 바다", "가을 억새 오름", "겨울 한라산 눈꽃"],
  },
  {
    id: "volcano",
    title: "화산섬 지질 관광",
    body: "섬 전체가 화산이 만든 박물관이에요. 유네스코 세계자연유산(2007)과 세계지질공원(2010)으로 인정받았어요.",
    examples: ["성산일출봉", "만장굴 용암동굴", "주상절리", "360여 개 오름"],
  },
  {
    id: "ocean",
    title: "해양 레저",
    body: "섬을 둘러싼 맑은 바다에서 물놀이부터 짜릿한 체험까지 즐겨요.",
    examples: ["스노클링·다이빙", "서핑·카약", "요트·잠수함", "해변 물놀이"],
  },
  {
    id: "culture",
    title: "한국 문화 체험",
    body: "한국의 생활과 제주만의 전통을 함께 만나요. 해녀 문화는 유네스코 인류무형문화유산(2016)이에요.",
    examples: ["해녀 문화", "오일장·동문시장", "돌하르방·돌담길", "제주 음식"],
  },
];

// 알뜰 여행: 항공·배처럼 어쩔 수 없는 비용을 빼면 싸게 즐길 거리가 많다는 것을 알립니다.
export const BUDGET_TIPS: string[] = [
  "공항에서 버스로 섬 곳곳까지 갈 수 있어요. 렌터카 없이도 다닐 수 있어요.",
  "올레길·해변·대부분의 오름은 입장료가 없어요.",
  "한라산 국립공원은 입장료가 없어요(성판악·관음사 코스는 미리 탐방 예약).",
  "전통시장에서 제주 먹거리를 부담 없이 맛볼 수 있어요.",
  "우도는 렌터카 대신 배를 타고 들어가 버스·전기자전거로 둘러봐요.",
];

// QR 인쇄 모음의 길 안내 카드 사진. 한라산·올레는 사진 한 장, 자전거 섬 일주는 달리는 길(왼쪽)과 바다 풍경(오른쪽) 반반.
export const TRAIL_PHOTOS: Record<"hallasan" | "olle" | "bike", { photo: Photo; sidePhoto?: Photo }> = {
  hallasan: {
    photo: { src: "/photos/hallasan-eorimok.jpg", alt: "한라산 어리목 탐방로의 숲속 나무 계단", credit: "Basile Morin · CC BY-SA 4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Wooden_staircase_steps_in_the_forest_of_Hallasan_Park_Eorimok_Trail_at_autumn.jpg" },
  },
  olle: {
    photo: { src: "/photos/sanbangsan-olle10.jpg", alt: "올레 10코스 길의 산방산", credit: "docs/photo-credits.md 참고" },
  },
  bike: {
    photo: { src: "/photos/jeju-path-riders.jpg", alt: "돌담 옆 길을 걷고 자전거 타는 사람들", credit: "Korea.net / KOCIS · CC BY-SA 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:KOCIS_Trip_to_Jeju_Island_and_Seoul_(6278677939).jpg" },
    sidePhoto: { src: "/photos/jeju-coast-kocis.jpg", alt: "제주 바닷가 검은 바위와 바다", credit: "Korea.net / KOCIS · CC BY-SA 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:KOCIS_Trip_to_Jeju_Island_and_Seoul_(6278636399).jpg" },
  },
};

// 첫 화면에 보여 줄 임시 데이터입니다.
// 지금 단계(1일차)에는 서버(api)가 없어서 여기에 적어 둡니다.
// 서버를 만든 뒤에는 이 값들을 api 에서 받아 오도록 옮겨야 합니다. (AGENTS.md: 데이터는 api 에서)

export type TravelMode = "car" | "bus";

export type Region = {
  id: string;
  name: string; // 권역 이름
  area: string; // 대표 지역
  mountain: string; // 산·오름
  sea: string; // 바다
  activity: string; // 체험·문화
  // 공항에서 대표 관광지까지 걸리는 대략적인 시간(분). 길 상황에 따라 달라집니다.
  minutes: Record<TravelMode, number>;
};

export const REGIONS: Region[] = [
  {
    id: "east",
    name: "동부",
    area: "성산·구좌",
    mountain: "성산일출봉",
    sea: "함덕·우도",
    activity: "해녀 공연",
    minutes: { car: 60, bus: 100 },
  },
  {
    id: "west",
    name: "서부",
    area: "한경·안덕",
    mountain: "산방산",
    sea: "수월봉·형제섬",
    activity: "오설록 녹차밭",
    minutes: { car: 60, bus: 90 },
  },
  {
    id: "south",
    name: "남부",
    area: "서귀포·중문",
    mountain: "한라산 영실",
    sea: "주상절리",
    activity: "정방폭포",
    minutes: { car: 60, bus: 70 },
  },
  {
    id: "north",
    name: "제주시",
    area: "공항 주변",
    mountain: "한라산 성판악",
    sea: "이호테우",
    activity: "동문시장",
    minutes: { car: 20, bus: 30 },
  },
];

export const TRAVEL_MODES: { id: TravelMode; label: string }[] = [
  { id: "car", label: "렌터카" },
  { id: "bus", label: "버스" },
];

// 서부 한 바퀴: 서쪽 여행을 시작하는 대표 장소 세 곳.
// 사진은 main 브랜치의 공개 라이선스 사진(위키미디어 공용)을 그대로 쓰고, 저작자·라이선스를 화면에 함께 보여 줍니다.
// 사진이 없는 것(갈치조림, 형제섬)은 photo 를 비워 두고 대체 그림으로 보여 줍니다.
export type Photo = { src: string; alt: string; credit: string; sourceUrl: string };

export type WestSpot = {
  id: string;
  title: string;
  place: string; // 주소 대략
  photo?: Photo;
  scenery: string; // 경치
  story?: { title: string; text: string }; // 유래·전설
  extra?: { title: string; nameEn?: string; text: string }; // 곁들이는 것 (음식 등)
};

export const WEST_SPOTS: WestSpot[] = [
  {
    id: "suwolbong",
    title: "수월봉",
    place: "제주시 한경면 고산리",
    photo: {
      src: "/photos/S052.jpg",
      alt: "바다 쪽으로 드러난 수월봉의 화산재 지층 절벽",
      credit: "Sohyeon Bak · CC BY-SA 3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Suwol_Peak_Geo_Park_3.jpg",
    },
    scenery:
      "제주 서쪽 끝의 낮은 봉우리예요. 바닷가 절벽에 화산재가 켜켜이 쌓인 줄무늬 지층이 드러나 있고, 정상에서는 차귀도 너머로 지는 노을을 볼 수 있어요.",
    story: {
      title: "수월이와 녹고 이야기",
      text: "아픈 어머니의 약초를 캐러 온 남매 중 누이 수월이가 절벽에서 떨어지자, 동생 녹고가 슬피 울었고 그 눈물이 절벽의 샘물이 되었다는 전설이 내려와요.",
    },
    extra: {
      title: "갈치조림",
      nameEn: "Galchi-jorim (Braised hairtail with radish)",
      text: "제주 은갈치를 무와 함께 매콤하게 졸인 요리예요. 서쪽 바닷가를 돈 뒤 저녁으로 많이 먹어요.",
    },
  },
  {
    id: "sanbangsan",
    title: "산방산과 형제섬",
    place: "서귀포시 안덕면 사계리",
    photo: {
      src: "/photos/S024.jpg",
      alt: "들판 너머로 우뚝 솟은 종 모양의 산방산",
      credit: "Korea.net / Korean Culture and Information Service · CC BY-SA 2.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Sanbangsan_(5983281424).jpg",
    },
    scenery:
      "종 모양으로 솟은 바위산이에요. 중턱의 산방굴사에 오르면 용머리해안과 바다가 보여요. 사계 앞바다에는 두 섬이 형제처럼 나란히 떠 있는 형제섬이 있어, 해돋이 사진 명소로 꼽혀요.",
    story: {
      title: "산방산의 유래",
      text: "사냥꾼이 쏜 화살이 하늘의 옥황상제를 맞히자, 화가 난 옥황상제가 한라산 봉우리를 뽑아 던졌는데 그것이 산방산이 되고 뽑힌 자리가 백록담이 되었다는 전설이 있어요. 형제섬은 두 섬이 형제처럼 마주 보고 있어 붙은 이름이에요.",
    },
  },
  {
    id: "osulloc",
    title: "오설록 녹차밭",
    place: "서귀포시 안덕면 서광리",
    photo: {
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

// 제주의 오름(작은 화산) 수. 제주도가 흔히 밝히는 숫자입니다. 조사 기준에 따라 조금씩 다릅니다.
export const OREUM_COUNT = 368;

export type Oreum = {
  name: string;
  region: string; // 권역 (위 REGIONS 의 이름과 맞춤)
  highlight: string; // 볼거리
  climb: string; // 오르는 데 걸리는 대략적인 시간
  note?: string; // 미리 알아 둘 점
};

// 권역마다 한두 개씩 골랐습니다. 오르는 시간은 보통 걸음 기준의 대략적인 값입니다.
export const OREUMS: Oreum[] = [
  {
    name: "성산일출봉",
    region: "동부",
    highlight: "바다에서 솟은 분화구와 해돋이. 유네스코 세계자연유산",
    climb: "약 30분",
    note: "입장료가 있어요",
  },
  {
    name: "다랑쉬오름",
    region: "동부",
    highlight: "'오름의 여왕'이라 불리는 깊은 분화구, 정상에서 보는 동쪽 오름 풍경",
    climb: "약 30분",
  },
  {
    name: "거문오름",
    region: "제주시",
    highlight: "만장굴 등 용암동굴을 만든 화산. 숲길과 분화구 탐방",
    climb: "약 2시간 30분 (탐방 코스)",
    note: "미리 예약해야 들어갈 수 있어요",
  },
  {
    name: "새별오름",
    region: "서부",
    highlight: "가을 억새가 언덕 전체를 덮는 풍경, 해 질 녘 노을",
    climb: "약 30분",
  },
  {
    name: "금오름",
    region: "서부",
    highlight: "분화구 안의 작은 못, 서쪽 바다와 비양도가 보이는 정상",
    climb: "약 20분",
  },
  {
    name: "군산오름",
    region: "남부",
    highlight: "산방산과 남쪽 바다, 한라산이 한눈에 보이는 전망",
    climb: "약 10분 (정상 가까이까지 차로)",
  },
  {
    name: "사라봉",
    region: "제주시",
    highlight: "공항·시내와 가까운 바닷가 오름. 노을과 제주항 전망",
    climb: "약 15분",
  },
];

// "왜 제주인가요?" 숫자. 출처를 함께 적어 두어 나중에 고칠 때 찾기 쉽게 합니다.
export const WHY_STATS = [
  {
    label: "제주까지 가는 서양 방한객",
    value: "3~5%",
    note: "추정 — 미국인 방한객 대비 제주 방문 미국인으로 어림",
  },
  {
    label: "제주 외국인 관광객 중 중국인",
    value: "70.2%",
    note: "2025년 제주도관광협회 집계",
  },
  {
    label: "공항에서 주요 관광지까지",
    value: "약 1시간",
    note: "렌터카 기준",
  },
];

// 기계 번역이 틀리기 쉬운 제주 음식. 이름은 소리 나는 대로, 뜻은 짧은 설명으로 적습니다.
export const MENU_CARDS = [
  { ko: "몸국", romanized: "Momguk", en: "Pork broth soup with gulfweed" },
  { ko: "고기국수", romanized: "Gogi-guksu", en: "Noodles in pork bone broth" },
];

// 식당에서 화면을 보여 주며 쓰는 문장.
export const PHRASES = [
  { ko: "견과류 알레르기가 있어요", en: "I'm allergic to nuts" },
  { ko: "고기는 빼 주세요", en: "No meat, please" },
];

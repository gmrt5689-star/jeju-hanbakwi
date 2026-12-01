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
  {
    id: "carbonated-spring",
    title: "산방산 탄산온천",
    place: "서귀포시 안덕면 사계리",
    // 공개 라이선스 사진을 아직 구하지 못해 대체 그림으로 보여 줍니다.
    scenery:
      "국내에서 보기 드문 탄산 온천이에요. 물속에서 작은 기포가 몸에 붙는 느낌이 특징이라, 녹차밭과 바닷가를 걸은 뒤 하루를 마무리하기 좋아요.",
  },
];

// 수월봉·대정·산방산 권역으로 한꺼번에 묶어 보여 줄 곳 (서로 차로 30분 안쪽)
export const WEST_BUNDLE_IDS = ["suwolbong", "sanbangsan", "osulloc", "carbonated-spring"];

// 제주 내국인 관광객 (단위: 만 명). 2024·2025년은 기사로 확인한 값,
// 그 이전은 연도별 전체 관광객에서 외국인을 뺀 대략값입니다.
export const DOMESTIC_TREND: { year: number; value: number }[] = [
  { year: 2011, value: 769 },
  { year: 2012, value: 801 },
  { year: 2013, value: 852 },
  { year: 2014, value: 896 },
  { year: 2015, value: 1104 },
  { year: 2016, value: 1225 },
  { year: 2017, value: 1352 },
  { year: 2018, value: 1309 },
  { year: 2019, value: 1356 },
  { year: 2020, value: 1002 },
  { year: 2021, value: 1191 },
  { year: 2022, value: 1380 },
  { year: 2023, value: 1264 },
  { year: 2024, value: 1186 },
  { year: 2025, value: 1162 },
];

// 흐름을 네 구간으로 나눠 색을 다르게 칠합니다. (from~to 년도 포함)
export type TrendPhase = { label: string; from: number; to: number; color: string };
export const DOMESTIC_PHASES: TrendPhase[] = [
  { label: "꾸준한 성장", from: 2011, to: 2019, color: "var(--color-secondary)" },
  { label: "코로나로 감소", from: 2020, to: 2021, color: "var(--color-muted)" },
  { label: "해외여행이 막혀 반짝 증가", from: 2022, to: 2022, color: "var(--chart-domestic)" },
  { label: "점점 감소", from: 2023, to: 2025, color: "var(--color-primary)" },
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

// 사드 갈등 전후 제주 외국인 관광객 (단위: 만 명)
export const THAAD_DROP = { beforeYear: 2016, before: 360, afterYear: 2017, after: 123 };

// 제주 신화: 설문대할망. 산방산 이야기로 들어가기 전에 보여 줍니다.
export const SEOLMUNDAE_STORY = {
  title: "설문대할망 이야기",
  paragraphs: [
    "아주 먼 옛날, 몸집이 어마어마하게 큰 설문대할망이 치마폭에 흙을 담아 날라 바다 한가운데에 제주섬을 만들고, 가운데에 흙을 높이 쌓아 한라산을 만들었다고 해요.",
    "치마의 터진 구멍으로 흙이 조금씩 흘러내렸는데, 그 흙덩이들이 섬 곳곳의 오름이 되었대요. 그래서 제주의 산과 오름에는 저마다 이야기가 깃들어 있어요.",
  ],
};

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

// 육해공 먹거리: 취향에 맞게 땅·바다·하늘(날개 달린 것)의 음식을 다 맛볼 수 있다는 점을 보여 줍니다.
export type FoodGroup = {
  id: "land" | "sea" | "air";
  title: string;
  subtitle: string;
  items: string[];
  note: string;
};

export const FOOD_GROUPS: FoodGroup[] = [
  {
    id: "land",
    title: "육",
    subtitle: "땅에서",
    items: ["흑돼지", "소고기", "양고기", "말고기"],
    note: "흑돼지와 소고기가 무척 맛있고, 기호에 따라 양고기와 말고기도 맛볼 수 있어요.",
  },
  {
    id: "sea",
    title: "해",
    subtitle: "바다에서",
    items: ["옥돔", "갈치", "방어", "문어", "해물라면", "전복", "딱새우", "한치"],
    note: "사면이 바다인 섬이라 철마다 다른 해산물을 다양하게 즐길 수 있어요.",
  },
  {
    id: "air",
    title: "공",
    subtitle: "날개 달린 것",
    items: ["치킨", "삼계탕"],
    note: "익숙한 치킨 프랜차이즈(bhc, 교촌 등)와 배달 서비스가 잘 갖춰져 있어, 낯선 음식이 부담스러운 날에도 걱정 없어요.",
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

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
    area: "한림·대정",
    mountain: "송악산",
    sea: "협재",
    activity: "녹차밭",
    minutes: { car: 50, bus: 70 },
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

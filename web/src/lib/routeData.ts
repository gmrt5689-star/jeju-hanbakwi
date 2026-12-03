// 동선 짜기 지도 데이터: 간단히 줄인 제주 해안선, 권역(동부·서부·남부·제주시) 경계, 고를 수 있는 명소.
// 지도 라이브러리 없이 SVG 로 그리기 위해 해안선을 점 40여 개로 줄였습니다(실제 지도보다 단순).
import { crowdShape, type Schedule } from "./openStatus";
import type { LatLng } from "./route";

export const MAP_BOUNDS = { minLat: 33.18, maxLat: 33.58, minLng: 126.13, maxLng: 126.98 };
// 위도 33.4도에서 경도 1도는 위도 1도의 약 0.83배 길이라, 가로:세로를 1000:560 으로 맞춥니다.
export const MAP_W = 1000;
export const MAP_H = 560;

// 해안선(서쪽 수월봉에서 시작해 북쪽 → 동쪽 → 남쪽으로 한 바퀴)
export const COASTLINE: LatLng[] = [
  [33.295, 126.163], [33.31, 126.16], [33.34, 126.17], [33.37, 126.21], [33.395, 126.24], [33.415, 126.27],
  [33.44, 126.29], [33.46, 126.31], [33.47, 126.36], [33.48, 126.4], [33.5, 126.45], [33.515, 126.49],
  [33.52, 126.53], [33.525, 126.59], [33.54, 126.64], [33.545, 126.67], [33.56, 126.75], [33.56, 126.79],
  [33.53, 126.86], [33.5, 126.9], [33.47, 126.93], [33.458, 126.945], [33.43, 126.93], [33.38, 126.89],
  [33.33, 126.84], [33.29, 126.76], [33.27, 126.71], [33.265, 126.66], [33.25, 126.62], [33.24, 126.56],
  [33.225, 126.48], [33.235, 126.41], [33.23, 126.36], [33.215, 126.31], [33.2, 126.29], [33.215, 126.25],
  [33.24, 126.21], [33.27, 126.18],
].map(([lat, lng]) => ({ lat, lng }));

export const HALLASAN: LatLng = { lat: 33.3617, lng: 126.5292 };

export type RegionId = "east" | "west" | "south" | "city";

// 권역 경계: 1시간 섬 구역과 같은 네 권역을 경도·위도 선으로 단순하게 나눕니다.
export const ROUTE_REGIONS: { id: RegionId; name: string; color: string; box: { minLat: number; maxLat: number; minLng: number; maxLng: number } }[] = [
  { id: "west", name: "서부", color: "color-mix(in srgb, var(--color-primary) 30%, white)", box: { minLat: 33.18, maxLat: 33.58, minLng: 126.13, maxLng: 126.38 } },
  { id: "city", name: "제주시", color: "color-mix(in srgb, var(--chart-western) 22%, white)", box: { minLat: 33.36, maxLat: 33.58, minLng: 126.38, maxLng: 126.79 } },
  { id: "south", name: "남부", color: "color-mix(in srgb, var(--chart-domestic) 25%, white)", box: { minLat: 33.18, maxLat: 33.36, minLng: 126.38, maxLng: 126.79 } },
  { id: "east", name: "동부", color: "color-mix(in srgb, var(--color-secondary) 28%, white)", box: { minLat: 33.18, maxLat: 33.58, minLng: 126.79, maxLng: 126.98 } },
];

// 권역 색을 칠할 중심(말한 권역의 대표 명소 쪽)과 퍼지는 크기(지도 픽셀). 중심에서 둥글게 옅어집니다.
// label: 권역 이름을 놓을 빈자리(명소 점과 겹치지 않게)
export const REGION_GLOW: Record<RegionId, { center: LatLng; rx: number; ry: number; label: LatLng }> = {
  west: { center: { lat: 33.28, lng: 126.25 }, rx: 170, ry: 150, label: { lat: 33.275, lng: 126.225 } }, // 수월봉·산방산·오설록
  south: { center: { lat: 33.25, lng: 126.5 }, rx: 190, ry: 95, label: { lat: 33.285, lng: 126.5 } }, // 중문·서귀포
  east: { center: { lat: 33.41, lng: 126.86 }, rx: 170, ry: 170, label: { lat: 33.4, lng: 126.8 } }, // 성산·표선
  city: { center: { lat: 33.49, lng: 126.6 }, rx: 260, ry: 100, label: { lat: 33.47, lng: 126.56 } }, // 제주시(조천·구좌까지)
};

// 큰길(대강의 선). 실제 도로를 점 몇 개로만 줄였습니다. ring 은 해안선을 조금 안쪽으로 당겨 그리는 일주도로.
export const ROADS: { name: string; points: LatLng[]; labelAt: number }[] = [
  {
    name: "5·16도로",
    points: [
      [33.505, 126.535], [33.46, 126.57], [33.42, 126.6], [33.385, 126.62], [33.33, 126.6], [33.28, 126.575], [33.25, 126.565],
    ].map(([lat, lng]) => ({ lat, lng })),
    labelAt: 2,
  },
  {
    name: "평화로",
    points: [
      [33.485, 126.47], [33.44, 126.43], [33.4, 126.39], [33.35, 126.35], [33.3, 126.3], [33.255, 126.265],
    ].map(([lat, lng]) => ({ lat, lng })),
    labelAt: 2,
  },
  {
    name: "1100도로",
    points: [[33.48, 126.49], [33.42, 126.47], [33.357, 126.462], [33.3, 126.445], [33.255, 126.43]].map(([lat, lng]) => ({ lat, lng })),
    labelAt: 2,
  },
  {
    name: "번영로",
    points: [[33.505, 126.56], [33.47, 126.64], [33.43, 126.71], [33.38, 126.78], [33.33, 126.83]].map(([lat, lng]) => ({ lat, lng })),
    labelAt: 2,
  },
];
export const RING_ROAD_NAME = "일주도로";

export const AIRPORT: LatLng & { name: string } = { name: "제주공항", lat: 33.5113, lng: 126.493 };

// label: 가까운 명소끼리 이름이 겹치지 않게, 이름을 점 위쪽(top)이나 왼쪽(left)에 답니다. 없으면 아래쪽.
// ferry: 차로 못 가고 배를 타야 하는 섬(우도). 길을 계산할 때 FERRY 의 항구를 거칩니다.
export type RouteSpot = LatLng & { id: string; name: string; region: RegionId; emoji: string; label?: "top" | "left"; ferry?: boolean };

// 우도 가는 배: 성산항에서 약 15분. 표 사기·배 기다리기·타고 내리기에 약 30분을 더합니다.
// 우도는 렌터카가 들어갈 수 없어, 차는 성산항에 두고 배로 건너갑니다.
export const FERRY = { port: { name: "성산항", lat: 33.4744, lng: 126.9341 }, sailMinutes: 15, waitMinutes: 30 };

// 고를 수 있는 명소: 1시간 섬·권역 명소 구역에 나온 곳들
export const ROUTE_SPOTS: RouteSpot[] = [
  { id: "seongsan", name: "성산일출봉", region: "east", emoji: "🌋", lat: 33.4581, lng: 126.9425, label: "left" },
  { id: "udo", name: "우도", region: "east", emoji: "🏝️", lat: 33.5003, lng: 126.955, ferry: true },
  { id: "seopjikoji", name: "섭지코지", region: "east", emoji: "🌊", lat: 33.424, lng: 126.9306 },
  { id: "aquaplanet", name: "아쿠아플라넷", region: "east", emoji: "🐠", lat: 33.433, lng: 126.9273, label: "left" },
  { id: "pyoseon", name: "표선해수욕장", region: "east", emoji: "🏖️", lat: 33.3266, lng: 126.8389 },
  { id: "bijarim", name: "비자림", region: "east", emoji: "🌲", lat: 33.4887, lng: 126.8095 },
  { id: "suwolbong", name: "수월봉", region: "west", emoji: "🌅", lat: 33.2952, lng: 126.1638 },
  { id: "sanbangsan", name: "산방산", region: "west", emoji: "⛰️", lat: 33.2389, lng: 126.311 },
  { id: "osulloc", name: "오설록 녹차밭", region: "west", emoji: "🍵", lat: 33.3058, lng: 126.2895 },
  { id: "panpo", name: "판포포구", region: "west", emoji: "🤿", lat: 33.3667, lng: 126.203 },
  { id: "cheonjiyeon", name: "천지연폭포", region: "south", emoji: "💧", lat: 33.2447, lng: 126.5594 },
  { id: "jusangjeolli", name: "주상절리", region: "south", emoji: "🪨", lat: 33.2378, lng: 126.4253 },
  { id: "saeyeongyo", name: "새연교", region: "south", emoji: "🌉", lat: 33.2387, lng: 126.5604, label: "top" },
  { id: "soesokkak", name: "쇠소깍", region: "south", emoji: "🛶", lat: 33.2522, lng: 126.6228 },
  { id: "sangumburi", name: "산굼부리", region: "city", emoji: "🌾", lat: 33.4344, lng: 126.6847 },
  { id: "hamdeok", name: "함덕해수욕장", region: "city", emoji: "🏖️", lat: 33.5432, lng: 126.6692 },
  // 금오름(한림)·새별오름(애월)은 행정구역으로 제주시라 제주시에 넣지만, 위치는 서쪽이라 지도에서는 서부 색 안에 있습니다.
  { id: "geumoreum", name: "금오름", region: "city", emoji: "⛰️", lat: 33.355, lng: 126.307 },
  { id: "saebyeol", name: "새별오름", region: "city", emoji: "🌄", lat: 33.366, lng: 126.357, label: "top" },
  { id: "iho", name: "이호테우 해변", region: "city", emoji: "🐴", lat: 33.4977, lng: 126.4527 },
  { id: "dongmun", name: "동문재래시장", region: "city", emoji: "🛍️", lat: 33.5127, lng: 126.5283 },
  { id: "manjanggul", name: "만장굴", region: "city", emoji: "🦇", lat: 33.5283, lng: 126.7714, label: "top" },
];

// ---- 입장 정보(예시) ----
// 일반적으로 알려진 운영 시간·휴무일·붐비는 시간대를 넣은 "예시" 입니다. 실제 서비스에서는
// 관광지 공식 안내나 실시간 자료(API)와 연결해 매일 바꿔야 합니다. 화면에도 예시라고 적습니다.

const ATTR = crowdShape("attraction");
const BEACH = crowdShape("beach");

export const SPOT_SCHEDULES: Record<string, Schedule> = {
  seongsan: { open: "07:00", lastEntry: "19:00", closedNth: { nth: 1, weekday: 1 }, crowd: crowdShape("sunrise"), note: "매월 첫째 월요일 쉬어요(예시)" },
  udo: { open: "07:30", lastEntry: "17:00", crowd: ATTR, note: "바람이 세면 배가 안 떠요. 출발 전 운항 여부를 꼭 확인하세요" },
  seopjikoji: { always: true, crowd: ATTR },
  pyoseon: { always: true, crowd: BEACH },
  aquaplanet: { open: "09:30", lastEntry: "17:00", crowd: ATTR, note: "비 오는 날에 특히 붐벼요" },
  bijarim: { open: "09:00", lastEntry: "17:00", crowd: ATTR },
  suwolbong: { always: true, crowd: crowdShape("sunrise").map((c, h) => (h >= 17 && h <= 19 ? 2 : Math.min(c, 1))) },
  sanbangsan: { open: "09:00", lastEntry: "17:20", crowd: ATTR },
  osulloc: { open: "09:00", lastEntry: "17:30", crowd: ATTR },
  panpo: { always: true, crowd: BEACH, note: "물놀이는 여름(7~8월)에 붐벼요" },
  cheonjiyeon: { open: "09:00", lastEntry: "21:20", crowd: ATTR },
  jusangjeolli: { open: "09:00", lastEntry: "17:40", crowd: ATTR },
  saeyeongyo: { always: true, crowd: ATTR },
  soesokkak: { always: true, crowd: ATTR },
  sangumburi: { open: "09:00", lastEntry: "17:40", crowd: ATTR },
  hamdeok: { always: true, crowd: BEACH },
  geumoreum: { always: true, crowd: crowdShape("sunrise").map((c, h) => (h >= 16 && h <= 18 ? 2 : Math.min(c, 1))) },
  saebyeol: { always: true, crowd: ATTR, note: "봄(3월) 들불축제 때 아주 붐벼요" },
  iho: { always: true, crowd: BEACH },
  dongmun: { open: "08:00", lastEntry: "21:00", crowd: crowdShape("attraction").map((c, h) => (h >= 18 && h <= 20 ? 3 : c)), note: "저녁 야시장 때 가장 붐벼요" },
  manjanggul: { open: "09:00", lastEntry: "17:00", closedNth: { nth: 1, weekday: 3 }, crowd: ATTR, note: "매월 첫째 수요일 쉬어요(예시)" },
};

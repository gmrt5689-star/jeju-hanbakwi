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

export type RegionId = "east" | "west" | "south" | "city" | "hallasan";

// 권역 경계: 1시간 섬 구역과 같은 네 권역을 경도·위도 선으로 단순하게 나눕니다.
export const ROUTE_REGIONS: { id: RegionId; name: string; color: string; box: { minLat: number; maxLat: number; minLng: number; maxLng: number } }[] = [
  { id: "west", name: "서부", color: "color-mix(in srgb, var(--color-primary) 30%, white)", box: { minLat: 33.18, maxLat: 33.58, minLng: 126.13, maxLng: 126.38 } },
  { id: "city", name: "북부", color: "color-mix(in srgb, var(--chart-western) 22%, white)", box: { minLat: 33.36, maxLat: 33.58, minLng: 126.38, maxLng: 126.79 } },
  { id: "south", name: "남부", color: "color-mix(in srgb, var(--chart-domestic) 25%, white)", box: { minLat: 33.18, maxLat: 33.36, minLng: 126.38, maxLng: 126.79 } },
  { id: "east", name: "동부", color: "color-mix(in srgb, var(--color-secondary) 28%, white)", box: { minLat: 33.18, maxLat: 33.58, minLng: 126.79, maxLng: 126.98 } },
  // 한라산: 가운데 산(성판악·관음사·정상)만 따로 묶어 숲 색으로. 다른 권역 위에 덧칠하므로 맨 뒤에 둡니다.
  { id: "hallasan", name: "한라산", color: "color-mix(in srgb, var(--map-hallasan) 45%, white)", box: { minLat: 33.3, maxLat: 33.45, minLng: 126.4, maxLng: 126.72 } },
];

// 권역 모양(경계선을 따라 그린 다각형). 섬 해안선으로 잘라 칠하므로 바다 쪽 꼭짓점은 지도 밖까지 늘려 둡니다.
// 가운데는 대부분 한라산이고(관음사 들머리까지), 북·남·동·서가 한라산을 둘러쌉니다.
export const REGION_SHAPE: Record<RegionId, LatLng[]> = {
  west: [{ lat: 33.447, lng: 126.024 }, { lat: 33.442, lng: 126.289 }, { lat: 33.425, lng: 126.320 }, { lat: 33.413, lng: 126.368 }, { lat: 33.411, lng: 126.407 }, { lat: 33.389, lng: 126.387 }, { lat: 33.358, lng: 126.384 }, { lat: 33.331, lng: 126.386 }, { lat: 33.315, lng: 126.394 }, { lat: 33.296, lng: 126.384 }, { lat: 33.269, lng: 126.371 }, { lat: 33.229, lng: 126.363 }, { lat: 33.047, lng: 126.357 }, { lat: 33.047, lng: 126.024 }],

  city: [{ lat: 33.442, lng: 126.289 }, { lat: 33.669, lng: 126.278 }, { lat: 33.669, lng: 126.777 }, { lat: 33.536, lng: 126.773 }, { lat: 33.491, lng: 126.754 }, { lat: 33.466, lng: 126.711 }, { lat: 33.456, lng: 126.655 }, { lat: 33.449, lng: 126.595 }, { lat: 33.447, lng: 126.521 }, { lat: 33.427, lng: 126.468 }, { lat: 33.411, lng: 126.407 }, { lat: 33.413, lng: 126.368 }, { lat: 33.425, lng: 126.320 }],

  hallasan: [{ lat: 33.411, lng: 126.407 }, { lat: 33.427, lng: 126.468 }, { lat: 33.447, lng: 126.521 }, { lat: 33.449, lng: 126.595 }, { lat: 33.456, lng: 126.655 }, { lat: 33.466, lng: 126.711 }, { lat: 33.442, lng: 126.706 }, { lat: 33.416, lng: 126.722 }, { lat: 33.393, lng: 126.730 }, { lat: 33.367, lng: 126.727 }, { lat: 33.349, lng: 126.711 }, { lat: 33.331, lng: 126.680 }, { lat: 33.322, lng: 126.637 }, { lat: 33.313, lng: 126.574 }, { lat: 33.309, lng: 126.500 }, { lat: 33.306, lng: 126.447 }, { lat: 33.315, lng: 126.394 }, { lat: 33.331, lng: 126.386 }, { lat: 33.358, lng: 126.384 }, { lat: 33.389, lng: 126.387 }],

  east: [{ lat: 33.669, lng: 126.777 }, { lat: 33.669, lng: 127.293 }, { lat: 33.047, lng: 127.293 }, { lat: 33.047, lng: 126.807 }, { lat: 33.297, lng: 126.780 }, { lat: 33.324, lng: 126.764 }, { lat: 33.342, lng: 126.743 }, { lat: 33.349, lng: 126.711 }, { lat: 33.367, lng: 126.727 }, { lat: 33.393, lng: 126.730 }, { lat: 33.416, lng: 126.722 }, { lat: 33.442, lng: 126.706 }, { lat: 33.466, lng: 126.711 }, { lat: 33.491, lng: 126.754 }, { lat: 33.536, lng: 126.773 }],

  south: [{ lat: 33.315, lng: 126.394 }, { lat: 33.306, lng: 126.447 }, { lat: 33.309, lng: 126.500 }, { lat: 33.313, lng: 126.574 }, { lat: 33.322, lng: 126.637 }, { lat: 33.331, lng: 126.680 }, { lat: 33.349, lng: 126.711 }, { lat: 33.342, lng: 126.743 }, { lat: 33.324, lng: 126.764 }, { lat: 33.297, lng: 126.780 }, { lat: 33.047, lng: 126.807 }, { lat: 33.047, lng: 126.357 }, { lat: 33.229, lng: 126.363 }, { lat: 33.269, lng: 126.371 }, { lat: 33.296, lng: 126.384 }],
};

// 권역 색을 칠할 중심(말한 권역의 대표 명소 쪽)과 퍼지는 크기(지도 픽셀). 중심에서 둥글게 옅어집니다.
// label: 권역 이름을 놓을 빈자리(명소 점과 겹치지 않게)
export const REGION_GLOW: Record<RegionId, { center: LatLng; rx: number; ry: number; label: LatLng }> = {
  west: { center: { lat: 33.28, lng: 126.25 }, rx: 170, ry: 150, label: { lat: 33.275, lng: 126.225 } }, // 수월봉·산방산·오설록
  south: { center: { lat: 33.25, lng: 126.5 }, rx: 190, ry: 95, label: { lat: 33.285, lng: 126.5 } }, // 중문·서귀포
  east: { center: { lat: 33.41, lng: 126.86 }, rx: 170, ry: 170, label: { lat: 33.4, lng: 126.8 } }, // 성산·표선
  city: { center: { lat: 33.49, lng: 126.6 }, rx: 260, ry: 100, label: { lat: 33.47, lng: 126.56 } }, // 제주시(조천·구좌까지)
  hallasan: { center: { lat: 33.375, lng: 126.56 }, rx: 210, ry: 110, label: { lat: 33.39, lng: 126.552 } }, // 성판악·관음사·정상. 섬 가운데는 대부분 한라산이라 넓게. 이름은 세 곳의 가운데
};

// 큰길(대강의 선). 실제 도로를 점 몇 개로만 줄였습니다. ring 은 해안선을 조금 안쪽으로 당겨 그리는 일주도로.
// label: 이름을 놓을 자리를 직접 정할 때(없으면 labelAt 점 옆에서 빈 자리를 찾습니다). dx·dy 는 화면 점 단위 이동, anchor 는 글자 맞춤.
export const ROADS: { name: string; points: LatLng[]; labelAt: number; label?: LatLng & { dx?: number; dy?: number; anchor?: "start" | "middle" | "end" } }[] = [
  {
    name: "5·16도로",
    points: [
      [33.505, 126.535], [33.46, 126.57], [33.42, 126.6], [33.385, 126.62], [33.33, 126.6], [33.28, 126.575], [33.25, 126.565],
    ].map(([lat, lng]) => ({ lat, lng })),
    labelAt: 2,
    label: { lat: 33.3849, lng: 126.6196, dx: 0, dy: 55, anchor: "start" }, // 한라산(성판악) 이름의 "(성판악)" 바로 밑에서 시작(글씨·아이콘과 안 겹치게)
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
    label: { lat: 33.392, lng: 126.4664, dx: 10, anchor: "start" }, // 한라산(관음사)와 한라산 정상(백록담) 사이, 길 오른쪽
  },
  {
    name: "번영로",
    points: [[33.505, 126.56], [33.47, 126.64], [33.43, 126.71], [33.38, 126.78], [33.33, 126.83]].map(([lat, lng]) => ({ lat, lng })),
    labelAt: 2,
  },
  {
    // 구좌(세화) 해안에서 비자림을 지나 번영로로 이어지는 길: 성산·구좌에서 비자림 같은 중산간으로 갈 때 이 길을 탑니다.
    name: "비자림로",
    points: [[33.523, 126.846], [33.4887, 126.8095], [33.46, 126.765], [33.44, 126.725], [33.43, 126.71]].map(([lat, lng]) => ({ lat, lng })),
    labelAt: 1,
    label: { lat: 33.4887, lng: 126.8095, dx: 12, dy: -10, anchor: "start" },
  },
  {
    // 한라산 남쪽 중턱에서 1100도로와 5·16도로를 잇는 길(대강의 선). 지도를 어지럽히지 않게 가늘게 그리고 이름은 달지 않습니다(MINOR_ROADS).
    name: "산록도로",
    points: [[33.3, 126.445], [33.305, 126.5], [33.31, 126.555], [33.33, 126.6]].map(([lat, lng]) => ({ lat, lng })),
    labelAt: 1,
  },
];
/** 길 찾기에만 크게 쓰이는 작은 길: 가늘게 그리고 이름은 달지 않습니다. */
export const MINOR_ROADS = ["산록도로"];
export const RING_ROAD_NAME = "일주도로";

// 섬을 도는 길 두 가지(대강의 위치). 주제(올레길 · 자전거 섬 일주)를 고르면 지도에 그립니다.
// label: 지도에 다는 짧은 번호, name: 옆 칸 목록에 적는 곳 이름.
export type TrailMark = LatLng & { label: string; name: string };
const mark = (label: string, name: string, lat: number, lng: number): TrailMark => ({ label, name, lat, lng });
/** 한 구간(marks[i] → 다음 점)의 길이와 보통 걸리는 시간(시간, [짧게, 길게]). */
/** level: 난이도 1 쉬움 · 2 보통 · 3 어려움(올레는 제주올레 공식 ★ 개수, 자전거는 대략값). */
export type TrailLeg = { km: number; hours: [number, number]; level?: 1 | 2 | 3 };
const leg = (km: number, lo: number, hi = lo, level?: 1 | 2 | 3): TrailLeg => (level ? { km, hours: [lo, hi], level } : { km, hours: [lo, hi] });
export const TRAILS: Record<
  "olle" | "bike",
  { name: string; color: string; marks: TrailMark[]; loop?: LatLng[]; loopLabel?: TrailMark; legs: TrailLeg[]; loopLeg?: TrailLeg; legsNote: string }
> = {
  // 제주올레: 본섬 21코스(시작점, 1코스부터 시계 방향으로 섬을 한 바퀴) + 우도 1-1코스. 가파도·추자도 코스는 뺐습니다.
  olle: {
    name: "제주올레",
    color: "var(--map-olle, #2b8fd6)",
    marks: [
      mark("1", "시흥초등학교", 33.481, 126.905),
      mark("2", "광치기해변", 33.4513, 126.9268),
      mark("3", "온평포구", 33.4053, 126.9024),
      mark("4", "표선해수욕장", 33.3266, 126.8389),
      mark("5", "남원포구", 33.2774, 126.7177),
      mark("6", "쇠소깍", 33.2523, 126.6236),
      mark("7", "올레여행자센터(서귀포)", 33.2463, 126.5609),
      mark("8", "월평 아왜낭목", 33.2465, 126.4475),
      mark("9", "대평포구", 33.2339, 126.3687),
      mark("10", "화순금모래해변", 33.2387, 126.3335),
      mark("11", "하모체육공원", 33.2192, 126.2534),
      mark("12", "무릉외갓집", 33.277, 126.213),
      mark("13", "용수포구", 33.3218, 126.1675),
      mark("14", "저지마을", 33.3367, 126.2577),
      mark("15", "한림항", 33.4134, 126.2647),
      mark("16", "고내포구", 33.4683, 126.3355),
      mark("17", "광령1리", 33.465, 126.436),
      mark("18", "관덕정(제주 원도심)", 33.5129, 126.5205),
      mark("19", "조천 만세동산", 33.5378, 126.6342),
      mark("20", "김녕서포구", 33.5578, 126.748),
      mark("21", "해녀박물관(하도)", 33.5226, 126.8636),
    ],
    // 우도 1-1코스: 섬을 한 바퀴 도는 길
    loop: Array.from({ length: 13 }, (_, i) => {
      const a = (i / 12) * 2 * Math.PI;
      return { lat: 33.5003 + 0.014 * Math.sin(a), lng: 126.955 + 0.017 * Math.cos(a) };
    }),
    loopLabel: mark("1-1", "우도(천진항)", 33.4875, 126.9655),
    // 코스별 길이·걷는 시간(n코스 = n번 점에서 다음 점까지). 3·15코스는 A 기준.
    // 거리와 마지막 숫자(난이도: ★ 개수)는 jejuolle.org 코스 안내 기준(2026-12 확인). 3-A·9코스만 ★★★, 6·21코스는 ★.
    legs: [
      leg(15.1, 4, 5, 2), leg(14.8, 4, 5, 2), leg(20.9, 6, 7, 3), leg(19, 5, 6, 2), leg(13.4, 4, 5, 2), leg(10.1, 4, 5, 1), leg(12.9, 3, 4, 2),
      leg(19.3, 5, 6, 2), leg(12.3, 3, 4, 3), leg(15.6, 5, 6, 2), leg(17.3, 5, 6, 2), leg(17.5, 5, 6, 2), leg(16.2, 4, 5, 2), leg(19.9, 6, 7, 2),
      leg(15.5, 5, 6, 2), leg(14.8, 5, 6, 2), leg(19.5, 6, 7, 2), leg(17.1, 5, 6, 2), leg(19.4, 6, 7, 2), leg(17.4, 5, 6, 2), leg(11.3, 3, 4, 1),
    ],
    loopLeg: leg(13.2, 4, 5, 2),
    legsNote: "코스별 거리·시간은 안내 자료의 보통 값(3·15코스는 A 기준)이에요. 실제는 걸음과 날씨에 따라 달라요.",
  },
  // 제주 환상자전거길: 해안을 따라 약 234km. 번호는 인증센터 10곳(용두암에서 시계 반대 방향).
  bike: {
    name: "환상자전거길",
    color: "var(--map-bike, #d9467a)",
    marks: [
      mark("①", "용두암", 33.5163, 126.512),
      mark("②", "다락쉼터(애월)", 33.4669, 126.3266),
      mark("③", "해거름마을공원(한경)", 33.3644, 126.1883),
      mark("④", "송악산", 33.2066, 126.2902),
      mark("⑤", "법환바당", 33.2364, 126.5148),
      mark("⑥", "쇠소깍", 33.2523, 126.6236),
      mark("⑦", "표선해비치", 33.3266, 126.8389),
      mark("⑧", "광치기해변", 33.4513, 126.9268),
      mark("⑨", "김녕성세기해변", 33.5586, 126.7593),
      mark("⑩", "함덕서우봉해변", 33.5434, 126.6697),
    ],
    // 인증센터 사이 거리(⑩ 다음은 다시 ①). 알려진 구간은 그 값, 모르는 네 구간은 남은 거리를 지도 거리 비율로 나눈 대략값.
    // 시간은 평균 시속 15km 로 계산(쉬는 시간 빼고 달리는 시간).
    // 난이도는 공식 등급이 없어 대략값: 같은 해안의 올레 코스 난이도에서 시작해, 자전거길이 평평한 해안도로로 가는 곳은 한 단계 낮춤.
    // 서·북·동쪽은 대부분 경사 0~2%라 쉬움. 남쪽 송악산~표선은 한라산 자락을 오르내려(4~6%) 보통, 그중 올레 9코스(★★★)와
    // 겹치는 송악산~법환(중문 언덕)은 어려움.
    legs: [21, 21, 32, 34, 16, 28, 22, 30, 9, 21].map((km, i) => leg(km, Math.round((km / 15) * 10) / 10, undefined, ([1, 1, 1, 3, 2, 2, 1, 1, 1, 1] as const)[i])),
    legsNote: "구간 거리는 대략값이고, 시간은 평균 시속 15km 로 쉬지 않고 달린 시간이에요.",
  },
};

export const AIRPORT: LatLng & { name: string } = { name: "제주공항", lat: 33.5113, lng: 126.493 };

// label: 가까운 명소끼리 이름이 겹치지 않게, 이름을 점 위쪽(top)이나 왼쪽(left)에 답니다. 없으면 아래쪽.
// ferry: 차로 못 가고 배를 타야 하는 섬(우도). 길을 계산할 때 FERRY 의 항구를 거칩니다.
// extra: 평소엔 지도에 숨기고, 그 주제(액티비티)를 골랐을 때만 보여 주는 곳.
// hike: 차로 못 가고 걸어서만 가는 곳(한라산 정상). 길을 계산할 때 TRAIL 의 들머리를 거칩니다.
export type RouteSpot = LatLng & { id: string; name: string; region: RegionId; emoji: string; icon?: string; label?: "top" | "left"; ferry?: boolean; hike?: boolean; extra?: boolean };

// 우도 가는 배: 성산항에서 약 15분. 표 사기·배 기다리기·타고 내리기에 약 30분을 더합니다.
// 우도는 렌터카 반입이 원칙적으로 금지(예외: 교통약자·영유아 동반, 1박 이상 숙박, 장기렌트 등 증빙 시)라,
// 차는 성산항에 두고 배로 건너가는 것으로 계산합니다.
export const FERRY = { port: { name: "성산항", lat: 33.4744, lng: 126.9341 }, sailMinutes: 15, waitMinutes: 30 };

// 한라산 정상(백록담): 성판악 탐방안내소에 차를 두고 걸어서 오릅니다. 오르기 약 4시간 30분, 내려오기 약 3시간 30분.
export const TRAIL = { trailhead: { lat: 33.3849, lng: 126.6196 }, upMinutes: 270, downMinutes: 210 };

// 고를 수 있는 명소: 1시간 섬·권역 명소 구역에 나온 곳들
export const ROUTE_SPOTS: RouteSpot[] = [
  { id: "seongsan", name: "성산일출봉", region: "east", emoji: "🌋", lat: 33.4581, lng: 126.9425, label: "left" },
  { id: "udo", name: "우도", region: "east", emoji: "🏝️", lat: 33.5003, lng: 126.955, ferry: true },
  { id: "seopjikoji", name: "섭지코지", region: "east", emoji: "🏞️", lat: 33.424, lng: 126.9306 },
  { id: "aquaplanet", name: "아쿠아플라넷", region: "east", emoji: "🐠", lat: 33.433, lng: 126.9273, label: "left" },
  { id: "pyoseon", name: "표선해수욕장", region: "east", emoji: "🏖️", lat: 33.3266, lng: 126.8389 },
  { id: "bijarim", name: "비자림", region: "east", emoji: "🌲", lat: 33.4887, lng: 126.8095 },
  { id: "suwolbong", name: "수월봉", region: "west", emoji: "🌅", lat: 33.2952, lng: 126.1638 },
  { id: "sanbangsan", name: "산방산", region: "west", emoji: "⛰️", lat: 33.2389, lng: 126.311 },
  { id: "osulloc", name: "오설록 녹차밭", region: "west", emoji: "🌱", lat: 33.3058, lng: 126.2895 },
  { id: "panpo", name: "판포포구", region: "west", emoji: "🤿", lat: 33.3667, lng: 126.203 },
  { id: "cheonjiyeon", name: "천지연폭포", region: "south", emoji: "🌊", lat: 33.2447, lng: 126.5594, label: "left" },
  { id: "jusangjeolli", name: "주상절리", region: "south", emoji: "🪨", icon: "icons/jusangjeolli.png", lat: 33.2378, lng: 126.4253 },
  { id: "saeyeongyo", name: "새연교", region: "south", emoji: "🌉", lat: 33.2387, lng: 126.5604 },
  { id: "soesokkak", name: "쇠소깍", region: "south", emoji: "🛶", lat: 33.2522, lng: 126.6228 },
  { id: "sangumburi", name: "산굼부리", region: "city", emoji: "🌾", lat: 33.4344, lng: 126.6847 },
  { id: "hamdeok", name: "함덕해수욕장", region: "city", emoji: "🏖️", lat: 33.5432, lng: 126.6692 },
  // 금오름(한림)·새별오름(애월)은 행정구역으로는 제주시지만, 위치가 서쪽이라 서부 권역에 넣습니다.
  { id: "geumoreum", name: "금오름", region: "west", emoji: "🌄", icon: "icons/geumoreum.png", lat: 33.355, lng: 126.307 },
  { id: "saebyeol", name: "새별오름", region: "west", emoji: "🌄", lat: 33.366, lng: 126.357, label: "top" },
  { id: "iho", name: "이호테우 해변", region: "city", emoji: "🏖️", lat: 33.4977, lng: 126.4527 },
  { id: "dongmun", name: "동문재래시장", region: "city", emoji: "🛍️", lat: 33.5127, lng: 126.5283 },
  { id: "manjanggul", name: "만장굴", region: "city", emoji: "🕳️", icon: "icons/manjanggul.png", lat: 33.5283, lng: 126.7714, label: "top" },
  // 한라산은 정상(백록담) 대신 차로 가는 들머리인 성판악 탐방안내소에 점을 찍습니다.
  { id: "hallasan", name: "한라산(성판악)", region: "hallasan", emoji: "🏔️", lat: 33.3849, lng: 126.6196 },
  // 취향 따라 고르는 여행의 액티비티 몇 곳(다이빙·카트·꽃 축제·감귤 따기)
  { id: "beophwan", name: "법환 다이빙(범섬)", region: "south", emoji: "🤿", lat: 33.2364, lng: 126.5148, extra: true },
  { id: "park981", name: "9.81파크(카트)", region: "west", emoji: "🏎️", lat: 33.3907, lng: 126.3687, extra: true },
  { id: "hueree", name: "휴애리(꽃 축제)", region: "south", emoji: "🌸", lat: 33.3095, lng: 126.6343, extra: true },
  // 가시리 유채꽃길(녹산로): 봄 유채꽃 축제·걷기대회가 열리는 곳. 행정은 서귀포 표선면이지만 지도 위치(중산간 동쪽)로 권역을 정했습니다.
  { id: "gasiri", name: "가시리 유채꽃길", region: "city", emoji: "🌼", lat: 33.385, lng: 126.735, extra: true },
  // 제주월드컵경기장(서귀포): 프로축구(제주SK FC)의 홈경기가 열리는 곳
  { id: "worldcup", name: "제주월드컵경기장", region: "south", emoji: "⚽", lat: 33.2465, lng: 126.5096, extra: true },
  // 윈드1947 테마파크(서귀포, 5·16도로 쪽): 카트·ATV와 실탄 사격을 한곳에서
  { id: "wind1947", name: "윈드1947 테마파크", region: "south", emoji: "🏁", lat: 33.2945, lng: 126.5905, extra: true },
  // 승마 두 곳과 실탄 사격장(위치는 대강). 산방산 승마체험은 산방산 점과 겹치지 않게 조금 동쪽에 찍었습니다.
  { id: "horsepark", name: "제주승마공원(애월)", region: "city", emoji: "🐎", lat: 33.418, lng: 126.39, extra: true },
  { id: "sanbangride", name: "산방산 승마체험", region: "west", emoji: "🏇", lat: 33.248, lng: 126.33, extra: true },
  { id: "shooting", name: "제주실탄사격장", region: "south", emoji: "🎯", lat: 33.252, lng: 126.412, extra: true }, // 중문관광단지 쪽
  // 드르쿰다(성산 섭지코지 가는 길), 김녕 체험다이빙(제주시 쪽 다이빙)
  { id: "deureukumda", name: "드르쿰다 승마장", region: "east", emoji: "🐴", lat: 33.433, lng: 126.905, extra: true },
  { id: "gimnyeongdive", name: "김녕 체험다이빙", region: "city", emoji: "🤿", lat: 33.5575, lng: 126.758, extra: true },
  // 마라톤: 대회가 열려 온 코스 몇 곳(출발 지점 쪽, 예시)
  { id: "run_gujwa", name: "구좌 해안도로 코스", region: "east", emoji: "🏃", lat: 33.536, lng: 126.82, extra: true },
  { id: "run_seogwipo", name: "서귀포 감귤마라톤 코스", region: "south", emoji: "🏃", lat: 33.25, lng: 126.545, extra: true },
  { id: "run_jeju", name: "제주시 탑동 코스", region: "city", emoji: "🏃", lat: 33.517, lng: 126.53, extra: true },
  // 주제마다 동·서·남·북(제주시)·중산간에 고루 보이도록 더한 곳(평소엔 숨김, 위치는 대강)
  { id: "chagwido", name: "차귀도 다이빙(고산)", region: "west", emoji: "🤿", lat: 33.31, lng: 126.165, extra: true },
  { id: "seongsandive", name: "성산 다이빙", region: "east", emoji: "🤿", lat: 33.468, lng: 126.935, extra: true },
  { id: "jorangmal", name: "가시리 조랑말체험공원", region: "city", emoji: "🐴", lat: 33.391, lng: 126.728, extra: true },
  { id: "jejumuseum", name: "국립제주박물관", region: "city", emoji: "🏛️", lat: 33.5133, lng: 126.549, extra: true },
  { id: "stonepark", name: "제주돌문화공원", region: "city", emoji: "🗿", lat: 33.4537, lng: 126.6646, extra: true },
  { id: "haenyeo", name: "해녀박물관", region: "east", emoji: "🐚", lat: 33.5226, lng: 126.8636, extra: true },
  { id: "aerospace", name: "제주항공우주박물관", region: "west", emoji: "🚀", lat: 33.304, lng: 126.29, extra: true },
  { id: "leejungseop", name: "이중섭미술관", region: "south", emoji: "🖼️", lat: 33.2465, lng: 126.5652, extra: true },
  { id: "kimtschang", name: "김창열미술관(저지)", region: "west", emoji: "🖼️", lat: 33.3372, lng: 126.2668, extra: true },
  { id: "bunker", name: "빛의 벙커(성산)", region: "east", emoji: "🖼️", lat: 33.4396, lng: 126.8995, extra: true },
  { id: "seongeup", name: "성읍민속마을", region: "east", emoji: "🏘️", lat: 33.3873, lng: 126.8018, extra: true },
  { id: "hallimpark", name: "한림공원", region: "west", emoji: "🌷", lat: 33.3896, lng: 126.2394, extra: true },
  { id: "jeonnongro", name: "전농로 벚꽃길", region: "city", emoji: "🌸", lat: 33.5085, lng: 126.5135, extra: true },
  { id: "seongsancanola", name: "성산 유채꽃밭", region: "east", emoji: "🌼", lat: 33.455, lng: 126.92, extra: true },
  { id: "aewolcitrus", name: "감귤 따기(애월)", region: "west", emoji: "🍊", lat: 33.435, lng: 126.37, extra: true },
  { id: "pyoseoncitrus", name: "감귤 따기(표선)", region: "east", emoji: "🍊", lat: 33.345, lng: 126.8, extra: true },
  // 피규어뮤지엄 제주: 서귀포 안덕면 창천리(위치는 대강)
  { id: "figure", name: "피규어뮤지엄(창천)", region: "west", emoji: "🧸", lat: 33.265, lng: 126.375, extra: true },
  { id: "wimi", name: "감귤 따기(위미)", region: "south", emoji: "🍊", lat: 33.2765, lng: 126.6619, extra: true },
  // 전시·테마파크 몇 곳(평소엔 숨김). 민속촌은 바로 옆 표선해수욕장과 점이 겹치지 않게 조금 옮겨 찍었습니다.
  { id: "folkvillage", name: "제주민속촌", region: "east", emoji: "🏘️", lat: 33.315, lng: 126.822, extra: true },
  { id: "jmoa", name: "제주도립미술관", region: "city", emoji: "🖼️", lat: 33.4523, lng: 126.4893, extra: true },
  { id: "bonte", name: "본태박물관", region: "south", emoji: "🏛️", lat: 33.3036, lng: 126.3946, label: "top", extra: true },
  { id: "hellokitty", name: "헬로키티 아일랜드", region: "west", emoji: "🎀", lat: 33.2896, lng: 126.3507, extra: true },
  { id: "snoopy", name: "스누피가든", region: "city", emoji: "🐶", lat: 33.4434, lng: 126.7834, extra: true },
  { id: "baengnokdam", name: "한라산 정상(백록담)", region: "hallasan", emoji: "⛰️", ...HALLASAN, hike: true },
  { id: "gwaneumsa", name: "한라산(관음사)", region: "hallasan", emoji: "🏔️", lat: 33.4228, lng: 126.5531, label: "left" },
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
  // 아침 일찍 오를수록 붐빔(정상까지 왕복 8~9시간). 입산 마감은 계절마다 달라 하절기(4~9월)·동절기(10~3월)로 나눠 적은 예시입니다(한라산국립공원 안내 보도 기준, 방문 전 공식 확인).
  hallasan: { open: "05:00", lastEntry: "12:30", winter: { lastEntry: "11:30" }, crowd: ATTR.map((c, h) => (h >= 6 && h <= 9 ? 3 : h >= 10 && h <= 12 ? 2 : Math.min(c, 1))), note: "백록담 정상 코스는 탐방 예약이 필요해요(예시: 하절기 4~9월 12:30 · 동절기 10~3월 11:30 입산 마감)" },
  // 관음사 코스: 성판악보다 가파르고 사람이 조금 적어요. 입산 마감은 같은 예시를 씁니다.
  gwaneumsa: { open: "05:00", lastEntry: "12:30", winter: { lastEntry: "11:30" }, crowd: ATTR.map((c, h) => (h >= 6 && h <= 9 ? 2 : Math.min(c, 1))), note: "백록담 정상 코스는 탐방 예약이 필요해요(예시: 하절기 4~9월 12:30 · 동절기 10~3월 11:30 입산 마감)" },
  // 정상: 동절기 예시로 13:30 까지는 내려가기 시작해야 합니다(그 뒤엔 정상에 머물 수 없음).
  beophwan: { open: "08:00", lastEntry: "15:00", crowd: ATTR, note: "자격증 없이 체험 다이빙도 돼요. 파도가 높으면 쉬어요(예시)" },
  park981: { open: "09:00", lastEntry: "18:00", crowd: ATTR },
  hueree: { open: "09:00", lastEntry: "17:30", crowd: ATTR, note: "철마다 꽃이 바뀌어요: 봄 매화, 여름 수국, 가을 핑크뮬리(예시)" },
  gasiri: { always: true, crowd: ATTR, note: "3~4월 유채꽃이 필 때 축제와 걷기대회가 열려요(예시)" },
  worldcup: { open: "09:00", lastEntry: "18:00", crowd: ATTR, note: "프로축구(제주SK FC)의 홈경기가 열리는 날 붐벼요(예시)" },
  wind1947: { open: "09:00", lastEntry: "17:30", crowd: ATTR, note: "카트·ATV와 서바이벌 사격을 함께 즐길 수 있어요(예시)" },
  horsepark: { open: "09:00", lastEntry: "17:00", crowd: ATTR },
  sanbangride: { open: "09:00", lastEntry: "17:30", crowd: ATTR },
  shooting: { open: "10:00", lastEntry: "20:00", crowd: ATTR, note: "실내라 비 오는 날에도 좋아요(예시)" },
  deureukumda: { open: "09:00", lastEntry: "17:30", crowd: ATTR, note: "말을 타고 들판을 걸어요(예시)" },
  gimnyeongdive: { open: "08:00", lastEntry: "15:00", crowd: ATTR, note: "자격증 없이 체험 다이빙도 돼요. 파도가 높으면 쉬어요(예시)" },
  run_gujwa: { always: true, crowd: ATTR, note: "해마다 대회가 열리는 코스예요(예시). 날짜와 코스는 대회 안내를 확인하세요" },
  run_seogwipo: { always: true, crowd: ATTR, note: "해마다 대회가 열리는 코스예요(예시). 날짜와 코스는 대회 안내를 확인하세요" },
  run_jeju: { always: true, crowd: ATTR, note: "해마다 대회가 열리는 코스예요(예시). 날짜와 코스는 대회 안내를 확인하세요" },
  chagwido: { open: "08:00", lastEntry: "15:00", crowd: ATTR, note: "파도가 높으면 쉬어요(예시)" },
  seongsandive: { open: "08:00", lastEntry: "15:00", crowd: ATTR, note: "파도가 높으면 쉬어요(예시)" },
  jorangmal: { open: "09:00", lastEntry: "17:30", crowd: ATTR },
  jejumuseum: { open: "09:00", lastEntry: "17:30", crowd: ATTR, note: "실내라 비 오는 날 가기 좋아요" },
  stonepark: { open: "09:00", lastEntry: "17:00", crowd: ATTR },
  haenyeo: { open: "09:00", lastEntry: "17:00", crowd: ATTR, note: "실내라 비 오는 날 가기 좋아요" },
  aerospace: { open: "09:00", lastEntry: "17:00", crowd: ATTR, note: "실내라 비 오는 날 가기 좋아요" },
  leejungseop: { open: "09:30", lastEntry: "17:30", crowd: ATTR, note: "실내라 비 오는 날 가기 좋아요" },
  kimtschang: { open: "09:00", lastEntry: "17:30", crowd: ATTR, note: "실내라 비 오는 날 가기 좋아요" },
  bunker: { open: "10:00", lastEntry: "17:30", crowd: ATTR, note: "실내라 비 오는 날 가기 좋아요" },
  seongeup: { always: true, crowd: ATTR },
  hallimpark: { open: "09:00", lastEntry: "17:00", crowd: ATTR, note: "철마다 꽃 축제가 열려요(예시)" },
  jeonnongro: { always: true, crowd: ATTR, note: "3월 말~4월 초 벚꽃 축제가 열려요(예시)" },
  seongsancanola: { always: true, crowd: ATTR, note: "3~4월 유채꽃이 펴요(예시)" },
  aewolcitrus: { open: "09:00", lastEntry: "17:00", crowd: ATTR, note: "감귤 따기는 겨울(11~1월)에만 해요(예시)" },
  pyoseoncitrus: { open: "09:00", lastEntry: "17:00", crowd: ATTR, note: "감귤 따기는 겨울(11~1월)에만 해요(예시)" },
  figure: { open: "10:00", lastEntry: "18:00", crowd: ATTR, note: "실내라 비 오는 날 가기 좋아요" },
  wimi: { open: "09:00", lastEntry: "17:00", crowd: ATTR, note: "감귤 따기는 겨울(11~1월)에만 해요(예시)" },
  folkvillage: { open: "08:30", lastEntry: "17:00", crowd: ATTR },
  jmoa: { open: "09:00", lastEntry: "17:30", crowd: ATTR, note: "실내라 비 오는 날 가기 좋아요" },
  bonte: { open: "10:00", lastEntry: "17:00", crowd: ATTR, note: "실내라 비 오는 날 가기 좋아요" },
  hellokitty: { open: "09:00", lastEntry: "17:00", crowd: ATTR, note: "실내라 비 오는 날 가기 좋아요" },
  snoopy: { open: "09:00", lastEntry: "17:00", crowd: ATTR },
  baengnokdam: { open: "05:00", lastEntry: "14:30", winter: { lastEntry: "13:30" }, crowd: ATTR.map((c, h) => (h >= 10 && h <= 13 ? 3 : Math.min(c, 1))), note: "탐방 예약 필요. 정상에서는 하절기 14:30 · 동절기 13:30(예시)부터 내려가야 해요" },
};

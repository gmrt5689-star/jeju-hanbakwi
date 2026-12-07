// 동선 짜기의 "취향으로 찾기": 묶음(걷기·하이킹·자전거 …)을 누르면 주제가 나오고,
// 주제(한라산 등반 …)를 눌렀을 때만 그 주제의 장소·길을 지도에 더합니다. 한꺼번에 띄우면 복잡해서, 평소 지도는 그대로 둡니다.
// 묶음과 주제 이름은 홈의 "취향 따라 고르는 여행"(TRIP_GROUPS) 과 같게 씁니다.
// 장소가 없는 주제(마라톤·승마 등)는 짧은 안내만 보여 줍니다.
import { TRIP_GROUPS } from "./homeData";
import type { Move } from "./route";
import { ROUTE_SPOTS, TRAILS, type RegionId, type RouteSpot } from "./routeData";

export const THEME_GROUPS = TRIP_GROUPS;

/** 주제에 맞는 이동 수단: 올레길은 걷기, 자전거 섬 일주는 자전거, 나머지는 차. */
export function moveOf(topic: string | null): Move {
  if (topic === "올레길") return "walk";
  if (topic === "자전거 섬 일주") return "bike";
  return "car";
}

export const TOPIC_SPOTS: Record<string, string[]> = {
  "한라산 등반": ["baengnokdam", "hallasan", "gwaneumsa"],
  올레길: ["seongsan", "udo", "pyoseon", "soesokkak", "saeyeongyo", "jusangjeolli", "sanbangsan", "suwolbong", "panpo", "iho", "hamdeok"],
  // 환상자전거길을 따라 들르기 좋은 해안 명소(대강 고름): 제주시에서 서쪽으로 섬을 한 바퀴
  "자전거 섬 일주": ["iho", "panpo", "suwolbong", "sanbangsan", "jusangjeolli", "beophwan", "saeyeongyo", "soesokkak", "pyoseon", "seopjikoji", "seongsan", "hamdeok"],
  스쿠버다이빙: ["beophwan", "gimnyeongdive", "chagwido", "seongsandive"],
  마라톤: ["run_gujwa", "run_seogwipo", "run_jeju"],
  "카트·ATV": ["park981", "wind1947"],
  승마: ["horsepark", "sanbangride", "deureukumda", "jorangmal"],
  "실탄 사격": ["shooting"],
  민속촌: ["folkvillage", "seongeup"],
  미술관: ["jmoa", "leejungseop", "kimtschang", "bunker"],
  박물관: ["bonte", "jejumuseum", "stonepark", "haenyeo", "aerospace", "figure"],
  "헬로키티 아일랜드·스누피가든": ["hellokitty", "snoopy"],
  "꽃 축제 (봄·가을)": ["hueree", "gasiri", "hallimpark", "jeonnongro", "seongsancanola"],
  "축구 관람": ["worldcup"],
  "감귤 따기 (겨울)": ["wimi", "aewolcitrus", "pyoseoncitrus"],
};

export const TOPIC_HINTS: Record<string, string> = {
  "한라산 등반": "정상(백록담) 코스인 성판악·관음사는 미리 탐방 예약을 해야 해요.",
  올레길: "제주 본섬 21코스와 우도(1-1코스)를 그렸어요. 숫자는 코스 시작점이에요. 한 코스는 보통 15km 안팎, 4~6시간 걸어요.",
  "자전거 섬 일주": "환상자전거길: 해안을 따라 약 234km, 보통 3~4일에 나눠 달려요. 번호는 도장을 찍는 인증센터 10곳이고, 길을 따라 들르기 좋은 명소도 함께 표시했어요.",
  마라톤: "바다를 따라 달리는 대회가 해마다 열려요. 대회가 열려 온 코스 몇 곳을 표시했어요(예시). 날짜와 코스는 해마다 달라요.",
  승마: "애월 제주승마공원, 산방산 승마체험, 성산 드르쿰다, 가시리 조랑말체험공원에서 말을 탈 수 있어요.",
  "실탄 사격": "제주실탄사격장이에요. 실내라 비 오는 날에도 좋아요. 서바이벌 사격은 윈드1947 테마파크(카트·ATV)에서 즐길 수 있어요.",
  박물관: "피규어뮤지엄은 서귀포 안덕면 창천리에 있어요. 박물관은 모두 실내라 비 오는 날 좋아요.",
  "헬로키티 아일랜드·스누피가든": "헬로키티 아일랜드는 서쪽 안덕, 스누피가든은 동쪽 구좌에 있어요. 아이와 함께 가기 좋아요.",
  "꽃 축제 (봄·가을)": "봄(3~4월)엔 가시리 유채꽃길에서 유채꽃 축제와 걷기대회가, 전농로에서 벚꽃 축제가 열려요. 휴애리는 철마다 꽃이 바뀌어요: 봄 매화, 여름 수국, 가을 핑크뮬리(예시).",
  "축구 관람": "서귀포 제주월드컵경기장에서 프로축구(제주SK FC)의 홈경기가 열려요. 경기 일정은 구단 안내를 확인하세요.",
  "감귤 따기 (겨울)": "11~1월 겨울에만 해요(예시).",
};
export const TOPIC_HINT_DEFAULT = "지도에는 아직 넣지 않았어요.";

/** 지금 지도에 띄울 장소 id: 주제를 눌렀을 때만 그 주제의 장소. */
export function focusIds(topic: string | null): string[] {
  return topic ? (TOPIC_SPOTS[topic] ?? []) : [];
}

// 섬을 도는 길이 있는 주제
const TOPIC_TRAIL: Record<string, keyof typeof TRAILS> = { 올레길: "olle", "자전거 섬 일주": "bike" };

/** 지도에 그릴 길: 올레길 · 자전거 섬 일주 주제를 눌렀을 때만. */
export function trailsFor(topic: string | null): (keyof typeof TRAILS)[] {
  const k = topic ? TOPIC_TRAIL[topic] : undefined;
  return k ? [k] : [];
}

// 주제마다 숨길 큰길(일주도로는 ROADS 에 없고 따로 그려서 늘 남습니다).
// 한라산 등반은 산을 가로지르는 1100도로·5·16도로만, 올레길·자전거는 해안을 도니까 큰길을 모두 숨깁니다.
const HIDE_ROADS: Record<string, string[] | "all"> = { "한라산 등반": ["평화로", "번영로", "비자림로", "산록도로"], 올레길: "all", "자전거 섬 일주": "all" };

/** 지도에 그릴 큰길: 주제에 따라 몇 개를 숨깁니다. 이름 글자도 이 목록으로 그립니다. */
export function roadsFor<T extends { name: string }>(topic: string | null, roads: T[]): T[] {
  const hide = topic ? HIDE_ROADS[topic] : undefined;
  if (hide === "all") return [];
  return hide ? roads.filter((r) => !hide.includes(r.name)) : roads;
}

/**
 * 지도에 그릴 명소.
 * - 주제를 골랐으면 그 주제의 장소만(나머지는 지도에서 지웁니다). 단, 이미 동선에 넣은 곳은 길이 끊기지 않게 남깁니다.
 * - 평소에는 메인 명소만(숨기는 곳 extra 는 동선에 넣었을 때만).
 */
export function shownSpots(focus: string[], picked: string[]): RouteSpot[] {
  if (focus.length > 0) return ROUTE_SPOTS.filter((s) => focus.includes(s.id) || picked.includes(s.id));
  return ROUTE_SPOTS.filter((s) => !s.extra || picked.includes(s.id));
}

/** 권역을 골랐을 때 지도에서 그 권역이 어떻게 보일지: 고른 권역은 솟아오르고, 나머지는 흐리게. */
export type RegionLook = "raised" | "dim" | "normal";
export function regionLook(selected: RegionId | null, id: RegionId): RegionLook {
  if (!selected) return "normal";
  return selected === id ? "raised" : "dim";
}

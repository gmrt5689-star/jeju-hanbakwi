// 웹의 첫 화면·동선 지도 자료를 앱이 서버(api)에서 받을 수 있도록 JSON 으로 만듭니다.
// 서버는 api/data/content_home.json · content_route.json 을 그대로 내줍니다(GET /content/home · /content/route).
// 자료를 고친 뒤에는 `npm run content:export` 로 JSON 을 다시 만들고, contentExport.test.ts 가 둘이 같은지 검사합니다.
import { DIALECT_PHRASES, DIALECT_UI } from "./jejuDialect";
import { DISHES_PAGE_COPY, HOME_COPY, ROUTE_PAGE_COPY } from "./brand";
import { DISH_CATEGORIES } from "./dishCategories";
import { DISH_EXAMPLES, DISH_FAMILIES, DISH_GROUPS, DISH_UI, DISHES } from "./dishData";
import {
  EAST_BUNDLE_IDS, EAST_SPOTS, FOOD_GROUPS, FOOD_PHOTOS, FOREIGN_SHARE_2025, JEJU_REACH_2025, LANGUAGE_STORY_PHOTO,
  NEIGHBOR_HOPS, NORTH_BUNDLE_IDS, NORTH_SPOTS, REGIONS, SEOLMUNDAE_STORY, SOUTH_BUNDLE_IDS, SOUTH_SPOTS, SPICE_STORY_PHOTO,
  THAAD_DROP, TREND_PHASES, TRIP_GROUPS, VISITORS_2025, VISITOR_TREND, WEST_BUNDLE_IDS, WEST_SPOTS, type WestSpot,
  JEJU_CHARMS,
  BUDGET_TIPS,
} from "./homeData";
import { MOVE_KMH } from "./route";
import { AIRPORT, COASTLINE, FERRY, HALLASAN, MAP_BOUNDS, MAP_H, MAP_W, REGION_GLOW, REGION_SHAPE, ROADS, ROUTE_REGIONS, ROUTE_SPOTS, TRAIL, TRAILS } from "./routeData";
import { THEME_GROUPS, TOPIC_HINTS, TOPIC_SPOTS } from "./routeTheme";

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

const isRevision = (x: unknown): x is { before: string; after: string } =>
  typeof x === "object" && x !== null && !Array.isArray(x) && "before" in x && "after" in x && Object.keys(x).length === 2;

/**
 * 화면 전용 표시를 걷어 내고 앱이 쓸 값만 남깁니다.
 * - 확인 전 문구(지운 글 → 새 글)는 새 글만
 * - CSS 색(var(...)·color-mix)은 웹 전용이라 뺌(앱은 theme.dart 의 색을 씀)
 */
export function plain(value: unknown): Json {
  if (value === undefined) return null;
  if (isRevision(value)) return value.after;
  // 사진은 서버의 /photos/content/ 에 따로 둡니다(서버의 관광지 사진과 섞이지 않게).
  if (typeof value === "string" && value.startsWith("/photos/")) return value.replace("/photos/", "/photos/content/");
  if (Array.isArray(value)) {
    if (value.some(isRevision)) return value.map((v) => (isRevision(v) ? v.after : String(v))).join("");
    return value.map(plain);
  }
  if (typeof value === "object" && value !== null) {
    const out: { [k: string]: Json } = {};
    for (const [k, v] of Object.entries(value)) {
      if (v === undefined || typeof v === "function") continue; // 화면 계산용 함수는 JSON 에 못 담음
      if (typeof v === "string" && (v.includes("var(") || v.startsWith("color-mix"))) continue;
      out[k] = plain(v);
    }
    return out;
  }
  return value as Json;
}

const pick = (spots: WestSpot[], ids: string[]) => ids.map((id) => spots.find((s) => s.id === id)).filter(Boolean);

export function homeContent(): Json {
  const c = HOME_COPY;
  return plain({
    copy: c,
    regions: REGIONS,
    neighborHops: NEIGHBOR_HOPS,
    visitorTrend: VISITOR_TREND,
    trendPhases: TREND_PHASES.map(({ label, from, to }) => ({ label, from, to })),
    visitors2025: VISITORS_2025,
    foreignShare2025: FOREIGN_SHARE_2025,
    jejuReach2025: JEJU_REACH_2025,
    thaadDrop: THAAD_DROP,
    seolmundae: SEOLMUNDAE_STORY,
    // 권역 명소: 웹과 같은 순서(서 → 남 → 동 → 북)
    legend: [
      { id: "west", title: c.bundleTitle, description: c.bundleDescription, spots: pick(WEST_SPOTS, WEST_BUNDLE_IDS) },
      { id: "south", title: c.southTitle, description: c.southDescription, spots: pick(SOUTH_SPOTS, SOUTH_BUNDLE_IDS) },
      { id: "east", title: c.eastTitle, description: c.eastDescription, spots: pick(EAST_SPOTS, EAST_BUNDLE_IDS) },
      { id: "north", title: c.northTitle, description: c.northDescription, spots: pick(NORTH_SPOTS, NORTH_BUNDLE_IDS) },
    ],
    foodGroups: FOOD_GROUPS,
    foodPhotos: FOOD_PHOTOS,
    spiceStoryPhoto: SPICE_STORY_PHOTO,
    languageStoryPhoto: LANGUAGE_STORY_PHOTO,
    tripGroups: TRIP_GROUPS,
    charms: JEJU_CHARMS,
    budgetTips: BUDGET_TIPS,
  });
}

export function routeContent(): Json {
  return plain({
    copy: ROUTE_PAGE_COPY,
    bounds: MAP_BOUNDS,
    coastline: COASTLINE,
    hallasan: HALLASAN,
    regions: ROUTE_REGIONS,
    // 권역 색을 칠할 중심·크기·이름 자리(크기는 mapSize 기준 픽셀). 색 값은 화면 쪽 디자인 토큰에서 정합니다.
    regionGlow: REGION_GLOW,
    regionShape: REGION_SHAPE,
    mapSize: { w: MAP_W, h: MAP_H },
    roads: ROADS,
    trails: TRAILS,
    airport: AIRPORT,
    ferry: FERRY,
    hikeTrail: TRAIL,
    spots: ROUTE_SPOTS,
    moveKmh: MOVE_KMH,
    themeGroups: THEME_GROUPS,
    topicSpots: TOPIC_SPOTS,
    topicHints: TOPIC_HINTS,
  });
}

/**
 * 음식 찾기(웹 /dishes) 자료. 묶음(생선·매운 …)의 고르는 규칙(match 함수)은 JSON 에 못 담으므로
 * 그 묶음에 드는 요리 id(dishIds)를 미리 계산해 담습니다.
 */
export function dishesContent(): Json {
  return plain({
    copy: DISHES_PAGE_COPY,
    ui: DISH_UI,
    examples: DISH_EXAMPLES,
    groups: DISH_GROUPS,
    families: DISH_FAMILIES,
    dishes: DISHES,
    // 음식 찾기 첫 화면의 제주 사투리 예시(고른 나라 말로 뜻)
    dialect: { ui: DIALECT_UI, phrases: DIALECT_PHRASES },
    categories: DISH_CATEGORIES.map(({ match, ...c }) => ({ ...c, dishIds: DISHES.filter(match).map((d) => d.id) })),
  });
}

/** 자료에 나오는 사진 주소(/photos/content/...) 모두. 웹의 /photos/... 를 서버로 복사할 목록입니다. */
export function photoPaths(json: Json): string[] {
  const out = new Set<string>();
  const walk = (v: Json) => {
    if (typeof v === "string" && v.startsWith("/photos/content/")) out.add(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(json);
  return [...out].sort();
}

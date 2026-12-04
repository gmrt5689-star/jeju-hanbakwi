// 동선 짜기 화면의 언어(한국어·영어). 외국인 손님이 가장 많이 쓸 화면이라 영어부터 넣었습니다.
// 화면 문구는 ROUTE_PAGE_COPY(한국어)와 같은 모양의 ROUTE_COPY_EN 을 쓰고,
// 데이터에 들어 있는 한국어 이름(주제·길·도로·코스 지점…)은 EN 표에서 영어를 찾아 바꿉니다.
// 관광지 이름은 QR 안내의 PLACE_NAMES 영어를 그대로 써서, QR 화면과 이름이 같게 맞춥니다.
import { ROUTE_PAGE_COPY } from "./brand";
import { TRIP_GROUPS } from "./homeData";
import { CROWD_LABEL } from "./openStatus";
import { PLACE_NAMES, PLACE_UI } from "./placeI18n";
import { AIRPORT, FERRY, RING_ROAD_NAME, ROADS, ROUTE_REGIONS, ROUTE_SPOTS, SPOT_SCHEDULES, TRAILS } from "./routeData";
import { TOPIC_HINT_DEFAULT, TOPIC_HINTS } from "./routeTheme";
import { ROUTE_COPY_EN, ROUTE_EN } from "./routeI18nEn";

export type RouteLang = "ko" | "en";

/** 기본은 한국어. 주소의 ?lang=en|ko 가 먼저이고, 없으면 휴대폰 언어가 한국어가 아닐 때만 영어로 바꿉니다. */
export function pickRouteLang(search: string, langs: readonly string[]): RouteLang {
  const q = new URLSearchParams(search).get("lang");
  if (q === "ko" || q === "en") return q;
  const first = langs[0]?.toLowerCase();
  return !first || first.startsWith("ko") ? "ko" : "en";
}

export const routeCopy = (lang: RouteLang): typeof ROUTE_PAGE_COPY => (lang === "en" ? ROUTE_COPY_EN : ROUTE_PAGE_COPY);

/** 데이터 속 한국어 이름을 고른 언어로. 영어가 없으면 한국어 그대로(화면이 비지 않게). */
export const tr = (ko: string, lang: RouteLang): string => (lang === "ko" ? ko : ROUTE_EN[ko] ?? ko);

export const spotName = (id: string, ko: string, lang: RouteLang): string =>
  lang === "ko" ? ko : PLACE_NAMES[id]?.en ?? ROUTE_EN[ko] ?? ko;

export const crowdLabel = (level: number, lang: RouteLang): string =>
  lang === "ko" ? CROWD_LABEL[level] : PLACE_UI.en.crowdLevels[level];

/** "약 1시간 5분" / "about 1 h 5 min" */
export function aboutMinutes(min: number, lang: RouteLang): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (lang === "en") return `about ${h ? `${h} h ` : ""}${m} min`;
  return `약 ${h ? `${h}시간 ` : ""}${m}분`;
}

/** 길 안내 칸 이름: 올레는 "1코스"/"Course 1", 자전거는 "1→2" 그대로. */
export const courseLabel = (label: string, lang: RouteLang): string => (lang === "en" ? label.replace(/^(.+)코스$/, "Course $1") : label);

/** 시간 범위: "4~5시간" / "4–5 h" */
export const hoursRange = ([lo, hi]: [number, number], lang: RouteLang): string =>
  lang === "en" ? (lo === hi ? `${lo} h` : `${lo}–${hi} h`) : lo === hi ? `${lo}시간` : `${lo}~${hi}시간`;

/** 화면에 보이는 데이터 속 한국어 이름 전부(관광지 이름 제외). 영어 표가 빠짐없는지 테스트에서 씁니다. */
export function routeDisplayStrings(): string[] {
  const out = new Set<string>();
  for (const g of TRIP_GROUPS) {
    out.add(g.title);
    for (const it of g.items) {
      out.add(it.name);
      if (it.badge) out.add(it.badge);
    }
  }
  Object.values(TOPIC_HINTS).forEach((h) => out.add(h));
  out.add(TOPIC_HINT_DEFAULT);
  ROUTE_REGIONS.forEach((r) => out.add(r.name));
  ROADS.forEach((r) => out.add(r.name));
  out.add(RING_ROAD_NAME);
  out.add(AIRPORT.name);
  out.add(FERRY.port.name);
  for (const t of Object.values(TRAILS)) {
    out.add(t.name);
    out.add(t.legsNote);
    t.marks.forEach((m) => out.add(m.name));
    if (t.loopLabel) out.add(t.loopLabel.name);
  }
  Object.values(SPOT_SCHEDULES).forEach((s) => s.note && out.add(s.note));
  ROUTE_SPOTS.filter((s) => !PLACE_NAMES[s.id]).forEach((s) => out.add(s.name));
  out.add("QR 길 안내 보기 · 5개 언어");
  out.add("QR 안내 보기");
  return [...out];
}

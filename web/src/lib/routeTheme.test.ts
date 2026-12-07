import { describe, expect, it } from "vitest";
import { MAP_BOUNDS, ROADS, ROUTE_SPOTS, TRAILS } from "./routeData";
import { focusIds, moveOf, regionLook, roadsFor, shownSpots, THEME_GROUPS, TOPIC_SPOTS, trailsFor } from "./routeTheme";

const has = (list: { id: string }[], id: string) => list.some((s) => s.id === id);

describe("취향으로 찾기", () => {
  it("주제 이름은 홈의 묶음에 있고, 장소 id 는 모두 있는 명소다", () => {
    const names = THEME_GROUPS.flatMap((g) => g.items.map((i) => i.name));
    for (const [topic, ids] of Object.entries(TOPIC_SPOTS)) {
      expect(names, topic).toContain(topic);
      for (const id of ids) expect(ROUTE_SPOTS.some((s) => s.id === id), id).toBe(true);
    }
  });

  it("네 묶음 모두 지도에 장소가 뜨는 주제가 하나 이상 있다", () => {
    expect(THEME_GROUPS.map((g) => g.title)).toEqual(["걷기·하이킹·자전거", "액티비티·관람", "전시·테마파크", "계절별 즐길 거리"]);
    for (const g of THEME_GROUPS) expect(g.items.some((i) => focusIds(i.name).length > 0), g.title).toBe(true);
  });

  it("주제를 눌렀을 때만 그 주제의 장소를 띄운다", () => {
    expect(focusIds("한라산 등반")).toEqual(["baengnokdam", "hallasan", "gwaneumsa"]);
    expect(focusIds(null)).toEqual([]);
  });

  it("평소엔 메인 명소만, 주제를 누르거나 동선에 넣으면 숨긴 곳도 보인다", () => {
    expect(has(shownSpots([], []), "beophwan")).toBe(false);
    expect(has(shownSpots([], []), "seongsan")).toBe(true);
    expect(has(shownSpots(focusIds("스쿠버다이빙"), []), "beophwan")).toBe(true);
    expect(has(shownSpots([], ["beophwan"]), "beophwan")).toBe(true);
  });

  it("주제를 고르면 그 주제 장소만 남기고 나머지는 지운다(동선에 넣은 곳은 남김)", () => {
    const hall = shownSpots(focusIds("한라산 등반"), []);
    expect(hall.map((s) => s.id).sort()).toEqual(["baengnokdam", "gwaneumsa", "hallasan"]);
    expect(has(shownSpots(focusIds("한라산 등반"), ["seongsan"]), "seongsan")).toBe(true);
  });
});

describe("올레길 · 자전거길", () => {
  it("올레는 본섬 21코스 + 우도 1-1, 자전거는 인증센터 10곳이고 모두 지도 안", () => {
    expect(TRAILS.olle.marks.map((m) => m.label)).toEqual(Array.from({ length: 21 }, (_, i) => String(i + 1)));
    expect(TRAILS.olle.loopLabel?.label).toBe("1-1");
    expect(TRAILS.bike.marks).toHaveLength(10);
    // 구간 길이·시간: 점마다 한 구간(n코스 = n번 점에서 다음 점까지), 자전거길은 합이 234km
    expect(TRAILS.olle.legs).toHaveLength(21);
    expect(TRAILS.bike.legs).toHaveLength(10);
    expect(TRAILS.bike.legs.reduce((s, l) => s + l.km, 0)).toBe(234);
    expect(TRAILS.olle.legs.every((l) => l.km > 0 && l.hours[0] <= l.hours[1])).toBe(true);
    for (const m of [...TRAILS.olle.marks, ...TRAILS.bike.marks]) {
      expect(m.lat >= MAP_BOUNDS.minLat && m.lat <= MAP_BOUNDS.maxLat && m.lng >= MAP_BOUNDS.minLng && m.lng <= MAP_BOUNDS.maxLng, m.name).toBe(true);
    }
  });

  it("올레길 · 자전거 주제를 눌렀을 때만 그 길 하나를 그린다", () => {
    expect(trailsFor("올레길")).toEqual(["olle"]);
    expect(trailsFor("자전거 섬 일주")).toEqual(["bike"]);
    expect(trailsFor("한라산 등반")).toEqual([]);
    expect(trailsFor(null)).toEqual([]);
  });
});

describe("주제에 맞는 이동 수단", () => {
  it("올레길은 걷기, 자전거 섬 일주는 자전거, 나머지는 차", () => {
    expect(moveOf("올레길")).toBe("walk");
    expect(moveOf("자전거 섬 일주")).toBe("bike");
    expect(moveOf("한라산 등반")).toBe("car");
    expect(moveOf(null)).toBe("car");
  });
});

describe("권역 띄우기", () => {
  it("고른 권역은 솟아오르고 나머지는 흐리게, 안 골랐으면 그대로", () => {
    expect(regionLook("west", "west")).toBe("raised");
    expect(regionLook("west", "east")).toBe("dim");
    expect(regionLook(null, "east")).toBe("normal");
  });
});

describe("주제별 큰길", () => {
  const names = (topic: string | null) => roadsFor(topic, ROADS).map((r) => r.name);
  it("평소와 다른 주제는 큰길 6개 그대로", () => {
    expect(names(null)).toHaveLength(6);
    expect(names("승마")).toHaveLength(6);
  });
  it("한라산 등반은 평화로·번영로·비자림로를 숨기고 1100도로·5·16도로만", () => {
    expect(names("한라산 등반").sort()).toEqual(["1100도로", "5·16도로"].sort());
  });
  it("올레길·자전거 섬 일주는 큰길을 모두 숨김(일주도로만 남음)", () => {
    expect(names("올레길")).toEqual([]);
    expect(names("자전거 섬 일주")).toEqual([]);
  });
});

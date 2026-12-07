import { describe, expect, it } from "vitest";
import { holdRatio, hoursText, legCaption, parseStamps, shortPlace, STAMP_HOLD_MS, stampCells, stampPath, stampProgress, toggleStamp } from "./trailStamps";

describe("도장 칸", () => {
  it("올레는 21코스(339.3km) + 우도 1-1(13.2km) = 352.5km(공식 거리)", () => {
    const cells = stampCells("olle");
    expect(cells).toHaveLength(22);
    expect(cells[0]).toMatchObject({ id: "1", label: "1코스", from: "시흥초등학교", to: "광치기해변", km: 15.1 });
    expect(cells[20]).toMatchObject({ id: "21", to: "시흥초등학교" });
    expect(cells[21]).toMatchObject({ id: "1-1", km: 13.2 });
    expect(stampProgress(cells.slice(0, 21), []).totalKm).toBe(339.3);
    expect(stampProgress(cells, []).totalKm).toBe(352.5);
  });

  it("자전거는 인증센터 사이 10구간, 마지막은 ⑩→①", () => {
    const cells = stampCells("bike");
    expect(cells).toHaveLength(10);
    expect(cells[9]).toMatchObject({ id: "⑩", label: "⑩→①", to: "용두암" });
  });
});

describe("진행 계산", () => {
  const cells = stampCells("olle");

  it("아무것도 안 찍으면 0%, 남은 거리 = 전체", () => {
    const p = stampProgress(cells, []);
    expect(p).toMatchObject({ count: 0, total: 22, doneKm: 0, leftKm: 352.5, percent: 0, doneHours: [0, 0] });
  });

  it("순서와 상관없이 찍은 칸만 더한다", () => {
    const p = stampProgress(cells, ["21", "1-1", "1"]);
    expect(p.count).toBe(3);
    expect(p.doneKm).toBe(39.6); // 11.3 + 13.2 + 15.1
    expect(p.leftKm).toBe(312.9);
    expect(p.percent).toBe(11);
    expect(p.doneHours).toEqual([11, 14]);
  });

  it("다 찍으면 100%, 남은 시간 0", () => {
    const p = stampProgress(cells, cells.map((c) => c.id));
    expect(p).toMatchObject({ count: 22, percent: 100, leftKm: 0, leftHours: [0, 0] });
  });

  it("모르는 id 는 세지 않는다", () => {
    expect(stampProgress(cells, ["99"]).count).toBe(0);
  });
});

describe("찍기 · 지우기 · 저장", () => {
  it("한 번 누르면 찍고, 다시 누르면 지운다", () => {
    expect(toggleStamp([], "3")).toEqual(["3"]);
    expect(toggleStamp(["3", "5"], "3")).toEqual(["5"]);
  });

  it("시간 범위 글자", () => {
    expect(hoursText([4, 5])).toBe("4~5시간");
    expect(hoursText([1.4, 1.4])).toBe("1.4시간");
  });

  it("저장된 글자가 깨졌거나 모르는 칸이면 버린다", () => {
    const cells = stampCells("bike");
    expect(parseStamps(null, cells)).toEqual([]);
    expect(parseStamps("{oops", cells)).toEqual([]);
    expect(parseStamps('{"a":1}', cells)).toEqual([]);
    expect(parseStamps('["①","①","x",3,"⑤"]', cells)).toEqual(["①", "⑤"]);
  });
});

describe("꾹 눌러 찍기", () => {
  it("누른 시간만큼 0→1 로 차고, 넘치면 1", () => {
    expect(STAMP_HOLD_MS).toBe(1200);
    expect(holdRatio(0)).toBe(0);
    expect(holdRatio(600)).toBe(0.5);
    expect(holdRatio(5000)).toBe(1);
    expect(holdRatio(-10)).toBe(0);
  });

  it("칠할 선: 그 도장 → 다음 도장, 마지막은 처음으로, 우도는 고리", () => {
    expect(stampPath("olle", "1").map((p) => p.lat)).toEqual([33.481, 33.4513]);
    expect(stampPath("bike", "⑩")[1]).toMatchObject({ lat: 33.5163 }); // ⑩ → ① 용두암
    expect(stampPath("olle", "1-1")).toHaveLength(13);
    expect(stampPath("olle", "99")).toEqual([]);
  });
});

describe("코스 난이도(제주올레 공식 ★)", () => {
  it("올레 칸마다 1~3, 3·9코스는 어려움, 6·21코스는 쉬움 / 자전거는 남쪽만 보통·어려움(대략값)", () => {
    const olle = stampCells("olle");
    expect(olle.every((c) => c.level && c.level >= 1 && c.level <= 3)).toBe(true);
    const lv = (id: string) => olle.find((c) => c.id === id)?.level;
    expect([lv("3"), lv("9")]).toEqual([3, 3]);
    expect([lv("6"), lv("21")]).toEqual([1, 1]);
    expect(lv("1-1")).toBe(2);
    const bike = stampCells("bike");
    expect(bike.every((c) => c.level && c.level >= 1 && c.level <= 3)).toBe(true);
    expect(bike.find((c) => c.id === "④")?.level).toBe(3); // 송악산 → 법환(중문 언덕)
    expect(bike.filter((c) => c.level === 2).map((c) => c.id)).toEqual(["⑤", "⑥"]);
  });
});

describe("지도 글씨(출발→도착 줄임말)", () => {
  it("한국어는 앞 3글자, 괄호 안은 뺌", () => {
    expect(shortPlace("시흥초등학교", "ko")).toBe("시흥초");
    expect(shortPlace("다락쉼터(애월)", "ko")).toBe("다락쉼");
    expect(legCaption("시흥초등학교", "광치기해변", "ko")).toBe("시흥초→광치기");
  });
  it("영어는 첫 낱말, 출발=도착(우도 1-1)이면 하나만", () => {
    expect(legCaption("Siheung Elementary School", "Gwangchigi Beach", "en")).toBe("Siheung→Gwangchigi");
    expect(legCaption("우도", "우도", "ko")).toBe("우도");
  });
  it("올레 21코스까지 모든 칸에 글씨가 만들어진다", () => {
    for (const c of stampCells("olle")) expect(legCaption(c.from, c.to, "ko").length).toBeGreaterThan(0);
  });
});

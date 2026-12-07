import { describe, expect, it } from "vitest";
import { crowdShape, hoursOf, isDayOff, statusAt, type Schedule } from "./openStatus";

// 2026-12-07 은 월요일(첫째 월요일), 2026-12-14 는 둘째 월요일
const at = (d: string, hm: string) => new Date(`${d}T${hm}:00`);
const museum: Schedule = { open: "09:00", lastEntry: "17:00", closedNth: { nth: 1, weekday: 1 }, crowd: crowdShape("attraction") };

describe("휴무일", () => {
  it("매월 첫째 월요일만 쉬고, 둘째 월요일은 연다", () => {
    expect(isDayOff(museum, at("2026-12-07", "10:00"))).toBe(true);
    expect(isDayOff(museum, at("2026-12-14", "10:00"))).toBe(false);
  });

  it("매주 쉬는 요일", () => {
    expect(isDayOff({ crowd: [], closedWeekdays: [3] }, at("2026-12-09", "10:00"))).toBe(true); // 수요일
  });
});

describe("입장 상태", () => {
  it("열기 전 · 입장 가능 · 곧 마감 · 입장 마감", () => {
    const d = "2026-12-14";
    expect(statusAt(museum, at(d, "08:30")).state).toBe("before");
    expect(statusAt(museum, at(d, "12:00")).state).toBe("open");
    expect(statusAt(museum, at(d, "16:45")).state).toBe("closing");
    expect(statusAt(museum, at(d, "17:10")).state).toBe("after");
  });

  it("휴무일엔 시간과 상관없이 휴무", () => {
    expect(statusAt(museum, at("2026-12-07", "12:00")).state).toBe("dayoff");
  });

  it("언제든 가는 곳은 늘 열려 있고, 붐빔만 바뀐다", () => {
    const beach: Schedule = { always: true, crowd: crowdShape("beach") };
    expect(statusAt(beach, at("2026-12-07", "03:00")).state).toBe("open");
    expect(statusAt(beach, at("2026-12-07", "14:00")).crowd).toBe(2);
    expect(statusAt(beach, at("2026-12-07", "08:00")).crowd).toBe(0);
  });

  it("들어갈 수 없을 때는 붐빔을 보여 주지 않는다", () => {
    expect(statusAt(museum, at("2026-12-14", "20:00")).crowd).toBeNull();
  });
});

describe("붐빔 모양", () => {
  it("하루 24시간, 0~3 사이", () => {
    for (const k of ["attraction", "beach", "sunrise"] as const) {
      const c = crowdShape(k);
      expect(c).toHaveLength(24);
      expect(c.every((x) => x >= 0 && x <= 3)).toBe(true);
    }
  });
});

describe("동절기·하절기 입산 시간", () => {
  const halla: Schedule = { open: "05:00", lastEntry: "12:30", winter: { lastEntry: "11:30" }, crowd: crowdShape("attraction") };
  it("하절기(7월) 12:00 에는 입산할 수 있다", () => {
    expect(statusAt(halla, new Date("2026-07-15T12:00:00")).state).toBe("closing");
  });
  it("동절기(12월) 12:00 에는 이미 마감이다", () => {
    expect(statusAt(halla, new Date("2026-12-15T12:00:00")).state).toBe("after");
  });
  it("경계: 3월은 동절기, 4월은 하절기", () => {
    expect(hoursOf(halla, new Date("2026-03-31T10:00:00")).lastEntry).toBe("11:30");
    expect(hoursOf(halla, new Date("2026-04-01T10:00:00")).lastEntry).toBe("12:30");
  });
});

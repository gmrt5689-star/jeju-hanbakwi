import { describe, expect, it } from "vitest";
import { MENU_LANGS } from "./menuData";
import { statusAt } from "./openStatus";
import { PLACE_NAMES, PLACE_NOTES, PLACE_UI, statusText } from "./placeI18n";
import { ROUTE_SPOTS, SPOT_SCHEDULES } from "./routeData";

describe("QR 관광지 안내 문구", () => {
  it("모든 명소 이름과 안내 문구가 다섯 언어로 있다", () => {
    for (const lang of MENU_LANGS) {
      for (const s of ROUTE_SPOTS) expect(PLACE_NAMES[s.id]?.[lang], `${s.id} ${lang}`).toBeTruthy();
      for (const n of Object.values(PLACE_NOTES)) expect(n[lang]).toBeTruthy();
      expect(PLACE_UI[lang].crowdLevels).toHaveLength(4);
    }
  });

  it("상태를 그 언어로 옮긴다", () => {
    const sc = SPOT_SCHEDULES.bijarim;
    const early = statusAt(sc, new Date("2026-12-14T08:00:00"));
    expect(statusText(early, sc, "en")).toBe("Opens at 09:00");
    expect(statusText(early, sc, "ja")).toBe("09:00に開きます");
    const day = statusAt(SPOT_SCHEDULES.manjanggul, new Date("2026-12-02T12:00:00")); // 첫째 수요일
    expect(statusText(day, SPOT_SCHEDULES.manjanggul, "zh-Hant")).toBe("今天休息");
  });

  it("휴무 규칙을 그 언어로 적는다", () => {
    expect(PLACE_UI.ko.dayoffRule(1, 3)).toBe("매월 첫째 수요일 휴무");
    expect(PLACE_UI.en.dayoffRule(1, 1)).toBe("Closed on the 1st Monday of each month");
    expect(PLACE_UI.zh.dayoffRule(1, 3)).toBe("每月第1个星期三休息");
  });
});

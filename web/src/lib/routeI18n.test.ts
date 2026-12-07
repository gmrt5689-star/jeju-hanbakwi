// 동선 짜기 영어: 언어 고르기, 시간 표기, 영어 표가 빠짐없는지 확인합니다.
import { describe, expect, it } from "vitest";
import { aboutMinutes, courseLabel, hoursRange, pickRouteLang, routeCopy, routeDisplayStrings, spotName, tr } from "./routeI18n";
import { ROUTE_EN } from "./routeI18nEn";

describe("동선 짜기 언어", () => {
  it("기본은 한국어, 주소의 ?lang 이 먼저, 휴대폰 언어가 한국어가 아니면 영어", () => {
    expect(pickRouteLang("?lang=en", ["ko-KR"])).toBe("en");
    expect(pickRouteLang("?lang=ko", ["en-US"])).toBe("ko");
    expect(pickRouteLang("", ["ko-KR", "en"])).toBe("ko");
    expect(pickRouteLang("", ["ja-JP"])).toBe("en");
    expect(pickRouteLang("", [])).toBe("ko"); // 언어 정보가 없으면 기본은 한국어
  });
  it("시간·코스 표기", () => {
    expect(aboutMinutes(65, "ko")).toBe("약 1시간 5분");
    expect(aboutMinutes(40, "en")).toBe("about 40 min");
    expect(aboutMinutes(125, "en")).toBe("about 2 h 5 min");
    expect(hoursRange([4, 5], "en")).toBe("4–5 h");
    expect(courseLabel("1-1코스", "en")).toBe("Course 1-1");
    expect(courseLabel("1→2", "en")).toBe("1→2");
  });
  it("화면에 보이는 한국어 이름은 모두 영어가 있다", () => {
    expect(routeDisplayStrings().filter((k) => !ROUTE_EN[k])).toEqual([]);
  });
  it("관광지 이름은 QR 안내와 같은 영어, 한국어 화면은 그대로", () => {
    expect(spotName("udo", "우도", "en")).toBe("Udo Island");
    expect(spotName("udo", "우도", "ko")).toBe("우도");
    expect(tr("없는 말", "en")).toBe("없는 말");
  });
  it("도장판을 다 채웠을 때 보이는 축하 문구가 두 언어·두 길 모두 있다", () => {
    for (const lang of ["ko", "en"] as const) {
      const c = routeCopy(lang).stamps;
      expect(c.congrats).toBeTruthy();
      expect(c.completeBody.olle).toBeTruthy();
      expect(c.completeBody.bike).toBeTruthy();
    }
    expect(routeCopy("ko").stamps.congrats).toBe("축하합니다!");
  });
});

import { describe, expect, it } from "vitest";
import { areaOf, creditLabel } from "./regionArea";

describe("areaOf", () => {
  it("네 권역을 DB 의 지역 이름으로 바꾼다", () => {
    expect(areaOf("east")).toBe("동부");
    expect(areaOf("west")).toBe("서부");
    expect(areaOf("south")).toBe("서귀포시");
    expect(areaOf("north")).toBe("제주시");
  });
});

describe("creditLabel", () => {
  it("CC0·퍼블릭 도메인은 저작권 없음이라고 덧붙인다", () => {
    expect(creditLabel("Hong Da Hyeon · CC0")).toBe("Hong Da Hyeon · CC0 (저작권 없음)");
    expect(creditLabel("Abasaa · Public domain")).toBe("Abasaa · Public domain (저작권 없음)");
  });

  it("그 밖의 라이선스는 그대로 둔다", () => {
    expect(creditLabel("Sgroey · CC BY-SA 4.0")).toBe("Sgroey · CC BY-SA 4.0");
  });

  it("출처가 없으면 빈 글자", () => {
    expect(creditLabel(null)).toBe("");
  });
});

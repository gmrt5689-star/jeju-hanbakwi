import { describe, expect, it } from "vitest";
import { formatMinutes } from "./travelTime";

describe("formatMinutes", () => {
  it("1시간이 안 되면 분만 적는다", () => {
    expect(formatMinutes(50)).toBe("약 50분");
  });

  it("딱 맞는 시간이면 분을 적지 않는다", () => {
    expect(formatMinutes(60)).toBe("약 1시간");
    expect(formatMinutes(120)).toBe("약 2시간");
  });

  it("시간과 분을 함께 적는다", () => {
    expect(formatMinutes(100)).toBe("약 1시간 40분");
  });

  it("소수는 반올림한다", () => {
    expect(formatMinutes(59.6)).toBe("약 1시간");
  });

  it("0 이하나 숫자가 아니면 빈 글자를 돌려준다", () => {
    expect(formatMinutes(0)).toBe("");
    expect(formatMinutes(-5)).toBe("");
    expect(formatMinutes(Number.NaN)).toBe("");
  });
});

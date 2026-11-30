import { describe, expect, it } from "vitest";
import { changePercent, conicGradient, sumPercent, toPercents } from "./chart";

describe("toPercents", () => {
  it("전체 대비 비율을 소수 첫째 자리로 돌려준다", () => {
    expect(toPercents([1162, 224])).toEqual([83.8, 16.2]);
  });

  it("합이 0 이면 모두 0", () => {
    expect(toPercents([0, 0])).toEqual([0, 0]);
  });

  it("음수는 0 으로 본다", () => {
    expect(toPercents([-5, 10])).toEqual([0, 100]);
  });
});

describe("conicGradient", () => {
  it("조각이 이어지는 구간을 만든다", () => {
    expect(
      conicGradient([
        { label: "가", value: 3, color: "red" },
        { label: "나", value: 1, color: "blue" },
      ]),
    ).toBe("conic-gradient(red 0% 75%, blue 75% 100%)");
  });

  it("합이 0 이면 회색 원 하나", () => {
    expect(conicGradient([])).toBe("conic-gradient(var(--color-line) 0% 100%)");
  });
});

describe("changePercent", () => {
  it("사드 전후 감소율", () => {
    expect(changePercent(360, 123)).toBe(-66);
  });

  it("늘어난 경우", () => {
    expect(changePercent(100, 150)).toBe(50);
  });

  it("전 값이 0 이면 0", () => {
    expect(changePercent(0, 10)).toBe(0);
  });
});

describe("sumPercent", () => {
  it("조건에 맞는 비율만 더한다", () => {
    const items = [
      { percent: 70.2, group: "chinese" },
      { percent: 10.4, group: "chinese" },
      { percent: 2.2, group: "chinese" },
      { percent: 2.5, group: "western" },
    ];
    expect(sumPercent(items, (i) => i.group === "chinese")).toBe(82.8);
  });
});

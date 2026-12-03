import { describe, expect, it } from "vitest";
import { JEJU_REACH_2025 } from "./homeData";
import { barHeights, changePercent, conicGradient, phaseOf, sharePercent, stackedBarHeights, sumPercent, toPercents } from "./chart";

describe("stackedBarHeights", () => {
  it("합계가 가장 큰 칸을 100 으로 맞추고, 칸 안 조각도 같은 기준을 쓴다", () => {
    expect(stackedBarHeights([[750, 250], [500, 0]])).toEqual([[75, 25], [50, 0]]);
  });

  it("모두 0 이면 0", () => {
    expect(stackedBarHeights([[0, 0]])).toEqual([[0, 0]]);
  });
});

describe("barHeights", () => {
  it("가장 큰 값을 100 으로 맞춘다", () => {
    expect(barHeights([1380, 690])).toEqual([100, 50]);
  });

  it("빈 목록이나 모두 0 이면 0", () => {
    expect(barHeights([])).toEqual([]);
    expect(barHeights([0, 0])).toEqual([0, 0]);
  });
});

describe("phaseOf", () => {
  const phases = [
    { label: "성장", from: 2011, to: 2019 },
    { label: "코로나", from: 2020, to: 2021 },
  ];

  it("구간의 처음과 끝 년도도 포함한다", () => {
    expect(phaseOf(2011, phases)?.label).toBe("성장");
    expect(phaseOf(2019, phases)?.label).toBe("성장");
    expect(phaseOf(2020, phases)?.label).toBe("코로나");
  });

  it("어느 구간에도 없으면 undefined", () => {
    expect(phaseOf(2030, phases)).toBeUndefined();
  });
});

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

describe("sharePercent", () => {
  it("일부/전체 비율을 소수 첫째 자리로", () => {
    expect(sharePercent(5.5, 148)).toBe(3.7);
    expect(sharePercent(158.8, 548)).toBe(29);
    expect(sharePercent(1, 0)).toBe(0);
  });

  it("제주까지 온 비율: 직항 있는 나라가 직항 없던 나라보다 높다", () => {
    const pct = (l: string) => {
      const r = JEJU_REACH_2025.find((x) => x.label === l)!;
      return sharePercent(r.jeju, r.korea);
    };
    expect(pct("미국")).toBe(3.7);
    expect(pct("일본")).toBe(2.2);
    const direct = JEJU_REACH_2025.filter((r) => r.direct).map((r) => sharePercent(r.jeju, r.korea));
    const none = JEJU_REACH_2025.filter((r) => !r.direct).map((r) => sharePercent(r.jeju, r.korea));
    expect(Math.min(...direct)).toBeGreaterThan(Math.max(...none));
  });
});

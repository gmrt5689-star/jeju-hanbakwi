// 네 가지 매력 구역: 발표에서 말하는 네 테마가 빠짐없이, 한 번씩만 있는지 확인합니다.
import { describe, expect, it } from "vitest";
import { BUDGET_TIPS, JEJU_CHARMS } from "./homeData";

describe("제주의 네 가지 매력", () => {
  it("네 테마가 한 번씩 있고 예시가 있다", () => {
    expect(JEJU_CHARMS.map((c) => c.id)).toEqual(["seasons", "volcano", "ocean", "culture"]);
    for (const c of JEJU_CHARMS) expect(c.examples.length).toBeGreaterThan(0);
  });
  it("알뜰 여행 팁에 우도 렌터카 대신 다니는 법이 있다", () => {
    expect(BUDGET_TIPS.some((t) => t.includes("우도"))).toBe(true);
  });
});

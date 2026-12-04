import { describe, expect, it } from "vitest";
import { qrSheetItems, qrSvgPath } from "./qrSheet";

describe("QR 인쇄 모음", () => {
  it("길 안내 3개가 먼저, 언어 없이 주소를 만든다", () => {
    const items = qrSheetItems("http://x.test/");
    expect(items.slice(0, 3).map((i) => i.url)).toEqual(["http://x.test/trail/hallasan", "http://x.test/trail/olle", "http://x.test/trail/bike"]);
    expect(items.some((i) => i.url === "http://x.test/place/udo")).toBe(true);
    expect(items.every((i) => !i.url.includes("lang="))).toBe(true);
  });
  it("QR 경로는 정사각 크기와 검은 칸을 가진다", () => {
    const { size, d } = qrSvgPath("http://x.test/trail/olle");
    expect(size).toBeGreaterThanOrEqual(21);
    expect(d.startsWith("M0 0h1")).toBe(true); // 왼쪽 위 위치 찾기 무늬
  });
  it("카드마다 알아볼 그림이 있다(사진 또는 권역 색 + 그림 문자)", () => {
    const items = qrSheetItems("http://x.test");
    expect(items.every((i) => i.emoji && i.color)).toBe(true);
    expect(items.find((i) => i.id === "place-udo")?.photo).toBeTruthy(); // 성산·우도 소개 사진을 같이 씀
  });
  it("성산일출봉과 우도, 길 안내 카드는 서로 다른 사진을 쓴다", () => {
    const items = qrSheetItems("http://x.test");
    const photo = (id: string) => items.find((i) => i.id === id)?.photo?.src;
    expect(photo("place-seongsan")).not.toBe(photo("place-udo"));
    expect(items.slice(0, 3).every((i) => i.photo)).toBe(true);
    expect(items.find((i) => i.id === "trail-bike")?.sidePhoto).toBeTruthy(); // 자전거: 길 + 풍경 반반
  });
});

import { describe, expect, it } from "vitest";
import { DISHES } from "./dishData";
import { MENU_ITEMS, MENU_LANGS } from "./menuData";
import { clampSpice, isMild, SPICE_MAX, SPICE_UI, spiceLabel } from "./spice";

describe("맵기", () => {
  it("단계를 그 언어의 말로 바꾼다", () => {
    expect(spiceLabel(0, "ko")).toBe("안 매워요");
    expect(spiceLabel(3, "en")).toBe("Hot");
    expect(spiceLabel(4, "zh")).toBe("火鸡面级别的辣");
  });

  it("범위를 벗어난 값은 0~4 로 맞춘다", () => {
    expect(clampSpice(-2)).toBe(0);
    expect(clampSpice(9)).toBe(SPICE_MAX);
    expect(clampSpice(Number.NaN)).toBe(0);
    expect(spiceLabel(99, "ja")).toBe("ブルダック級の辛さ");
  });

  it("살짝 매움까지만 순한 것", () => {
    expect(isMild(0)).toBe(true);
    expect(isMild(1)).toBe(true);
    expect(isMild(2)).toBe(false);
  });

  it("네 언어 모두 단계 이름과 안내가 있다", () => {
    for (const lang of MENU_LANGS) {
      for (let l = 0; l <= SPICE_MAX; l++) expect(spiceLabel(l, lang)).toBeTruthy();
      expect(SPICE_UI[lang].note).toBeTruthy();
    }
  });

  it("불닭볶음면(4)보다 매운 제주 음식은 없다고 보고, 지금 데이터는 모두 3 이하", () => {
    for (const x of [...MENU_ITEMS, ...DISHES]) expect(x.spice, x.id).toBeLessThanOrEqual(3);
  });

  it("모든 메뉴와 음식에 0~4 맵기가 적혀 있다", () => {
    for (const x of [...MENU_ITEMS, ...DISHES]) {
      expect(Number.isInteger(x.spice), x.id).toBe(true);
      expect(clampSpice(x.spice), x.id).toBe(x.spice);
    }
  });
});

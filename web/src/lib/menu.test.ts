import { describe, expect, it } from "vitest";
import { conflictsOf, formatPrice, isEdible, sortEdibleFirst, toggle } from "./menu";
import { MENU_ITEMS, MENU_LANGS, MENU_UI, ALLERGENS, ALLERGEN_LABEL, type MenuItem } from "./menuData";

const item = (id: string, allergens: MenuItem["allergens"], vegan = false, spice = 0): MenuItem => ({
  id,
  name: { ko: id, en: id, ja: id, zh: id, "zh-Hant": id },
  desc: { ko: "", en: "", ja: "", zh: "", "zh-Hant": "" },
  price: 1000,
  allergens,
  vegan,
  spice,
  emoji: "🍽",
});

describe("메뉴 거르기", () => {
  const pork = item("pork", ["pork", "wheat"]);
  const veg = item("veg", ["soy"], true);

  it("고른 재료 중 들어 있는 것만 돌려준다", () => {
    expect(conflictsOf(pork, ["pork", "fish"])).toEqual(["pork"]);
    expect(conflictsOf(veg, [])).toEqual([]);
  });

  it("고른 재료가 있거나, 비건만 보기인데 비건이 아니면 먹을 수 없다", () => {
    expect(isEdible(pork, [], false)).toBe(true);
    expect(isEdible(pork, ["wheat"], false)).toBe(false);
    expect(isEdible(pork, [], true)).toBe(false);
    expect(isEdible(veg, [], true)).toBe(true);
  });

  it("순한 것만 보기면 살짝 매움까지만 먹을 수 있다", () => {
    expect(isEdible(item("mild", [], false, 1), [], false, true)).toBe(true);
    expect(isEdible(item("hot", [], false, 3), [], false, true)).toBe(false);
    expect(isEdible(item("hot", [], false, 3), [], false, false)).toBe(true);
  });

  it("먹을 수 있는 메뉴를 앞으로, 원래 순서는 지킨다", () => {
    expect(sortEdibleFirst([pork, veg], ["pork"], false).map((i) => i.id)).toEqual(["veg", "pork"]);
    expect(sortEdibleFirst([pork, veg], [], false).map((i) => i.id)).toEqual(["pork", "veg"]);
  });

  it("칩을 누르면 넣고, 다시 누르면 뺀다", () => {
    expect(toggle(["pork"], "fish")).toEqual(["pork", "fish"]);
    expect(toggle(["pork", "fish"], "pork")).toEqual(["fish"]);
  });
});

describe("가격 표시", () => {
  it("한국어는 원, 다른 언어는 ₩", () => {
    expect(formatPrice(10000, "ko")).toBe("10,000원");
    expect(formatPrice(35000, "en")).toBe("₩35,000");
  });
});

describe("메뉴 데이터", () => {
  it("모든 메뉴·재료·화면 문구가 네 언어로 빠짐없이 있다", () => {
    for (const lang of MENU_LANGS) {
      for (const m of MENU_ITEMS) {
        expect(m.name[lang], `${m.id} ${lang}`).toBeTruthy();
        expect(m.desc[lang], `${m.id} ${lang}`).toBeTruthy();
      }
      for (const a of ALLERGENS) expect(ALLERGEN_LABEL[a][lang]).toBeTruthy();
      expect(MENU_UI[lang].shop).toBeTruthy();
    }
  });

  it("비건 메뉴에는 고기·생선·해산물이 없다", () => {
    const animal = ["pork", "crustacean", "mollusc", "fish"];
    for (const m of MENU_ITEMS.filter((i) => i.vegan)) {
      expect(m.allergens.some((a) => animal.includes(a)), m.id).toBe(false);
    }
  });
});

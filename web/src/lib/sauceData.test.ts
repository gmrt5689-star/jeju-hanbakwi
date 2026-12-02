import { describe, expect, it } from "vitest";
import { DISHES } from "./dishData";
import { MENU_ITEMS, MENU_LANGS } from "./menuData";
import { SAUCE_UI, SAUCES, saucesOf } from "./sauceData";
import { clampSpice } from "./spice";

describe("추천 소스", () => {
  it("요리에 적힌 소스는 모두 소스 목록에 있다", () => {
    const ids = new Set(SAUCES.map((s) => s.id));
    for (const x of [...MENU_ITEMS, ...DISHES]) for (const id of x.sauces ?? []) expect(ids.has(id), `${x.id} → ${id}`).toBe(true);
  });

  it("없는 id 는 건너뛰고, 순서는 적힌 대로", () => {
    expect(saucesOf(["meljeot", "nope", "ssamjang"]).map((s) => s.id)).toEqual(["meljeot", "ssamjang"]);
    expect(saucesOf(undefined)).toEqual([]);
  });

  it("모든 소스가 네 언어 이름·설명과 0~4 맵기를 가진다", () => {
    for (const lang of MENU_LANGS) {
      expect(SAUCE_UI[lang]).toBeTruthy();
      for (const s of SAUCES) {
        expect(s.name[lang], `${s.id} ${lang}`).toBeTruthy();
        expect(s.desc[lang], `${s.id} ${lang}`).toBeTruthy();
      }
    }
    for (const s of SAUCES) expect(clampSpice(s.spice)).toBe(s.spice);
  });

  it("흑돼지에는 멜젓이 곁들여진다", () => {
    expect(DISHES.find((d) => d.id === "black-pork")?.sauces).toContain("meljeot");
  });
});

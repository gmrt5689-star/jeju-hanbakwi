import { describe, expect, it } from "vitest";
import { DISH_FAMILIES, DISHES } from "./dishData";
import { bySection, detectLang, dishesIn, familiesIn, normalize, searchDishes } from "./dishSearch";
import { MENU_LANGS } from "./menuData";

const ids = (query: string) => searchDishes(query).groups.flatMap((g) => g.dishes.map((d) => d.id));

describe("언어 알아내기", () => {
  it("한글·가나·영문은 글자 모양으로", () => {
    expect(detectLang("갈치")).toBe("ko");
    expect(detectLang("タチウオ")).toBe("ja");
    expect(detectLang("hairtail")).toBe("en");
  });

  it("한자만 있으면 더 많이 걸리는 쪽 (같으면 중국어)", () => {
    expect(detectLang("带鱼")).toBe("zh");
    expect(detectLang("鲍鱼")).toBe("zh");
    expect(detectLang("黒豚")).toBe("ja");
    expect(detectLang("鮑魚")).toBe("zh-Hant"); // 대만·홍콩 번체
  });
});

describe("검색", () => {
  it("재료를 치면 갈래가 나뉘어 그 재료의 요리가 모두 나온다", () => {
    const { groups } = searchDishes("갈치");
    expect(groups[0].family.id).toBe("galchi");
    expect(groups[0].wholeFamily).toBe(true);
    expect(groups[0].dishes.map((d) => d.id)).toEqual(["galchi-gui", "galchi-jorim", "galchi-guk"]);
  });

  it("어느 나라 말로 쳐도 같은 요리가 나온다", () => {
    const korean = ids("갈치");
    for (const q of ["hairtail", "タチウオ", "带鱼", "帶魚", "cutlassfish"]) expect(ids(q), q).toEqual(korean);
  });

  it("요리 이름 일부만 치면 그 요리만, 갈래 아래에 나온다", () => {
    const { groups } = searchDishes("갈치조");
    expect(groups).toHaveLength(1);
    expect(groups[0].wholeFamily).toBe(false);
    expect(groups[0].dishes.map((d) => d.id)).toEqual(["galchi-jorim"]);
  });

  it("이름이 들어간 긴 말을 쳐도 찾는다", () => {
    expect(ids("갈치요리")).toContain("galchi-gui");
  });

  it("다른 표기로도 찾는다 (흑돼지, 해녀)", () => {
    expect(ids("흑돼지")).toContain("black-pork");
    expect(ids("haenyeo")).toContain("seafood-platter");
  });

  it("빈칸이면 결과 없음, 없는 말이면 빈 목록", () => {
    expect(searchDishes("   ").groups).toEqual([]);
    expect(searchDishes("pizza").groups).toEqual([]);
  });

  it("띄어쓰기·대소문자는 상관없다", () => {
    expect(normalize("Black Pork")).toBe("blackpork");
    expect(ids("BLACKPORK")).toContain("black-pork");
  });
});

describe("음식 사전 데이터", () => {
  it("모든 갈래와 요리가 네 언어 이름을 빠짐없이 가진다", () => {
    for (const lang of MENU_LANGS) {
      for (const f of DISH_FAMILIES) expect(f.name[lang], `${f.id} ${lang}`).toBeTruthy();
      for (const d of DISHES) {
        expect(d.name[lang], `${d.id} ${lang}`).toBeTruthy();
        expect(d.desc[lang], `${d.id} ${lang}`).toBeTruthy();
      }
    }
  });

  it("모든 요리는 있는 갈래에 속하고, id 가 겹치지 않는다", () => {
    const families = new Set(DISH_FAMILIES.map((f) => f.id));
    for (const d of DISHES) expect(families.has(d.family), d.id).toBe(true);
    expect(new Set(DISHES.map((d) => d.id)).size).toBe(DISHES.length);
  });
});

describe("대분류(육·해·공) → 재료 → 요리", () => {
  it("검색 결과를 육 → 해 → 공 순서로 묶는다", () => {
    const sections = bySection(searchDishes("haenyeo").groups);
    expect(sections.map((s) => s.group.id)).toEqual(["sea"]);
    const mixed = bySection(searchDishes("noodle").groups);
    expect(mixed.map((s) => s.group.id)).toEqual(["land", "sea", "air"]); // 고기국수 · 해물라면 · 꿩메밀국수
  });

  it("둘러보기: 대분류 → 재료 → 요리로 내려간다", () => {
    expect(familiesIn("air").map((f) => f.id)).toEqual(["chicken", "pheasant", "duck"]);
    expect(familiesIn("sea").map((f) => f.id)).toContain("galchi");
    expect(dishesIn("galchi").map((d) => d.id)).toEqual(["galchi-gui", "galchi-jorim", "galchi-guk"]);
  });

  it("모든 재료가 육·해·공 중 하나에 속한다", () => {
    for (const f of DISH_FAMILIES) expect(["land", "sea", "air"], f.id).toContain(f.group);
  });
});

import { describe, expect, it } from "vitest";
import { DISH_CATEGORIES } from "./dishCategories";
import { DISH_FAMILIES, DISHES } from "./dishData";
import { bySection, detectLang, dishesIn, familiesIn, findCategory, normalize, searchDishes } from "./dishSearch";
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
    expect(groups[0].dishes.map((d) => d.id)).toEqual(["galchi-jorim"]);
  });

  it("고등어를 치면 고등어 요리가 모두 나온다", () => {
    expect(ids("mackerel")).toEqual(["mackerel-gui", "mackerel-hoe"]);
  });

  it("어느 나라 말로 쳐도 같은 요리가 나온다", () => {
    const korean = ids("갈치");
    for (const q of ["hairtail", "タチウオ", "带鱼", "帶魚", "cutlassfish"]) expect(ids(q), q).toEqual(korean);
  });

  it("요리 이름 일부만 치면 그 요리만, 갈래 아래에 나온다", () => {
    const { groups } = searchDishes("고등어구");
    expect(groups).toHaveLength(1);
    expect(groups[0].wholeFamily).toBe(false);
    expect(groups[0].dishes.map((d) => d.id)).toEqual(["mackerel-gui"]);
  });

  it("이름이 들어간 긴 말을 쳐도 찾는다", () => {
    expect(ids("갈치요리")).toContain("galchi-jorim");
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

  it("모든 재료에 요리가 하나 이상 있다 (빈 재료가 남지 않게)", () => {
    for (const f of DISH_FAMILIES) expect(DISHES.some((d) => d.family === f.id), f.id).toBe(true);
  });

  it("사진이 있는 요리는 출처도 찾을 수 있다", () => {
    for (const d of DISHES.filter((x) => x.photo?.startsWith("/photos/dish-"))) expect(d.photoCredit, d.id).toBeTruthy();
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
    expect(mixed.map((s) => s.group.id)).toEqual(["land", "sea"]); // 고기국수 · 해물라면
  });

  it("둘러보기: 대분류 → 재료 → 요리로 내려간다", () => {
    expect(familiesIn("air").map((f) => f.id)).toEqual(["chicken", "pheasant"]);
    expect(familiesIn("sea").map((f) => f.id)).toContain("galchi");
    expect(dishesIn("mackerel").map((d) => d.id)).toEqual(["mackerel-gui", "mackerel-hoe"]);
  });

  it("모든 재료가 육·해·공 중 하나에 속한다", () => {
    for (const f of DISH_FAMILIES) expect(["land", "sea", "air"], f.id).toContain(f.group);
  });
});

describe("비슷한 말로 찾기", () => {
  it("생선이라고 치면 어느 나라 말이든 생선 요리가 모두 나온다", () => {
    const fish = ["galchi-jorim", "mackerel-gui", "mackerel-hoe"];
    for (const q of ["생선", "물고기", "fish", "魚", "鱼"]) expect(ids(q).sort(), q).toEqual([...fish].sort());
    expect(searchDishes("fish").category?.id).toBe("fish");
  });

  it("국수는 국물이 아니라 국수 묶음으로, 국은 국물 묶음으로", () => {
    expect(findCategory("국수")?.id).toBe("noodle");
    expect(findCategory("국")?.id).toBe("soup");
  });

  it("안 매운 것을 치면 매운 요리가 섞이지 않는다", () => {
    expect(findCategory("안매운")?.id).toBe("mild");
    expect(findCategory("안 매운 요리")?.id).toBe("mild");
    for (const g of searchDishes("not spicy").groups) for (const d of g.dishes) expect(d.spice, d.id).toBe(0);
    for (const g of searchDishes("spicy").groups) for (const d of g.dishes) expect(d.spice, d.id).toBeGreaterThanOrEqual(2);
  });

  it("고기를 치면 이름에 고기가 들어간 요리와 고기 요리가 함께 나온다", () => {
    const got = ids("고기");
    expect(got).toEqual(expect.arrayContaining(["gogi-guksu", "dombe-gogi", "black-pork", "chicken", "haejangguk"]));
    expect(got).not.toContain("mackerel-gui");
  });

  it("묶음에 없는 말은 묶음으로 찾지 않는다", () => {
    expect(findCategory("pizza")).toBeNull();
  });
});

describe("맛으로 찾기", () => {
  it("원하는 맛을 어느 나라 말로 쳐도 그 맛의 요리가 나온다", () => {
    for (const q of ["달콤한", "sweet", "甘い", "甜"]) expect(ids(q).sort(), q).toEqual(["chicken", "omegi-tteok"]);
    for (const q of ["고소한", "nutty", "香ばしい"]) expect(ids(q), q).toContain("jeonbok-juk");
  });

  it("'달콤한 음식' 처럼 말을 붙여도 찾는다", () => {
    expect(findCategory("달콤한 음식")?.id).toBe("sweet");
    expect(findCategory("담백한거")?.id).toBe("light");
  });

  it("시원한(개운한) 맛은 '시원한 맛' 표시가 붙은 국물 요리", () => {
    for (const g of searchDishes("개운한").groups) for (const d of g.dishes) expect(d.siwon, d.id).toBe(true);
  });

  it("둘러보기 버튼의 이름표(각 언어)로도 찾는다", () => {
    expect(findCategory("Nutty & savory")?.id).toBe("savory");
    expect(findCategory("もちもち")?.id).toBe("chewy");
  });

  it("맛 묶음은 모두 요리가 하나 이상 있다", () => {
    for (const c of DISH_CATEGORIES) expect(DISHES.some((d) => c.match(d)), c.id).toBe(true);
  });
});

describe("일본어를 가나로 쳐도 찾는다(한자로 바꾸기 전)", () => {
  const n = (q: string) => searchDishes(q).groups.reduce((a, g) => a + g.dishes.length, 0);
  it.each([["あまい", "甘い"], ["えび", "エビ"], ["かいせん", "海鮮"], ["からい", "辛い"], ["ぶた", "豚"], ["くろぶた", "黒豚"], ["らーめん", "ラーメン"], ["さしみ", "刺身"]])(
    "%s 는 %s 와 같은 결과",
    (kana, kanji) => {
      expect(n(kana)).toBeGreaterThan(0);
      expect(n(kana)).toBe(n(kanji));
    },
  );
});

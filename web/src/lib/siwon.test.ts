import { describe, expect, it } from "vitest";
import { DISHES } from "./dishData";
import { MENU_LANGS } from "./menuData";
import { SIWON_UI } from "./siwon";

describe("시원하다 번역", () => {
  it("네 언어 모두 표시·제목·풀이가 있다", () => {
    for (const lang of MENU_LANGS) {
      expect(SIWON_UI[lang].tag).toBeTruthy();
      expect(SIWON_UI[lang].title).toBeTruthy();
      expect(SIWON_UI[lang].note).toBeTruthy();
    }
  });

  it("외국어 풀이에는 '차갑지 않다(뜨겁게 나온다)' 는 말이 꼭 들어간다", () => {
    expect(SIWON_UI.en.note).toMatch(/served hot/);
    expect(SIWON_UI.ja.note).toMatch(/熱々/);
    expect(SIWON_UI.zh.note).toMatch(/热的/);
  });

  it("시원한 맛 요리는 국물 요리들이고, 해장국과 해물뚝배기가 들어 있다", () => {
    const ids = DISHES.filter((d) => d.siwon).map((d) => d.id);
    expect(ids).toEqual(expect.arrayContaining(["haejangguk", "haemul-ttukbaegi"]));
  });
});

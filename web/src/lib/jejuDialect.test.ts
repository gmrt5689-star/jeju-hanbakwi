import { describe, expect, it } from "vitest";
import { DIALECT_PHRASES, DIALECT_UI } from "./jejuDialect";

describe("제주 사투리 예시", () => {
  it("다섯 언어 모두 제목·안내와 말마다 뜻이 있다", () => {
    const langs = Object.keys(DIALECT_UI);
    expect(langs).toEqual(["ko", "en", "ja", "zh", "zh-Hant"]);
    for (const p of DIALECT_PHRASES) {
      for (const l of langs) expect(p.meaning[l as keyof typeof p.meaning]).toBeTruthy();
      expect(p.roman).toMatch(/^[A-Za-z -]+$/);
    }
  });
});

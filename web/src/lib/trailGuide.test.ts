import { describe, expect, it } from "vitest";
import { MENU_LANGS } from "./menuData";
import { browserLang, TOPIC_GUIDE, TRAIL_GUIDE_KEYS, TRAIL_GUIDE_UI, TRAIL_GUIDES } from "./trailGuide";

describe("휴대폰 언어 → 화면 언어", () => {
  it("한·영·일, 중국어는 지역 따라 간체/번체, 모르면 영어", () => {
    expect(browserLang(["ko-KR"])).toBe("ko");
    expect(browserLang(["ja"])).toBe("ja");
    expect(browserLang(["en-US", "ko"])).toBe("en");
    expect(browserLang(["zh-CN"])).toBe("zh");
    expect(browserLang(["zh-TW"])).toBe("zh-Hant");
    expect(browserLang(["zh-Hant-HK"])).toBe("zh-Hant");
    expect(browserLang(["fr-FR", "ja-JP"])).toBe("ja"); // 앞의 모르는 언어는 건너뜀
    expect(browserLang(["de"])).toBe("en");
    expect(browserLang([])).toBe("en");
  });
});

describe("길 안내 문구", () => {
  it("세 길 모두 다섯 언어가 비지 않았고, 동선 주제 이름과 이어진다", () => {
    for (const k of TRAIL_GUIDE_KEYS) {
      const g = TRAIL_GUIDES[k];
      for (const l of MENU_LANGS) {
        for (const text of [g.title, g.summary, g.safety.title, g.safety.body, ...g.tips]) expect(text[l].trim()).not.toBe("");
        expect(TRAIL_GUIDE_UI[l].badge).not.toBe("");
      }
    }
    expect(Object.values(TOPIC_GUIDE).sort()).toEqual([...TRAIL_GUIDE_KEYS].sort());
    expect(TRAIL_GUIDES.olle.safety.tel).toBe("+82-64-762-2190");
  });
});

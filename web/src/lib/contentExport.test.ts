// 서버가 내주는 JSON(api/data)이 웹 자료와 같은지 검사합니다. 다르면 `npm run content:export` 로 다시 만드세요.
// CONTENT_EXPORT=1 로 실행하면 JSON 을 새로 쓰고 사진도 api/static/photos 로 복사합니다(package.json 의 content:export).
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dishesContent, homeContent, photoPaths, plain, routeContent } from "./contentExport";

const API = join(__dirname, "..", "..", "..", "api");
const FILES = {
  home: join(API, "data", "content_home.json"),
  route: join(API, "data", "content_route.json"),
  dishes: join(API, "data", "content_dishes.json"),
};
const WEB_PHOTOS = join(__dirname, "..", "..", "public");
const API_PHOTOS = join(API, "static");

if (process.env.CONTENT_EXPORT === "1") {
  for (const [name, build] of [["home", homeContent], ["route", routeContent], ["dishes", dishesContent]] as const) {
    const json = build();
    writeFileSync(FILES[name], JSON.stringify(json, null, 1) + "\n", "utf-8");
    mkdirSync(join(API_PHOTOS, "photos", "content"), { recursive: true });
    for (const p of photoPaths(json)) copyFileSync(join(WEB_PHOTOS, p.replace("/photos/content/", "/photos/")), join(API_PHOTOS, p));
  }
}

describe("contentExport", () => {
  it("확인 전 문구는 새 글만, CSS 색은 빼고 남긴다", () => {
    expect(plain({ a: { before: "옛", after: "새" }, b: ["앞 ", { before: "x", after: "y" }], color: "var(--c)", list: ["가", "나"], src: "/photos/a.jpg" })).toEqual({
      a: "새",
      b: "앞 y",
      list: ["가", "나"],
      src: "/photos/content/a.jpg",
    });
  });

  it("서버의 JSON 이 웹 자료와 같다", () => {
    expect(JSON.parse(readFileSync(FILES.home, "utf-8"))).toEqual(homeContent());
    expect(JSON.parse(readFileSync(FILES.route, "utf-8"))).toEqual(routeContent());
    expect(JSON.parse(readFileSync(FILES.dishes, "utf-8"))).toEqual(dishesContent());
  });

  it("음식 묶음은 규칙 대신 요리 id 를 담는다", () => {
    const json = dishesContent() as { categories: { id: string; dishIds: string[] }[] };
    expect(json.categories.find((c) => c.id === "fish")?.dishIds).toContain("galchi-jorim");
  });

  it("자료에 나오는 사진이 서버에도 있다", () => {
    const missing = [...photoPaths(homeContent()), ...photoPaths(routeContent()), ...photoPaths(dishesContent())].filter((p) => !existsSync(join(API_PHOTOS, p)));
    expect(missing).toEqual([]);
  });
});

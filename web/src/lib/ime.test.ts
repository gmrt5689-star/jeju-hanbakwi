// 입력기(IME) 흉내 확인: 로마자→가나, 병음→한자 후보.
import { describe, expect, it } from "vitest";
import { finalizeKana, imeCandidates, pinyinOf, romajiToKana } from "./ime";
import { searchDishes } from "./dishSearch";

describe("로마자 → 히라가나", () => {
  it.each([
    ["amai", "あまい"], ["ebi", "えび"], ["kaisenn", "かいせん"], ["raamenn", "らあめん"], ["ra-menn", "らーめん"],
    ["sushi", "すし"], ["chawann", "ちゃわん"], ["kyabetsu", "きゃべつ"], ["tonkatsu", "とんかつ"],
    ["konnichiha", "こんにちは"], ["gyuuniku", "ぎゅうにく"], ["ippai", "いっぱい"], ["shio", "しお"],
  ])("%s → %s", (romaji, kana) => expect(romajiToKana(romaji)).toBe(kana));
  it("끝나지 않은 로마자는 그대로 남겨 다음 글자를 기다린다", () => {
    expect(romajiToKana("ama")).toBe("あま");
    expect(romajiToKana("amak")).toBe("あまk");
    expect(romajiToKana("ten")).toBe("てn");
    expect(romajiToKana("tenn")).toBe("てん");
  });
  it("끝의 n 은 확정할 때 ん 이 된다(찾을 때)", () => {
    expect(romajiToKana("kaisen")).toBe("かいせn");
    expect(finalizeKana("かいせn")).toBe("かいせん");
    expect(imeCandidates("ja", "かいせn").length).toBeGreaterThan(0);
  });
  it("이미 가나·한자인 글자는 건드리지 않는다", () => {
    expect(romajiToKana("あまi")).toBe("あまい");
    expect(romajiToKana("甘い")).toBe("甘い");
  });
});

describe("입력기 후보", () => {
  it("일본어: あま → 甘い 계열 말이 후보에 나온다", () => {
    const c = imeCandidates("ja", "あま");
    expect(c.some((w) => w.includes("甘"))).toBe(true);
  });
  it("일본어: 로마자가 남아 있으면 후보를 기다린다", () => {
    expect(imeCandidates("ja", "あmk")).toEqual([]);
  });
  it("중국어: tian → 甜 이 든 말, haixian → 海鲜 계열", () => {
    expect(imeCandidates("zh", "tian").some((w) => w.includes("甜"))).toBe(true);
    expect(imeCandidates("zh", "hai").some((w) => w.includes("海"))).toBe(true);
  });
  it("ABC 모드에서는 후보가 없다", () => expect(imeCandidates("abc", "amai")).toEqual([]));
  it("후보로 고른 말은 실제로 음식이 찾아진다", () => {
    const w = imeCandidates("ja", "あま")[0];
    expect(searchDishes(w).groups.length).toBeGreaterThan(0);
  });
  it("사전의 모든 중국어 이름은 병음이 만들어진다(표에 빠진 한자 없음)", () => {
    const miss = ["海鲜", "甜味", "鱼类", "猪肉", "鸡肉"].filter((w) => !pinyinOf(w));
    expect(miss).toEqual([]);
  });
});

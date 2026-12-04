// 맵기 표시. 컵라면 뚜껑의 1~8 숫자 눈금은 맵기가 아니라 "나트륨 함량" 이라, 외국인이 맵기로 잘못 읽기 쉽습니다.
// 그래서 숫자 눈금 대신 고추 개수(0~4)와 말로 된 단계를 함께 보여 줍니다.
// 기준은 세계적으로 잘 알려진 불닭볶음면(오리지널): 고추 4개 = 불닭볶음면만큼. "한국 사람 입맛 기준" 보다 외국인이 바로 감을 잡습니다.
import type { MenuLang } from "./menuData";

export const SPICE_MAX = 4;
/** "순한 것만 보기" 에서 허용하는 가장 높은 단계(살짝 매움까지). */
export const MILD_MAX = 1;

const LABELS: Record<MenuLang, string[]> = {
  ko: ["안 매워요", "살짝 매워요", "매콤해요", "많이 매워요", "불닭볶음면만큼 매워요"],
  en: ["Not spicy", "Mild", "Medium", "Hot", "Buldak-level hot"],
  ja: ["辛くない", "ほんのり辛い", "中辛", "かなり辛い", "ブルダック級の辛さ"],
  zh: ["不辣", "微辣", "中辣", "很辣", "火鸡面级别的辣"],
  "zh-Hant": ["不辣", "微辣", "中辣", "很辣", "火雞麵級別的辣"],
};

export const SPICE_UI: Record<MenuLang, { title: string; note: string; mildOnly: string }> = {
  ko: {
    title: "맵기",
    note: "고추 개수가 맵기예요. 불닭볶음면을 기준으로, 🌶️ 4개가 불닭볶음면 수준이에요. 매운 음식이 처음이면 1개 이하를 추천해요.",
    mildOnly: "순한 것만 보기",
  },
  en: {
    title: "Spiciness",
    note: "Peppers show how spicy a dish is. 4 peppers = as hot as Buldak (Samyang fire noodles). New to spicy food? Start with 1 pepper or fewer.",
    mildOnly: "Mild only",
  },
  ja: {
    title: "辛さ",
    note: "唐辛子の数が辛さです。🌶️4つ＝ブルダック炒め麺と同じくらいの辛さ。辛いものに慣れていない方は1つ以下がおすすめです。",
    mildOnly: "辛さ控えめのみ",
  },
  zh: {
    title: "辣度",
    note: "辣椒数量代表辣度，4个辣椒＝和火鸡面一样辣。如果不太能吃辣，建议选择1个辣椒以下的菜。",
    mildOnly: "只看不辣·微辣",
  },
  "zh-Hant": {
    title: "辣度",
    note: "辣椒數量代表辣度，4個辣椒＝和火雞麵一樣辣。如果不太能吃辣，建議選擇1個辣椒以下的菜。",
    mildOnly: "只看不辣·微辣",
  },
};

/** 0~4 로 맞춥니다(잘못된 값이 들어와도 화면이 깨지지 않게). */
export function clampSpice(level: number): number {
  if (!Number.isFinite(level)) return 0;
  return Math.min(SPICE_MAX, Math.max(0, Math.round(level)));
}

/** 단계를 그 언어의 말로. 예) 3, "en" → "Spicy" */
export function spiceLabel(level: number, lang: MenuLang): string {
  return LABELS[lang][clampSpice(level)];
}

/** 순한 것만 보기에 들어가는지. */
export function isMild(level: number): boolean {
  return clampSpice(level) <= MILD_MAX;
}

// 제주 사투리 예시: 음식 찾기 첫 화면에서 "고른 나라 말로 뜻이 나온다" 를 보여 주는 카드.
// 가게·간판에서 자주 보이는 말 두 개만. 사투리 글자는 그대로 두고, 읽는 법(roman)과 뜻을 그 나라 말로 붙입니다.
import type { MenuLang } from "./menuData";

export const DIALECT_UI: Record<MenuLang, { title: string; note: string }> = {
  ko: { title: "제주 사투리", note: "가게나 간판에서 이런 말을 보면, 뜻을 이렇게 풀어 드려요. (번역예시)" },
  en: { title: "Jeju dialect", note: "See these words on a shop sign? Here's what they mean." },
  ja: { title: "済州の方言", note: "お店や看板でこんな言葉を見かけたら、意味はこちらです。" },
  zh: { title: "济州方言", note: "在店铺或招牌上看到这些话时，意思是这样的。" },
  "zh-Hant": { title: "濟州方言", note: "在店鋪或招牌上看到這些話時，意思是這樣的。" },
};

export const DIALECT_PHRASES: { ko: string; roman: string; meaning: Record<MenuLang, string> }[] = [
  {
    ko: "혼저옵서예",
    roman: "Honjeo-opseoye",
    meaning: { ko: "어서 오세요", en: "Welcome, come on in!", ja: "ようこそ、いらっしゃいませ", zh: "欢迎光临", "zh-Hant": "歡迎光臨" },
  },
  {
    ko: "폭삭 속았수다",
    roman: "Poksak sogatsuda",
    meaning: { ko: "정말 수고 많으셨어요", en: "Thank you for all your hard work", ja: "本当にお疲れさまでした", zh: "您真是辛苦了", "zh-Hant": "您真是辛苦了" },
  },
];

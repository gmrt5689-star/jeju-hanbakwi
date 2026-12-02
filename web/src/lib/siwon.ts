// "시원하다" 번역. 한국 사람은 뜨거운 국물이나 얼큰한 음식을 먹고, 목욕탕 뜨거운 물에 들어가서도 "시원하다" 고 합니다.
// 차갑다는 뜻이 아니라 속이 확 풀리고 개운한 느낌인데, 글자 그대로("cool") 옮기면 외국인은 "찬 음식" 으로 오해합니다.
// 그래서 나라마다 가장 가까운 느낌의 말로 옮깁니다.
// - 영어: 딱 맞는 단어가 없어 "ahh, that hits the spot" 하는 상황으로 풀어 줍니다.
// - 일본어: 비슷한 말이 있습니다(五臓六腑に染み渡る・スッキリ). 목욕 뒤 "気持ちいい" 와 같은 느낌.
// - 중국어: "通体舒畅·爽快" (땀을 쭉 빼고 난 뒤의 개운함)에 가깝습니다.
import type { MenuLang } from "./menuData";

export const SIWON_UI: Record<MenuLang, { tag: string; title: string; note: string }> = {
  ko: {
    tag: "시원한 맛",
    title: "‘시원하다’는 차갑다는 뜻만이 아니에요",
    note: "뜨거운 국물이나 얼큰한 음식을 먹고, 목욕탕 뜨거운 물에 들어가서도 ‘시원하다’고 해요. 속이 확 풀리고 개운한 느낌이에요.",
  },
  en: {
    tag: "“Siwon-hae” · soul-soothing",
    title: "“Siwon-hada” doesn't mean cold",
    note: "Koreans say “siwon-hae!” (literally “cool”) after a steaming soup, a spicy stew, or even a hot bath. It's that “ahh, that hits the spot” feeling — warm, cleansing, everything loosens up. The soup itself is served hot.",
  },
  ja: {
    tag: "「シウォネ」· 染み渡る味",
    title: "「シウォナダ」は冷たいという意味ではありません",
    note: "韓国では熱いスープやピリ辛の鍋を食べたとき、熱いお風呂に入ったときにも「シウォネ（涼しい）」と言います。五臓六腑に染み渡って、スッキリする感じです。料理自体は熱々で出てきます。",
  },
  zh: {
    tag: "“시원해” · 通体舒畅",
    title: "“시원하다”不是“凉”的意思",
    note: "韩国人喝热汤、吃辣炖菜，甚至泡热水澡时都会说“시원하다”（字面意思是“凉快”）。指的是浑身通透、舒畅爽快的感觉，就像出了一身汗后的痛快。菜本身是热的。",
  },
  "zh-Hant": {
    tag: "“시원해” · 通體舒暢",
    title: "“시원하다”不是“涼”的意思",
    note: "韓國人喝熱湯、吃辣燉菜，甚至泡熱水澡時都會說“시원하다”（字面意思是“涼快”）。指的是渾身通透、舒暢爽快的感覺，就像出了一身汗後的痛快。菜本身是熱的。",
  },
};

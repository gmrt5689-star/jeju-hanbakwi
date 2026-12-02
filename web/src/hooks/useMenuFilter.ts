"use client";

// 메뉴 화면의 상태: 고른 언어, 빼고 싶은 재료, 비건만 보기, 순한 것만 보기.
// 언어는 주소(?lang=en)로도 받을 수 있게 해서, 나라별로 다른 QR 을 붙여도 같은 화면을 씁니다.
import { useMemo, useState } from "react";
import { sortEdibleFirst, toggle } from "@/lib/menu";
import { MENU_ITEMS, MENU_LANGS, type Allergen, type MenuLang } from "@/lib/menuData";

export function useMenuFilter(initialLang?: string | null) {
  const start = MENU_LANGS.includes(initialLang as MenuLang) ? (initialLang as MenuLang) : "en";
  const [lang, setLang] = useState<MenuLang>(start);
  const [excluded, setExcluded] = useState<Allergen[]>([]);
  const [veganOnly, setVeganOnly] = useState(false);
  const [mildOnly, setMildOnly] = useState(false);

  const items = useMemo(() => sortEdibleFirst(MENU_ITEMS, excluded, veganOnly, mildOnly), [excluded, veganOnly, mildOnly]);

  return {
    lang,
    setLang,
    excluded,
    toggleAllergen: (a: Allergen) => setExcluded((prev) => toggle(prev, a)),
    veganOnly,
    toggleVegan: () => setVeganOnly((v) => !v),
    mildOnly,
    toggleMild: () => setMildOnly((v) => !v),
    items,
  };
}

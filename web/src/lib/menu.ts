// 메뉴 화면의 계산(화면 없이 테스트하는 순수 함수).
import type { Allergen, MenuItem, MenuLang } from "./menuData";
import { isMild } from "./spice";

/** 이 메뉴에 들어 있는, 손님이 빼고 싶다고 고른 재료들. 없으면 빈 목록. */
export function conflictsOf(item: MenuItem, excluded: readonly Allergen[]): Allergen[] {
  return item.allergens.filter((a) => excluded.includes(a));
}

/** 손님이 먹을 수 있는 메뉴인지: 고른 재료가 없고, 비건만 보기라면 비건, 순한 것만 보기라면 살짝 매움까지. */
export function isEdible(item: MenuItem, excluded: readonly Allergen[], veganOnly: boolean, mildOnly = false): boolean {
  if (veganOnly && !item.vegan) return false;
  if (mildOnly && !isMild(item.spice)) return false;
  return conflictsOf(item, excluded).length === 0;
}

/** 먹을 수 있는 메뉴를 앞으로, 나머지는 원래 순서대로 뒤로 보냅니다. (목록에서 사라지게 하지 않고 흐리게 두기 위해) */
export function sortEdibleFirst(
  items: readonly MenuItem[],
  excluded: readonly Allergen[],
  veganOnly: boolean,
  mildOnly = false,
): MenuItem[] {
  const ok = items.filter((i) => isEdible(i, excluded, veganOnly, mildOnly));
  const no = items.filter((i) => !isEdible(i, excluded, veganOnly, mildOnly));
  return [...ok, ...no];
}

/** 가격 표시: 한국어는 "10,000원", 다른 언어는 "₩10,000". */
export function formatPrice(won: number, lang: MenuLang): string {
  const n = won.toLocaleString("en-US");
  return lang === "ko" ? `${n}원` : `₩${n}`;
}

/** 목록에서 하나를 넣거나 뺍니다. (칩을 누를 때) */
export function toggle<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

"use client";

// 음식 찾기 화면의 상태.
// - 검색: 검색어를 주소(?q=)와 맞춰 두어, 결과를 링크나 QR 로 그대로 나눌 수 있게 합니다. 치는 즉시 다시 계산합니다.
// - 둘러보기: 검색어가 없을 때 대분류(육·해·공) → 재료 → 요리 순서로 한 단계씩 내려갑니다.
// - 언어: 검색할 때는 검색어에서 알아낸 언어, 둘러볼 때는 손님이 고른 언어로 보여 줍니다.
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { DishGroupId } from "@/lib/dishData";
import { searchDishes } from "@/lib/dishSearch";
import { finalizeKana, imeCandidates, romajiToKana, type ImeMode } from "@/lib/ime";
import type { MenuLang } from "@/lib/menuData";

export function useDishSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [browseLang, setBrowseLang] = useState<MenuLang>("en");
  const [groupId, setGroupId] = useState<DishGroupId | null>(null);
  const [familyId, setFamilyId] = useState<string | null>(null);

  // 입력기(IME) 흉내: 일본어(あ)는 로마자를 가나로 바꾸고, 중국어(中)는 병음으로 한자 후보를 보여 줍니다.
  const [imeMode, setImeMode] = useState<ImeMode>("abc");
  const candidates = useMemo(() => imeCandidates(imeMode, query), [imeMode, query]);
  // 중국어는 병음을 치는 동안 첫 후보를 미리 보여 줍니다(입력기에서 첫 후보가 먼저 뜨듯).
  const searchQuery = imeMode === "zh" && candidates.length ? candidates[0] : imeMode === "ja" ? finalizeKana(query) : query;
  const result = useMemo(() => searchDishes(searchQuery), [searchQuery]);
  const typed = query.trim().length > 0;

  function update(next: string) {
    setQuery(next);
    // 기록을 쌓지 않고 주소만 바꿉니다(뒤로 가기가 글자마다 걸리지 않게).
    const qs = next.trim() ? `?q=${encodeURIComponent(next.trim())}` : "";
    router.replace(`${pathname}${qs}`, { scroll: false });
  }

  return {
    query,
    setQuery: update,
    typed,
    lang: typed ? result.lang : browseLang,
    setBrowseLang,
    imeMode,
    setImeMode,
    candidates,
    // 검색창에 손으로 칠 때만 로마자를 가나로 바꿉니다(예시 단추·후보는 그대로 넣음)
    typeQuery: (raw: string) => update(imeMode === "ja" ? romajiToKana(raw) : raw),
    groups: result.groups,
    category: typed ? result.category : null,
    groupId,
    familyId,
    openGroup: (id: DishGroupId | null) => {
      setGroupId(id);
      setFamilyId(null);
    },
    openFamily: setFamilyId,
  };
}

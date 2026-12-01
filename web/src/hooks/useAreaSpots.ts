"use client";

// 한 지역의 관광지를 서버에서 불러오는 상태(불러오는 중 · 결과 · 오류)를 다룹니다.
// - 권역을 빠르게 바꿔 누르면 앞 요청은 취소해서, 늦게 온 옛 결과가 화면을 덮지 않게 합니다.
// - "불러오는 중"은 따로 저장하지 않고, 마지막 결과가 지금 요청(key)의 것인지로 판단합니다.
//   (effect 안에서 곧바로 상태를 바꾸면 화면을 한 번 더 그리게 되어 React 가 권하지 않습니다)
import { useCallback, useEffect, useState } from "react";
import { ApiError, fetchSpots } from "@/lib/api";
import type { Spot } from "@/lib/types";

type Result = { status: "done"; spots: Spot[] } | { status: "error"; message: string };
type State = { status: "loading" } | Result;

export function useAreaSpots(area: string, size = 5) {
  const [tries, setTries] = useState(0); // "다시 시도"를 누를 때마다 1 씩 늘려 다시 불러옵니다
  const key = `${area}|${size}|${tries}`;
  const [last, setLast] = useState<{ key: string; result: Result } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchSpots({ area, size }, controller.signal)
      .then((list) => setLast({ key, result: { status: "done", spots: list.items } }))
      .catch((error: unknown) => {
        if ((error as Error).name === "AbortError") return;
        const message = error instanceof ApiError ? error.message : "알 수 없는 오류가 났어요.";
        setLast({ key, result: { status: "error", message } });
      });
    return () => controller.abort();
  }, [area, size, key]);

  const state: State = last && last.key === key ? last.result : { status: "loading" };
  const retry = useCallback(() => setTries((n) => n + 1), []);
  return { state, retry };
}

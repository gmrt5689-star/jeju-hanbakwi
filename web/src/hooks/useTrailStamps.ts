"use client";

// 올레길 · 자전거 섬 일주 도장 상태. 브라우저(localStorage)에 저장해 새로고침해도 남습니다.
// useSyncExternalStore 로 읽어, 서버 화면은 빈 도장으로 그리고 브라우저에서 저장된 값으로 바로 맞춥니다.
import { useMemo, useSyncExternalStore } from "react";
import { parseStamps, stampCells, stampProgress, toggleStamp, type TrailKey } from "@/lib/trailStamps";

const KEY = (k: TrailKey) => `hanbakwi.stamps.${k}`;
// 저장소를 막아 둔 브라우저(사생활 보호 창 등)에서는 이 화면이 떠 있는 동안만 기억합니다.
const memory: Record<TrailKey, string> = { olle: "", bike: "" };
const listeners = new Set<() => void>();

function read(k: TrailKey): string {
  try {
    return localStorage.getItem(KEY(k)) ?? "";
  } catch {
    return memory[k];
  }
}
function write(k: TrailKey, done: string[]) {
  memory[k] = JSON.stringify(done);
  try {
    localStorage.setItem(KEY(k), memory[k]);
  } catch {
    // 저장이 안 되면 memory 값만 씁니다.
  }
  listeners.forEach((f) => f());
}
function subscribe(f: () => void) {
  listeners.add(f);
  // 다른 탭에서 찍은 도장도 따라옵니다.
  window.addEventListener("storage", f);
  return () => {
    listeners.delete(f);
    window.removeEventListener("storage", f);
  };
}

export function useTrailStamps() {
  const olleRaw = useSyncExternalStore(subscribe, () => read("olle"), () => "");
  const bikeRaw = useSyncExternalStore(subscribe, () => read("bike"), () => "");
  const stamps = useMemo<Record<TrailKey, string[]>>(
    () => ({ olle: parseStamps(olleRaw, stampCells("olle")), bike: parseStamps(bikeRaw, stampCells("bike")) }),
    [olleRaw, bikeRaw],
  );

  return {
    stamps,
    cellsOf: stampCells,
    progressOf: (k: TrailKey) => stampProgress(stampCells(k), stamps[k]),
    // 화면이 다시 그려지기 전에 연달아 눌러도 빠지지 않게, 저장된 최신 값에서 바꿉니다.
    toggle: (k: TrailKey, id: string) => write(k, toggleStamp(parseStamps(read(k), stampCells(k)), id)),
    clear: (k: TrailKey) => write(k, []),
  };
}

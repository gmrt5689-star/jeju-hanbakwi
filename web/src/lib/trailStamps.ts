// 올레길 · 자전거 섬 일주 "도장 찍기" 계산.
// 칸 하나 = 도장과 도장 사이(올레는 코스 하나, 자전거는 인증센터 사이 한 구간).
// 출발 위치가 사람마다 달라서 "어디까지 왔나" 대신, 다녀온 칸을 아무 순서로 찍고 지우게 합니다.
import type { LatLng } from "./route";
import { TRAILS, type TrailLeg } from "./routeData";

export type TrailKey = keyof typeof TRAILS;
/** 도장을 찍으려면 이만큼(ms) 꾹 눌러야 합니다. 웹·앱 같은 값. */
export const STAMP_HOLD_MS = 1200; // 2초는 길게 느껴지고, 1초는 스크롤하다 실수로 찍히기 쉬워 그 사이로

/** 누른 지 elapsed(ms) 지났을 때 채워진 정도(0~1). */
export function holdRatio(elapsed: number, ms = STAMP_HOLD_MS): number {
  return ms <= 0 ? 1 : Math.min(1, Math.max(0, elapsed / ms));
}

/** 찍은 칸을 지도에 칠할 선: 그 도장에서 다음 도장까지(우도 1-1 은 섬을 도는 고리). 모르는 칸은 빈 목록. */
export function stampPath(k: TrailKey, id: string): LatLng[] {
  const t = TRAILS[k];
  if (t.loopLabel?.label === id) return t.loop ?? [];
  const i = t.marks.findIndex((m) => m.label === id);
  return i < 0 ? [] : [t.marks[i], t.marks[(i + 1) % t.marks.length]];
}
/**
 * 지도 번호 밑에 작게 붙이는 장소 줄임말: 괄호 안은 빼고, 한국어는 앞 3글자, 영어는 첫 낱말.
 * 공식 이름이 길어 지도에서 겹치므로 앞부분만 보여 줍니다.
 */
export function shortPlace(name: string, lang: "ko" | "en"): string {
  const base = name.replace(/\(.*?\)/g, "").trim();
  return lang === "en" ? base.split(/\s+/)[0] : Array.from(base).slice(0, 3).join("");
}

/** 지도 글씨: 출발→도착 줄임말 한 줄. 출발=도착(우도 1-1코스)이면 이름 하나만. */
export function legCaption(from: string, to: string, lang: "ko" | "en"): string {
  const a = shortPlace(from, lang);
  const b = shortPlace(to, lang);
  return a === b ? a : `${a}→${b}`;
}

/** 도장 칸: id 는 시작 도장의 번호(올레 "1"…"21", "1-1" / 자전거 "①"…"⑩"). */
export type StampCell = { id: string; label: string; from: string; to: string } & TrailLeg;

/** 길 하나의 도장 칸 목록. 마지막 칸은 첫 도장으로 돌아옵니다(섬 한 바퀴). */
export function stampCells(k: TrailKey): StampCell[] {
  const t = TRAILS[k];
  const cells = t.marks.map((m, i) => {
    const next = t.marks[(i + 1) % t.marks.length];
    const label = k === "olle" ? `${m.label}코스` : `${m.label}→${next.label}`;
    return { id: m.label, label, from: m.name, to: next.name, ...t.legs[i] };
  });
  // 우도 1-1코스: 섬을 한 바퀴 도는 길이라 시작과 끝이 같습니다.
  if (t.loopLabel && t.loopLeg) {
    const m = t.loopLabel;
    cells.push({ id: m.label, label: `${m.label}코스`, from: m.name, to: m.name, ...t.loopLeg });
  }
  return cells;
}

export type StampProgress = {
  count: number;
  total: number;
  doneKm: number;
  totalKm: number;
  leftKm: number;
  /** 거리 기준 퍼센트(0~100, 정수) */
  percent: number;
  doneHours: [number, number];
  leftHours: [number, number];
};

const round1 = (n: number) => Math.round(n * 10) / 10;
const sumOf = (cells: StampCell[], f: (c: StampCell) => number) => round1(cells.reduce((s, c) => s + f(c), 0));

/** 찍은 칸(done)으로 전체 진행을 셉니다. 목록에 없는 id 는 무시합니다. */
export function stampProgress(cells: StampCell[], done: string[]): StampProgress {
  const on = cells.filter((c) => done.includes(c.id));
  const off = cells.filter((c) => !done.includes(c.id));
  const doneKm = sumOf(on, (c) => c.km);
  const totalKm = sumOf(cells, (c) => c.km);
  return {
    count: on.length,
    total: cells.length,
    doneKm,
    totalKm,
    leftKm: round1(totalKm - doneKm),
    percent: totalKm > 0 ? Math.round((doneKm / totalKm) * 100) : 0,
    doneHours: [sumOf(on, (c) => c.hours[0]), sumOf(on, (c) => c.hours[1])],
    leftHours: [sumOf(off, (c) => c.hours[0]), sumOf(off, (c) => c.hours[1])],
  };
}

/** 찍었으면 지우고, 안 찍었으면 찍습니다. */
export function toggleStamp(done: string[], id: string): string[] {
  return done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
}

/** 시간 범위 글자: 같으면 "4시간", 다르면 "4~5시간". */
export function hoursText([lo, hi]: [number, number]): string {
  return lo === hi ? `${lo}시간` : `${lo}~${hi}시간`;
}

/** 저장해 둔 글자(localStorage)를 읽습니다. 깨졌거나 모르는 칸이면 버립니다(화면이 죽지 않게). */
export function parseStamps(raw: string | null, cells: StampCell[]): string[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    const ids = cells.map((c) => c.id);
    return [...new Set(v.filter((x): x is string => typeof x === "string" && ids.includes(x)))];
  } catch {
    return [];
  }
}

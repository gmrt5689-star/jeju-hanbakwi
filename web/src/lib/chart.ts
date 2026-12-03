// 원그래프와 지표에 쓰는 계산을 모은 순수 함수입니다. 화면 없이 테스트합니다.
// 그래프 라이브러리를 더하지 않고 CSS conic-gradient 로 원그래프를 그립니다.

export type Slice = { label: string; value: number; color: string };

/** 값들을 전체 대비 백분율(소수 첫째 자리)로 바꿉니다. 합이 0 이하면 모두 0. */
export function toPercents(values: number[]): number[] {
  const total = values.reduce((sum, v) => sum + Math.max(0, v), 0);
  if (total <= 0) return values.map(() => 0);
  return values.map((v) => Math.round((Math.max(0, v) / total) * 1000) / 10);
}

/** 조각들을 CSS conic-gradient 값으로 바꿉니다. 각 조각이 값의 비율만큼 원을 차지합니다. */
export function conicGradient(slices: Slice[]): string {
  const total = slices.reduce((sum, s) => sum + Math.max(0, s.value), 0);
  if (total <= 0) return "conic-gradient(var(--color-line) 0% 100%)";
  let start = 0;
  const stops = slices.map((s) => {
    const end = start + (Math.max(0, s.value) / total) * 100;
    const stop = `${s.color} ${round2(start)}% ${round2(end)}%`;
    start = end;
    return stop;
  });
  return `conic-gradient(${stops.join(", ")})`;
}

/** 전보다 몇 % 늘거나 줄었는지(정수). 전 값이 0 이하면 0. */
export function changePercent(before: number, after: number): number {
  if (before <= 0) return 0;
  return Math.round(((after - before) / before) * 100);
}

/** 조건에 맞는 항목의 비율을 더합니다(소수 첫째 자리). 예: 중국어권 합계 */
export function sumPercent<T extends { percent: number }>(items: T[], pick: (item: T) => boolean): number {
  return Math.round(items.filter(pick).reduce((sum, i) => sum + i.percent, 0) * 10) / 10;
}

/** 막대 높이(가장 큰 값 = 100). 값이 없거나 모두 0 이하면 0. */
export function barHeights(values: number[]): number[] {
  const max = Math.max(0, ...values);
  if (max <= 0) return values.map(() => 0);
  return values.map((v) => Math.round((Math.max(0, v) / max) * 1000) / 10);
}

/**
 * 쌓은 막대(내국인 위에 외국인)의 칸별 높이. 합계가 가장 큰 해를 100 으로 맞춥니다.
 * 각 칸을 따로 100 에 맞추면 크기 비교가 틀려지므로 모든 칸이 같은 기준을 씁니다.
 */
export function stackedBarHeights(rows: number[][]): number[][] {
  const max = Math.max(0, ...rows.map((row) => row.reduce((a, v) => a + Math.max(0, v), 0)));
  if (max <= 0) return rows.map((row) => row.map(() => 0));
  return rows.map((row) => row.map((v) => Math.round((Math.max(0, v) / max) * 1000) / 10));
}

/** 해당 년도가 들어가는 구간을 찾습니다. 없으면 undefined. */
export function phaseOf<T extends { from: number; to: number }>(year: number, phases: T[]): T | undefined {
  return phases.find((p) => year >= p.from && year <= p.to);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** 일부가 전체에서 차지하는 비율(%), 소수 첫째 자리. 전체가 0 이하면 0. 예) 5.5 / 148 → 3.7 */
export function sharePercent(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

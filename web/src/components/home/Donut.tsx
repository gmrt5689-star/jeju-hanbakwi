// 도넛 모양 원그래프. 라이브러리 없이 CSS conic-gradient 로 그립니다(계산은 lib/chart.ts).
// 색만으로 구분하지 않도록 옆에 이름과 비율을 함께 적습니다.
import { conicGradient, toPercents, type Slice } from "@/lib/chart";

export function Donut({
  slices,
  centerValue,
  centerLabel,
  label,
}: {
  slices: Slice[];
  centerValue: string;
  centerLabel: string;
  label: string; // 화면 읽기 프로그램용 설명
}) {
  const percents = toPercents(slices.map((s) => s.value));
  const summary = slices.map((s, i) => `${s.label} ${percents[i]}%`).join(", ");

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
      <div
        role="img"
        aria-label={`${label}: ${summary}`}
        className="relative size-40 shrink-0 rounded-full"
        style={{ background: conicGradient(slices) }}
      >
        <div className="absolute inset-[22%] flex flex-col items-center justify-center rounded-full bg-surface text-center">
          <span className="text-lg font-extrabold leading-tight">{centerValue}</span>
          <span className="text-[11px] text-muted">{centerLabel}</span>
        </div>
      </div>
      <ul className="w-full space-y-1 text-sm" aria-hidden="true">
        {slices.map((s, i) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-sm" style={{ background: s.color }} />
            <span className="flex-1">{s.label}</span>
            <span className="font-semibold tabular-nums">{percents[i]}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

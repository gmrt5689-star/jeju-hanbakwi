// 연도별 쌓은 막대그래프. 한 칸에 내국인(구간 색 그대로) 위에 외국인(같은 색을 옅게)을 얹어
// 두 흐름과 전체 크기를 한 번에 보여 줍니다. 구간(성장·코로나·반짝 증가·감소)마다 색이 달라 흐름이 한눈에 보입니다.
// 높이는 lib/chart.ts 의 stackedBarHeights 로 계산합니다(합계가 가장 큰 해 = 100).
import { phaseOf, stackedBarHeights } from "@/lib/chart";
import type { TrendPhase } from "@/lib/homeData";

type Row = { year: number; domestic: number; foreign: number };

// 외국인 칸: 내국인과 같은 색 계열이면서 구분되도록 원색을 옅게 한 색으로 칠합니다.
function lighter(color: string): string {
  return `color-mix(in srgb, ${color} 45%, white)`;
}

// 외국인 막대가 이 높이(%)보다 낮으면 글씨를 막대 안에 넣지 않고 위에 적습니다.
const MIN_INSIDE = 5;

export function TrendBars({ data, phases, label }: { data: Row[]; phases: TrendPhase[]; label: string }) {
  const heights = stackedBarHeights(data.map((d) => [d.domestic, d.foreign]));
  const summary = data.map((d) => `${d.year}년 내국인 ${d.domestic}만·외국인 ${d.foreign}만`).join(", ");
  const legendColor = "var(--color-muted)";

  return (
    <div className="space-y-3">
      <ul className="flex gap-4 text-xs" aria-hidden="true">
        <li className="flex items-center gap-1.5 font-semibold">
          <span className="size-3 rounded-sm" style={{ background: legendColor }} />
          내국인 (아래, 원색)
        </li>
        <li className="flex items-center gap-1.5 font-semibold">
          <span className="size-3 rounded-sm" style={{ background: lighter(legendColor) }} />
          외국인 (위, 옅은 색)
        </li>
      </ul>

      <div role="img" aria-label={`${label}: ${summary}`} className="flex h-64 gap-1 sm:gap-1.5">
        {data.map((d, i) => {
          const color = phaseOf(d.year, phases)?.color ?? "var(--color-line)";
          const [domesticH, foreignH] = heights[i];
          return (
            <div
              key={d.year}
              className="flex h-full min-w-0 flex-1 flex-col justify-end pt-10"
              title={`${d.year}년 내국인 ${d.domestic.toLocaleString()}만 · 외국인 ${d.foreign.toLocaleString()}만 명`}
            >
              <div className="relative flex flex-1 flex-col justify-end">
                {/* 외국인(위): 숫자는 막대 안 가운데. 막대가 너무 낮으면(코로나 때) 글씨가 안 들어가 바로 위에 적습니다. */}
                <div className="relative rounded-t" style={{ height: `${foreignH}%`, background: lighter(color) }}>
                  <span
                    className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[8px] font-bold leading-none text-ink tabular-nums sm:text-[10px] ${
                      foreignH >= MIN_INSIDE ? "top-1/2 -translate-y-1/2" : "bottom-full mb-0.5"
                    }`}
                  >
                    {d.foreign.toLocaleString()}
                  </span>
                </div>
                {/* 내국인(아래): 숫자는 막대 안 위쪽에 흰 가로 글씨로 */}
                <div className="relative" style={{ height: `${domesticH}%`, background: color }}>
                  <span className="absolute left-1/2 top-1.5 -translate-x-1/2 whitespace-nowrap text-[8px] font-bold leading-none text-white tabular-nums sm:text-[10px]">
                    {d.domestic.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-1 sm:gap-1.5" aria-hidden="true">
        {data.map((d) => (
          <span key={d.year} className="min-w-0 flex-1 text-center text-[10px] text-muted tabular-nums">
            {String(d.year).slice(2)}
          </span>
        ))}
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs" aria-hidden="true">
        {phases.map((p) => (
          <li key={p.label} className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm" style={{ background: p.color }} />
            {p.label} ({p.from === p.to ? p.from : `${p.from}~${p.to}`})
          </li>
        ))}
      </ul>
    </div>
  );
}

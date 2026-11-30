// 연도별 막대그래프. 구간(성장·코로나·반짝 증가·감소)마다 색을 달리해 흐름이 한눈에 보이게 합니다.
// 라이브러리 없이 막대 높이만 계산해서(lib/chart.ts) div 로 그립니다.
// 모든 막대 위에 숫자를 적습니다. 좁은 화면에서는 막대 폭이 좁아 숫자를 세로로 세워 겹치지 않게 합니다.
import { barHeights, phaseOf } from "@/lib/chart";
import type { TrendPhase } from "@/lib/homeData";

export function TrendBars({
  data,
  phases,
  label,
}: {
  data: { year: number; value: number }[];
  phases: TrendPhase[];
  label: string; // 화면 읽기 프로그램용 설명
}) {
  const heights = barHeights(data.map((d) => d.value));
  const summary = data.map((d) => `${d.year}년 ${d.value}만`).join(", ");

  return (
    <div className="space-y-3">
      <div role="img" aria-label={`${label}: ${summary}`} className="flex h-56 gap-1 sm:gap-1.5">
        {data.map((d, i) => {
          const phase = phaseOf(d.year, phases);
          return (
            <div
              key={d.year}
              className="flex h-full min-w-0 flex-1 flex-col"
              title={`${d.year}년 ${d.value.toLocaleString()}만 명`}
            >
              {/* 위쪽 여백은 숫자 자리. 막대 높이는 여백을 뺀 칸 기준이라 비율이 그대로 유지됩니다. */}
              <div className="flex flex-1 flex-col pt-9 sm:pt-5">
                <div className="relative flex-1">
                  <div
                    className="absolute inset-x-0 bottom-0 rounded-t"
                    style={{ height: `${heights[i]}%`, background: phase?.color ?? "var(--color-line)" }}
                  >
                    <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap text-[9px] font-semibold leading-none tabular-nums [writing-mode:vertical-rl] sm:text-[11px] sm:[writing-mode:horizontal-tb]">
                      {d.value.toLocaleString()}
                    </span>
                  </div>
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

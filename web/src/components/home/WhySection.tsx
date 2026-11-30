// 왜 서구권 여행자인가요: 방문객 구성 원그래프 → 쏠림 지표(80% 기준선, 사드 전후) → "달걀을 한 바구니에".
// 발표에서 "왜 서구권인가"를 숫자로 보여 주는 구역입니다.
import { Egg, TrendingDown } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import { DEPENDENCY_LIMIT, FOREIGN_SHARE_2025, THAAD_DROP, VISITORS_2025, type CountryGroup } from "@/lib/homeData";
import { changePercent, sumPercent, type Slice } from "@/lib/chart";
import { Donut } from "./Donut";

// 중국어권은 주황 계열, 서구권은 바다 틸, 그 밖은 회색 계열로 칠합니다. 값은 globals.css 의 토큰에서 가져옵니다.
const PRIMARY_SHADES = ["var(--color-primary)", "color-mix(in srgb, var(--color-primary) 65%, white)", "color-mix(in srgb, var(--color-primary) 40%, white)"];
const OTHER_SHADES = ["color-mix(in srgb, var(--color-muted) 70%, white)", "color-mix(in srgb, var(--color-muted) 50%, white)", "var(--color-line)"];

function colorFor(group: CountryGroup, indexInGroup: number): string {
  if (group === "chinese") return PRIMARY_SHADES[indexInGroup % PRIMARY_SHADES.length];
  if (group === "western") return "var(--color-secondary)";
  return OTHER_SHADES[indexInGroup % OTHER_SHADES.length];
}

function foreignSlices(): Slice[] {
  const seen: Record<CountryGroup, number> = { chinese: 0, western: 0, other: 0 };
  return FOREIGN_SHARE_2025.map((c) => ({ label: c.label, value: c.percent, color: colorFor(c.group, seen[c.group]++) }));
}

export function WhySection() {
  const total = VISITORS_2025.domestic + VISITORS_2025.foreign;
  const visitorSlices: Slice[] = [
    { label: "내국인", value: VISITORS_2025.domestic, color: "var(--color-secondary)" },
    { label: "외국인", value: VISITORS_2025.foreign, color: "var(--color-primary)" },
  ];
  const chinese = sumPercent(FOREIGN_SHARE_2025, (c) => c.group === "chinese");
  const drop = changePercent(THAAD_DROP.before, THAAD_DROP.after);

  return (
    <section id="why" aria-labelledby="why-title" className="scroll-mt-4 space-y-4">
      <div className="space-y-1">
        <h2 id="why-title" className="text-lg font-bold">
          {HOME_COPY.whyTitle}
        </h2>
        <p className="text-sm text-muted">{HOME_COPY.whyDescription}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="space-y-3 rounded-card border border-line bg-surface p-4">
          <h3 className="text-sm font-semibold">{HOME_COPY.whyVisitorsLabel}</h3>
          <Donut
            slices={visitorSlices}
            centerValue={`${total.toLocaleString()}만`}
            centerLabel="명"
            label={HOME_COPY.whyVisitorsLabel}
          />
        </div>
        <div className="space-y-3 rounded-card border border-line bg-surface p-4">
          <h3 className="text-sm font-semibold">{HOME_COPY.whyForeignLabel}</h3>
          <Donut
            slices={foreignSlices()}
            centerValue={`${VISITORS_2025.foreign}만`}
            centerLabel="명"
            label={HOME_COPY.whyForeignLabel}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* 쏠림 지표: 막대에 80% 기준선을 그어 넘어선 것을 한눈에 보이게 합니다. */}
        <div className="space-y-2 rounded-card bg-surface p-4 ring-1 ring-line">
          <p className="text-sm text-muted">{HOME_COPY.whyDependencyLabel}</p>
          <p className="text-2xl font-extrabold text-primary">{chinese}%</p>
          <div
            className="relative h-3 rounded-pill bg-sand"
            role="img"
            aria-label={`중국어권 ${chinese}%, 기준선 ${DEPENDENCY_LIMIT}% 넘음`}
          >
            <div className="h-3 rounded-pill bg-primary" style={{ width: `${Math.min(chinese, 100)}%` }} />
            <div className="absolute -top-1 h-5 w-0.5 bg-ink" style={{ left: `${DEPENDENCY_LIMIT}%` }} />
          </div>
          <p className="text-right text-[11px] text-muted" style={{ paddingRight: `${100 - DEPENDENCY_LIMIT - 4}%` }}>
            {DEPENDENCY_LIMIT}%
          </p>
          <p className="text-xs text-muted">{HOME_COPY.whyDependencyNote}</p>
        </div>

        <div className="space-y-2 rounded-card bg-surface p-4 ring-1 ring-line">
          <p className="text-sm text-muted">{HOME_COPY.whyThaadLabel}</p>
          <p className="flex items-center gap-2 text-2xl font-extrabold text-primary">
            <TrendingDown size={22} aria-hidden="true" />
            {drop}%
          </p>
          <p className="text-sm">
            {THAAD_DROP.beforeYear}년 {THAAD_DROP.before}만 명 → {THAAD_DROP.afterYear}년 {THAAD_DROP.after}만 명
          </p>
          <p className="text-xs text-muted">{HOME_COPY.whyThaadNote}</p>
        </div>
      </div>

      <div className="flex gap-3 rounded-card border border-primary/30 bg-primary/5 p-4">
        <Egg size={24} className="shrink-0 text-primary" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold">{HOME_COPY.whyProverb}</p>
          <p className="text-sm">{HOME_COPY.whyProverbNote}</p>
        </div>
      </div>

      <p className="text-[11px] text-muted">{HOME_COPY.whySource}</p>
    </section>
  );
}

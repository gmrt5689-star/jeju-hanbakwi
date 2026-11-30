// 왜 서구권 여행자인가요: 내국인 추세 막대그래프 → 방문객 구성 원그래프 → 쏠림 지표(80% 기준선, 사드 전후)
// → "달걀을 한 바구니에". 발표에서 "왜 서구권인가"를 숫자로 보여 주는 구역입니다.
import { Egg, TrendingDown } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import {
  DEPENDENCY_LIMIT,
  DOMESTIC_PHASES,
  DOMESTIC_TREND,
  FOREIGN_SHARE_2025,
  THAAD_DROP,
  VISITORS_2025,
  type CountryGroup,
} from "@/lib/homeData";
import { changePercent, sumPercent, type Slice } from "@/lib/chart";
import { Donut } from "./Donut";
import { TrendBars } from "./TrendBars";

// 두 원그래프가 헷갈리지 않게 색을 나눕니다.
// ① 전체 방문객: 내국인 = 짙은 파랑, 외국인 = 주황 / ② 국적: 중국어권 = 주황 계열, 서구권 = 보라, 그 밖 = 회색.
const PRIMARY_SHADES = ["var(--color-primary)", "color-mix(in srgb, var(--color-primary) 65%, white)", "color-mix(in srgb, var(--color-primary) 40%, white)"];
const OTHER_SHADES = ["color-mix(in srgb, var(--color-muted) 70%, white)", "color-mix(in srgb, var(--color-muted) 50%, white)", "var(--color-line)"];

function colorFor(group: CountryGroup, indexInGroup: number): string {
  if (group === "chinese") return PRIMARY_SHADES[indexInGroup % PRIMARY_SHADES.length];
  if (group === "western") return "var(--chart-western)";
  return OTHER_SHADES[indexInGroup % OTHER_SHADES.length];
}

function foreignSlices(): Slice[] {
  const seen: Record<CountryGroup, number> = { chinese: 0, western: 0, other: 0 };
  return FOREIGN_SHARE_2025.map((c) => ({ label: c.label, value: c.percent, color: colorFor(c.group, seen[c.group]++) }));
}

export function WhySection() {
  const total = VISITORS_2025.domestic + VISITORS_2025.foreign;
  const visitorSlices: Slice[] = [
    { label: "내국인", value: VISITORS_2025.domestic, color: "var(--chart-domestic)" },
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
      </div>

      {/* 운을 띄우는 한마디. 듣는 사람이 아는 말로 시작해야 뒤의 숫자가 와닿습니다. */}
      <blockquote className="space-y-1 border-l-4 border-primary bg-surface px-4 py-3">
        <p className="text-lg font-bold">{HOME_COPY.whyHook}</p>
        <p className="text-sm text-muted">{HOME_COPY.whyHookNote}</p>
      </blockquote>

      <div className="space-y-3 rounded-card border border-line bg-surface p-4">
        <h3 className="text-sm font-semibold">{HOME_COPY.trendTitle}</h3>
        <TrendBars
          data={DOMESTIC_TREND}
          phases={DOMESTIC_PHASES}
          label={HOME_COPY.trendTitle}        />
        <p className="text-sm text-muted">{HOME_COPY.trendNote}</p>
      </div>

      <p className="text-sm text-muted">{HOME_COPY.whyDescription}</p>

      {/* 두 원그래프는 위쪽 색 띠와 바탕을 달리해 서로 다른 그래프라는 걸 분명히 합니다. */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div
          className="space-y-3 rounded-card border border-line border-t-4 bg-surface p-4"
          style={{ borderTopColor: "var(--chart-domestic)" }}
        >
          <h3 className="text-sm font-semibold">{HOME_COPY.whyVisitorsLabel}</h3>
          <Donut
            slices={visitorSlices}
            centerValue={`${total.toLocaleString()}만`}
            centerLabel="명"
            label={HOME_COPY.whyVisitorsLabel}
          />
        </div>
        <div className="space-y-3 rounded-card border border-line border-t-4 border-t-primary bg-primary/5 p-4">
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

// 왜 여러 나라로 고객을 넓혀야 할까요: 내국인·외국인 추세 막대그래프 → 방문객 구성 원그래프
// → 쏠림 지표(중국 한 나라 70.2%, 사드 전후) → "달걀을 한 바구니에". 발표에서 "왜 분산인가"를 숫자로 보여 주는 구역입니다.
import { Revised } from "@/components/Revised";
import { Egg, TrendingDown } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import {
  TREND_PHASES,
  VISITOR_TREND,
  FOREIGN_SHARE_2025,
  THAAD_DROP,
  VISITORS_2025,
  type CountryGroup,
  WHY_SOURCE_LINKS,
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
  // 외교 문제로 흔들릴 수 있는 건 중국 한 나라, 중국어권 합계는 참고로만 보여 줍니다.
  const china = sumPercent(FOREIGN_SHARE_2025, (c) => c.label === "중국");
  const chineseSphere = sumPercent(FOREIGN_SHARE_2025, (c) => c.group === "chinese");
  const drop = changePercent(THAAD_DROP.before, THAAD_DROP.after);

  return (
    <section id="why" aria-labelledby="why-title" className="scroll-mt-28 space-y-4">
      <div className="space-y-1">
        <h2 id="why-title" className="text-lg font-bold">
          {HOME_COPY.whyTitle}
        </h2>
      </div>

      {/* 운을 띄우는 한마디. 듣는 사람이 아는 말로 시작해야 뒤의 숫자가 와닿습니다. */}
      <blockquote className="space-y-1 border-l-4 border-primary bg-surface px-4 py-3">
        <p className="text-lg font-bold">{HOME_COPY.whyHook}</p>
        <p className="text-sm text-muted"><Revised text={HOME_COPY.whyHookNote} /></p>
      </blockquote>

      <div className="space-y-3 rounded-card border border-line bg-surface p-4">
        <h3 className="text-sm font-semibold">{HOME_COPY.trendTitle}</h3>
        <TrendBars
          data={VISITOR_TREND}
          phases={TREND_PHASES}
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
        {/* 쏠림 지표: 진한 막대는 중국 한 나라, 옅은 부분은 대만·홍콩(같은 언어권)입니다. */}
        <div className="space-y-2 rounded-card bg-surface p-4 ring-1 ring-line">
          <p className="text-sm text-muted">{HOME_COPY.whyDependencyLabel}</p>
          <p className="text-2xl font-extrabold text-primary">{china}%</p>
          <div
            className="flex h-3 overflow-hidden rounded-pill bg-sand"
            role="img"
            aria-label={`중국 ${china}%, 대만·홍콩까지 합치면 ${chineseSphere}%`}
          >
            <div className="h-3 bg-primary" style={{ width: `${Math.min(china, 100)}%` }} />
            <div className="h-3 bg-primary/40" style={{ width: `${Math.max(0, chineseSphere - china)}%` }} />
          </div>
          <p className="text-xs text-muted">
            {HOME_COPY.whyDependencyBreakdown} {chineseSphere}%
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
          <p className="text-xs text-muted"><Revised text={HOME_COPY.whyThaadNote} /></p>
        </div>
      </div>

      <div className="flex gap-3 rounded-card border border-primary/30 bg-primary/5 p-4">
        <Egg size={24} className="shrink-0 text-primary" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold">{HOME_COPY.whyProverb}</p>
          <p className="text-sm">{HOME_COPY.whyProverbNote}</p>
        </div>
      </div>

      <div className="space-y-0.5">
        <p className="text-[11px] text-muted"><Revised text={HOME_COPY.whySource} /></p>
        <p className="text-[10px] text-muted">
          {WHY_SOURCE_LINKS.map(({ label, href }, i) => (
            <span key={href}>
              {i > 0 && " · "}
              <a href={href} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
                {label}
              </a>
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}

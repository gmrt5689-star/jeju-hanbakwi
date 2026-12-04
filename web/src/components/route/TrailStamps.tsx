"use client";

// 올레길 · 자전거 섬 일주 도장판: 칸(코스·구간)을 아무 순서로 찍고 지우며 전체 진행을 봅니다.
// 상태는 위(RouteMap)의 useTrailStamps 가 가지고, 이 파일은 그리기만 합니다(지도 번호도 같은 상태를 씁니다).
import { RotateCcw, Stamp } from "lucide-react";
import { ROUTE_PAGE_COPY } from "@/lib/brand";
import { TRAILS } from "@/lib/routeData";
import { hoursText, type StampCell, type StampProgress, type TrailKey } from "@/lib/trailStamps";

const COPY = ROUTE_PAGE_COPY.stamps;

type Props = { k: TrailKey; cells: StampCell[]; done: string[]; progress: StampProgress; onToggle: (id: string) => void; onClear: () => void };

export function TrailStamps({ k, cells, done, progress: p, onToggle, onClear }: Props) {
  const color = TRAILS[k].color;
  return (
    <section className="space-y-2 rounded-xl bg-sand p-3" aria-label={COPY.title[k]}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold">
          <Stamp size={14} style={{ color }} aria-hidden="true" />
          {COPY.title[k]}
        </p>
        <p className="text-sm font-extrabold tabular-nums" style={{ color }}>
          {p.count}/{p.total} {COPY.unit[k]} · {p.percent}%
        </p>
      </div>
      {/* 진행 막대(거리 기준) */}
      <div className="h-2 overflow-hidden rounded-pill bg-surface ring-1 ring-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.percent}>
        <div className="h-full rounded-pill transition-[width]" style={{ width: `${p.percent}%`, background: color }} />
      </div>
      {p.count === p.total && <p className="text-center text-xs font-bold" style={{ color }}>{COPY.complete}</p>}
      <dl className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] tabular-nums">
        <div className="flex justify-between"><dt className="text-muted">{COPY.doneKm}</dt><dd className="font-semibold">{p.doneKm}km</dd></div>
        <div className="flex justify-between"><dt className="text-muted">{COPY.leftKm}</dt><dd className="font-semibold">{p.leftKm}km</dd></div>
        <div className="flex justify-between"><dt className="text-muted">{COPY.doneTime}</dt><dd className="font-semibold">{hoursText(p.doneHours)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">{COPY.leftTime}</dt><dd className="font-semibold">{hoursText(p.leftHours)}</dd></div>
      </dl>
      <p className="text-[11px] text-muted">{COPY.hint}</p>
      <ul className="flex flex-wrap gap-1.5">
        {cells.map((c) => {
          const on = done.includes(c.id);
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onToggle(c.id)}
                aria-pressed={on}
                title={`${c.from} → ${c.to} · ${c.km}km · ${hoursText(c.hours)}`}
                className="rounded-pill border-2 px-2 py-0.5 text-xs font-bold tabular-nums transition-colors"
                style={on ? { background: color, borderColor: color, color: "white" } : { borderColor: color, color, background: "var(--color-surface)" }}
              >
                {on ? "✓ " : ""}
                {c.label}
              </button>
            </li>
          );
        })}
      </ul>
      {p.count > 0 && (
        <button type="button" onClick={onClear} className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-ink">
          <RotateCcw size={12} aria-hidden="true" />
          {COPY.reset}
        </button>
      )}
      <p className="text-[11px] leading-relaxed text-muted">{TRAILS[k].legsNote}</p>
    </section>
  );
}

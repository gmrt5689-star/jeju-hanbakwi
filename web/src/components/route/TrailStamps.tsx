"use client";

// 올레길 · 자전거 섬 일주 도장판: 칸(코스·구간)을 아무 순서로 찍고 지우며 전체 진행을 봅니다.
// 상태는 위(RouteMap)의 useTrailStamps 가 가지고, 이 파일은 그리기만 합니다(지도 번호도 같은 상태를 씁니다).
import { RotateCcw, Stamp } from "lucide-react";
import { courseLabel, hoursRange, routeCopy, tr, type RouteLang } from "@/lib/routeI18n";
import { TRAILS } from "@/lib/routeData";
import type { useHoldPress } from "@/hooks/useHoldPress";
import { hoursText, type StampCell, type StampProgress, type TrailKey } from "@/lib/trailStamps";

// 난이도 점 색(globals.css 의 --level-*): 1 쉬움 · 2 보통 · 3 어려움
const LEVEL_COLOR = ["", "var(--level-easy)", "var(--level-mid)", "var(--level-hard)"];

type Props = {
  lang: RouteLang;
  k: TrailKey;
  cells: StampCell[];
  done: string[];
  progress: StampProgress;
  onToggle: (id: string) => void;
  onClear: () => void;
  /** 꾹 누르기(지도 번호와 같은 것) */
  hold: ReturnType<typeof useHoldPress>;
  /** 방금 찍은 칸(번쩍 효과) */
  fresh: string | null;
  /** 지도 위 축하 표시를 보이는지, 끄고 켜는 함수 */
  mapCongrats: boolean;
  onToggleMapCongrats: () => void;
};

export function TrailStamps({ lang, k, cells, done, progress: p, onToggle, onClear, hold, fresh, mapCongrats, onToggleMapCongrats }: Props) {
  const COPY = routeCopy(lang).stamps;
  // 한국어는 기존 표기(4~5시간), 영어는 "4–5 h"
  const hrs = (h: [number, number]) => (lang === "ko" ? hoursText(h) : hoursRange(h, lang));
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
      {p.count === p.total && (
        // 도장판을 다 채우면 눈에 띄는 축하 카드(한 번 팡 나타남)
        <div role="status" className="stamp-pop rounded-xl border-2 p-3 text-center" style={{ borderColor: color, background: `color-mix(in srgb, ${color} 12%, white)` }}>
          <p className="text-lg font-extrabold" style={{ color }}>🎉 {COPY.congrats} 🎉</p>
          <p className="mt-0.5 text-xs font-semibold">{COPY.completeBody[k]}</p>
          <p className="mt-0.5 text-[11px] font-bold" style={{ color }}>{COPY.complete}</p>
          <button type="button" onClick={onToggleMapCongrats} aria-pressed={mapCongrats} className="mt-1 rounded-pill border border-line bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-muted hover:text-ink">
            {mapCongrats ? COPY.mapCongratsOff : COPY.mapCongratsOn}
          </button>
        </div>
      )}
      <dl className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] tabular-nums">
        <div className="flex justify-between"><dt className="text-muted">{COPY.doneKm}</dt><dd className="font-semibold">{p.doneKm}km</dd></div>
        <div className="flex justify-between"><dt className="text-muted">{COPY.leftKm}</dt><dd className="font-semibold">{p.leftKm}km</dd></div>
        <div className="flex justify-between"><dt className="text-muted">{COPY.doneTime}</dt><dd className="font-semibold">{hrs(p.doneHours)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">{COPY.leftTime}</dt><dd className="font-semibold">{hrs(p.leftHours)}</dd></div>
      </dl>
      <p className="text-[11px] text-muted">{COPY.hint}</p>
      <ul className="flex flex-wrap gap-1.5">
        {cells.map((c) => {
          const on = done.includes(c.id);
          // 누르는 동안 칩 안이 왼쪽부터 길 색으로 차오릅니다.
          const ratio = hold.holding?.id === c.id ? hold.holding.ratio : 0;
          const fill = ratio > 0 ? `linear-gradient(to right, color-mix(in srgb, ${color} 35%, transparent) ${ratio * 100}%, var(--color-surface) ${ratio * 100}%)` : "var(--color-surface)";
          return (
            <li key={c.id}>
              <button
                type="button"
                // 꾹 누르면 찍기·지우기, 찍힌 칸은 짧게 눌러도 지워집니다.
                {...hold.bind(c.id, on ? () => onToggle(c.id) : undefined)}
                aria-pressed={on}
                title={`${tr(c.from, lang)} → ${tr(c.to, lang)} · ${c.km}km · ${hrs(c.hours)}${c.level ? ` · ${COPY.levelWord} ${COPY.levels[c.level - 1]}` : ""}`}
                className={`select-none rounded-pill border-2 px-2 py-0.5 text-xs font-bold tabular-nums transition-colors ${c.id === fresh ? "stamp-pop" : ""}`}
                style={on ? { background: color, borderColor: "var(--stamp-ink)", color: "white", WebkitTouchCallout: "none" } : { borderColor: color, color, background: fill, WebkitTouchCallout: "none" }}
              >
                {c.level && <span className="mr-1 inline-block size-2 rounded-full align-middle ring-1 ring-white" style={{ background: LEVEL_COLOR[c.level] }} aria-label={`${COPY.levelWord} ${COPY.levels[c.level - 1]}`} />}
                {on ? "✓ " : ""}
                {courseLabel(c.label, lang)}
              </button>
            </li>
          );
        })}
      </ul>
      {/* 난이도 점의 뜻(올레·자전거) */}
      {cells.some((c) => c.level) && (
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted">
          {COPY.levels.map((name, i) => (
            <span key={name} className="inline-flex items-center gap-1">
              <span className="inline-block size-2 rounded-full" style={{ background: LEVEL_COLOR[i + 1] }} aria-hidden="true" />
              {name}
            </span>
          ))}
          <span>· {COPY.levelNote[k]}</span>
        </p>
      )}
      {p.count > 0 && (
        <button type="button" onClick={onClear} className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-ink">
          <RotateCcw size={12} aria-hidden="true" />
          {COPY.reset}
        </button>
      )}
      <p className="text-[11px] leading-relaxed text-muted">{tr(TRAILS[k].legsNote, lang)}</p>
    </section>
  );
}

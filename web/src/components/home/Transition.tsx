// 발표의 문제(왜 고객을 넓혀야 하나) 부분과 해결(권역별 장소·음식·계획) 부분 사이에 두는 다리 문장.
import { Revised } from "@/components/Revised";
import { ArrowDown } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import { sharePercent } from "@/lib/chart";
import { JEJU_REACH_2025 } from "@/lib/homeData";

export function Transition() {
  return (
    <div className="flex flex-col items-center gap-2 py-2 text-center">
      <p className="max-w-2xl text-lg font-bold md:text-xl">{HOME_COPY.transitionText}</p>
      <p className="max-w-2xl text-balance break-keep text-sm font-semibold text-secondary">{HOME_COPY.transitionAudienceNote}</p>

      {/* 근거: 나라별로 한국에 온 손님 중 제주까지 온 비율. 직항 있는 나라(청록)와 없던 나라(회색)를 색으로 나눕니다. */}
      <figure className="w-full max-w-md space-y-2 rounded-card bg-surface p-4 text-left ring-1 ring-line">
        <figcaption className="text-center text-sm font-bold">{HOME_COPY.reachTitle}</figcaption>
        <ul className="space-y-1.5" role="img" aria-label={JEJU_REACH_2025.map((x) => `${x.label} ${sharePercent(x.jeju, x.korea)}%`).join(", ")}>
          {JEJU_REACH_2025.map((x) => {
            const pct = sharePercent(x.jeju, x.korea);
            return (
              <li key={x.label} className="flex items-center gap-2 text-xs" aria-hidden="true">
                <span className="w-8 shrink-0 font-semibold">{x.label}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-pill bg-sand">
                  <span
                    className={`block h-3 rounded-pill ${x.direct ? "bg-secondary" : "bg-muted/60"}`}
                    style={{ width: `${Math.max(pct * 3, 2)}%` }}
                  />
                </span>
                <span className="w-10 shrink-0 text-right font-bold tabular-nums">{pct}%</span>
              </li>
            );
          })}
        </ul>
        <p className="text-balance break-keep text-center text-xs text-muted">{HOME_COPY.reachNote}</p>
        <p className="text-center text-[10px] text-muted">출처: {HOME_COPY.reachSource}</p>
      </figure>
      <p className="max-w-2xl text-sm text-muted"><Revised text={HOME_COPY.transitionThemeNote} /></p>
      <ArrowDown size={22} className="text-primary" aria-hidden="true" />
    </div>
  );
}

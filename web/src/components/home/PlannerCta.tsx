// AI에게 일정 맡기기 안내. AI 플래너 화면은 뒤 단계에서 만들기 때문에 지금은 "준비 중"으로 보여 줍니다.
// 없는 화면으로 가는 링크를 걸면 404 가 나므로, 버튼 대신 표시만 둡니다.
import { Sparkles } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";

export function PlannerCta() {
  return (
    <section id="planner" aria-labelledby="planner-title" className="scroll-mt-28">
      <div className="flex flex-col gap-3 rounded-card border border-primary/30 bg-primary/5 p-5 sm:flex-row sm:items-center">
        <Sparkles size={24} className="shrink-0 text-primary" aria-hidden="true" />
        <div className="flex-1 space-y-1">
          <h2 id="planner-title" className="font-bold">
            {HOME_COPY.plannerTitle}
          </h2>
          <p className="text-sm text-muted">{HOME_COPY.plannerDescription}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-pill border border-line bg-surface px-4 py-2 text-sm font-semibold sm:self-center">
          {HOME_COPY.plannerButton}
          <span className="rounded-pill bg-sand px-2 py-0.5 text-xs text-muted">{HOME_COPY.plannerSoon}</span>
        </span>
      </div>
    </section>
  );
}

// AI에게 일정 맡기기 안내. 플래너 화면은 다음 단계에서 만들기 때문에, 발표 중 눌러도 어색하지 않게 버튼 없이 소개만 둡니다.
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
      </div>
    </section>
  );
}

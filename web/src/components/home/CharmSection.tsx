// 제주의 네 가지 매력(사계절 자연·화산섬 지질·해양 레저·한국 문화)과 알뜰 여행 팁.
// 글은 낱말 단위로 줄을 바꾸고(break-keep) 줄 길이를 고르게(text-balance) 맞춥니다.
// "매력을 몰라서 못 온다"는 문제에 답하는 구역이라, 권역 소개보다 먼저 한눈에 보여 줍니다.
import { Flower2, Landmark, Mountain, PiggyBank, Waves, type LucideIcon } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import { BUDGET_TIPS, JEJU_CHARMS, type Charm } from "@/lib/homeData";

const ICONS: Record<Charm["id"], LucideIcon> = { seasons: Flower2, volcano: Mountain, ocean: Waves, culture: Landmark };

export function CharmSection() {
  return (
    <section id="charms" aria-labelledby="charms-title" className="scroll-mt-28 space-y-3">
      <div className="space-y-1">
        <h2 id="charms-title" className="text-lg font-bold">{HOME_COPY.charmsTitle}</h2>
        <p className="mx-auto max-w-2xl text-balance break-keep text-sm text-muted">{HOME_COPY.charmsDescription}</p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {JEJU_CHARMS.map((c) => {
          const Icon = ICONS[c.id];
          return (
            <li key={c.id} className={`charm-card charm-${c.id} space-y-2 rounded-card border border-line p-4`}>
              <p className="flex items-center gap-2 font-bold">
                <Icon size={18} className="text-secondary" aria-hidden="true" />
                {c.title}
              </p>
              <p className="text-pretty break-keep text-sm">{c.body}</p>
              <ul className="flex flex-wrap gap-1.5">
                {c.examples.map((e) => (
                  <li key={e} className="rounded-pill bg-white/75 px-2 py-0.5 text-xs">{e}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      <div className="space-y-2 rounded-card border border-line bg-surface p-4">
        <p className="flex items-center gap-2 font-bold">
          <PiggyBank size={18} className="text-primary" aria-hidden="true" />
          {HOME_COPY.budgetTitle}
        </p>
        <p className="text-pretty break-keep text-sm text-muted">{HOME_COPY.budgetDescription}</p>
        <ul className="list-disc space-y-1 break-keep pl-5 text-sm">
          {BUDGET_TIPS.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <p className="text-xs text-muted">{HOME_COPY.budgetNote}</p>
      </div>
    </section>
  );
}

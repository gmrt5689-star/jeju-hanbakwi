// 왜 지금 제주인가요: 숫자 세 개와 "달걀을 한 바구니에 담지 마라" 이야기.
import { HOME_COPY } from "@/lib/brand";
import { WHY_STATS } from "@/lib/homeData";

export function WhySection() {
  return (
    <section id="why" aria-labelledby="why-title" className="scroll-mt-4 space-y-3">
      <h2 id="why-title" className="text-lg font-bold">
        {HOME_COPY.whyTitle}
      </h2>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {WHY_STATS.map((stat) => (
          <li key={stat.label} className="rounded-card bg-surface p-4 ring-1 ring-line">
            <p className="text-sm text-muted">{stat.label}</p>
            <p className="text-2xl font-extrabold">{stat.value}</p>
            <p className="mt-1 text-xs text-muted">{stat.note}</p>
          </li>
        ))}
      </ul>

      <div className="rounded-card border border-line bg-surface p-4">
        <p className="font-bold">{HOME_COPY.whyProverb}</p>
        <p className="mt-1 text-sm text-muted">{HOME_COPY.whyProverbNote}</p>
      </div>
    </section>
  );
}

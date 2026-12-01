// 마무리: 첫 화면 맨 아래에 발표의 결론을 한 번 더 보여 줍니다.
import { Heart } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";

export function Closing() {
  return (
    <section id="closing" aria-labelledby="closing-title" className="scroll-mt-28">
      <div className="space-y-2 rounded-card border border-line bg-surface p-5 text-center">
        <Heart size={24} className="mx-auto text-primary" aria-hidden="true" />
        <h2 id="closing-title" className="font-bold">
          {HOME_COPY.closingTitle}
        </h2>
        {/* 여행의 의미를 먼저 강조하고, 그다음 제주·한국에 남는 효과로 마무리합니다. */}
        <p className="mx-auto max-w-2xl text-base font-semibold leading-relaxed text-primary">
          {HOME_COPY.closingEmphasis}
        </p>
        <p className="mx-auto max-w-2xl text-sm leading-relaxed">{HOME_COPY.closingText}</p>
      </div>
    </section>
  );
}

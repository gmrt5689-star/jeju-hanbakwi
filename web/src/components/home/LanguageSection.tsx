// 언어 걱정 없이: QR 하나로 어디서나 같은 공식 번역본을 본다는 것을 가장 크게 보여 줍니다.
// 여행 오는 사람은 거의 모두 휴대폰이 있으니, 종이 메뉴 카드보다 "찍으면 열리는 하나의 번역"이 더 확실하기 때문입니다.
import { ArrowRight, CheckCircle2, QrCode, ReceiptText, Smartphone } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import { LANGUAGE_STORY_PHOTO } from "@/lib/homeData";
import { ZoomablePhoto } from "./ZoomablePhoto";

export function LanguageSection() {
  return (
    <section id="language" aria-labelledby="language-title" className="scroll-mt-28 space-y-3">
      <div className="space-y-1">
        <h2 id="language-title" className="text-lg font-bold">
          {HOME_COPY.languageTitle}
        </h2>
        <p className="text-sm text-muted">{HOME_COPY.languageDescription}</p>
      </div>

      {/* 발표자의 경험을 먼저 보여 주고(문제), 바로 아래 QR 공식 번역(해결)으로 이어지게 합니다. */}
      <div className="space-y-2 rounded-card border border-line bg-surface p-4">
        <p className="flex items-center gap-2 font-bold">
          <ReceiptText size={18} className="text-secondary" aria-hidden="true" />
          {HOME_COPY.languageStoryTitle}
        </p>
        <p className="text-sm">{HOME_COPY.languageStory}</p>
        <figure className="max-w-xl space-y-1">
          <div className="relative aspect-[71/30] overflow-hidden rounded-xl ring-1 ring-line">
            <ZoomablePhoto photo={LANGUAGE_STORY_PHOTO} sizes="(min-width: 768px) 576px, 100vw" />
            {/* 번역된 줄 바로 옆에 실제로 산 물건 이름표를 붙입니다. 사진 클릭(크게 보기)을 막지 않게 pointer-events-none. */}
            <ul className="pointer-events-none absolute inset-0" aria-label="번역기가 옮긴 영수증 품목과 실제 물건">
              {HOME_COPY.languageStoryExamples.map(({ translated, actual, x, y }) => (
                <li
                  key={translated}
                  className="absolute flex -translate-y-1/2 items-center gap-0.5 whitespace-nowrap rounded-pill bg-primary px-1.5 py-0.5 text-[9px] font-bold text-white shadow sm:text-[11px]"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <span className="sr-only">“{translated}”, 실제로는</span>
                  <ArrowRight size={10} className="shrink-0" aria-hidden="true" />
                  {actual}
                </li>
              ))}
            </ul>
          </div>
          <figcaption className="text-[11px] text-muted">사진: {LANGUAGE_STORY_PHOTO.credit} (가게·결제 정보는 잘라 냄)</figcaption>
        </figure>
        <p className="text-sm">
          {HOME_COPY.languageStoryReverse.before}{" "}
          <span lang="en" className="rounded bg-sand px-1.5 py-0.5 font-semibold">
            “{HOME_COPY.languageStoryReverse.english}”
          </span>
          {HOME_COPY.languageStoryReverse.after}
        </p>
        <p className="text-sm font-semibold text-primary">{HOME_COPY.languageStoryLesson}</p>
      </div>

      <div>
        <div className="space-y-3 rounded-card bg-surface p-5 ring-2 ring-primary/40">
          <p className="flex items-center gap-2 text-lg font-extrabold">
            <QrCode size={28} className="text-primary" aria-hidden="true" />
            {HOME_COPY.qrTitle}
          </p>
          <p className="flex items-start gap-2 text-sm">
            <Smartphone size={16} className="mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
            {HOME_COPY.qrDescription}
          </p>
          <ul className="space-y-2 text-sm">
            {HOME_COPY.qrPoints.map((point) => (
              <li key={point} className="flex items-start gap-2 font-semibold">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// 언어 걱정 없이: QR 하나로 어디서나 같은 공식 번역본을 본다는 것을 가장 크게 보여 줍니다.
// 여행 오는 사람은 거의 모두 휴대폰이 있으니, 종이 메뉴 카드보다 "찍으면 열리는 하나의 번역"이 더 확실하기 때문입니다.
import { ArrowRight, CheckCircle2, QrCode, ReceiptText, Smartphone } from "lucide-react";
import Link from "next/link";
import { HOME_COPY, MENU_PAGE_COPY } from "@/lib/brand";
import { btnPrimary } from "@/components/ui";
import { LANGUAGE_STORY_PHOTO, SPICE_STORY_PHOTO } from "@/lib/homeData";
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

      {/* 두 번째 경험담: 맵기 오해 → 고추 개수 표시. 실제로 외국인과 이야기하며 느낀 것을 그대로 옮겼습니다. */}
      <div className="space-y-2 rounded-card border border-line bg-surface p-4">
        <p className="flex items-center gap-2 font-bold">
          <span aria-hidden="true">🍜</span>
          {HOME_COPY.spiceStoryTitle}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          {/* 누르면 크게 보고, 눈금 부분을 눌러 확대해 볼 수 있습니다. */}
          <figure className="w-full shrink-0 space-y-1 sm:w-56">
            <div className="relative aspect-square overflow-hidden rounded-xl ring-1 ring-line">
              <ZoomablePhoto photo={SPICE_STORY_PHOTO} sizes="(min-width: 640px) 224px, 100vw" />
              {/* 반원 눈금을 테두리로 감싸고 바로 아래에 이름표: 무엇을 가리키는지 헷갈리지 않게.
                  위치(%)는 원본 사진(1280×1266)에서 눈금이 있는 자리(가로 49~82%, 세로 12.5~29%)입니다.
                  이름표는 눈금 위 빈 테두리에 두어 "육개장" 글자를 가리지 않게 합니다. */}
              <span className="pointer-events-none absolute left-[49%] top-[12.5%] h-[16.5%] w-[33%] rounded-lg border-2 border-primary shadow-[0_0_0_2px_rgba(255,255,255,0.8)]" />
              <span className="pointer-events-none absolute left-[65.5%] top-[3%] -translate-x-1/2 whitespace-nowrap rounded-pill bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
                ↓ {HOME_COPY.spiceGaugeLabel}
              </span>
            </div>
            <figcaption className="text-[11px] text-muted">사진: {SPICE_STORY_PHOTO.credit}</figcaption>
          </figure>
          <div className="space-y-2">
            <p className="text-sm">{HOME_COPY.spiceStory}</p>
            <p className="text-sm font-semibold text-primary">{HOME_COPY.spiceStoryFix}</p>
          </div>
        </div>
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
          {/* 설명만 하지 않고 바로 써 보게: 찍으면 열리는 메뉴 화면(예시)으로 이어집니다. */}
          <Link href="/menu" className={`${btnPrimary} mt-1`}>
            <QrCode size={16} aria-hidden="true" />
            {MENU_PAGE_COPY.open}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

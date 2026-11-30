// 첫 화면 맨 위: 핵심 문장과 버튼 두 개. 버튼은 같은 화면 아래 구역으로 이동합니다.
import { HOME_COPY } from "@/lib/brand";

export function Hero() {
  return (
    <section className="space-y-4 pt-2">
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold md:text-4xl">{HOME_COPY.heroTitle}</h1>
        {/* 영어 제목을 함께 두어 서양 여행자도 첫눈에 알아보게 합니다. */}
        <p lang="en" className="text-lg font-semibold text-secondary">
          {HOME_COPY.heroTitleEn}
        </p>
      </div>
      <p className="max-w-2xl text-muted">{HOME_COPY.heroDescription}</p>
      <div className="flex flex-wrap gap-2">
        <a
          href="#planner"
          className="rounded-pill bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          {HOME_COPY.heroPrimary}
        </a>
        <a
          href="#why"
          className="rounded-pill border border-line bg-surface px-5 py-2.5 text-sm font-semibold hover:border-primary"
        >
          {HOME_COPY.heroSecondary}
        </a>
      </div>
    </section>
  );
}

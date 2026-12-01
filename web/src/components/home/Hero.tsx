// 첫 화면 맨 위: 핵심 문장과 버튼 하나. 버튼은 같은 화면 아래 구역으로 이동합니다.
import { HOME_COPY } from "@/lib/brand";

export function Hero() {
  return (
    <section className="space-y-4 pt-2 text-center">
      <div className="space-y-1">
        {/* 영어 제목을 크게 두어 서양 여행자가 첫눈에 알아보게 하고, 한국어는 부제로 둡니다. */}
        <h1 lang="en" className="text-3xl font-extrabold md:text-4xl">
          {HOME_COPY.heroTitle}
        </h1>
        <p className="text-lg font-semibold text-secondary">{HOME_COPY.heroTitleKo}</p>
      </div>
      {/* 제주를 짧게 소개한 뒤 "그런데 요즘은 줄고 있다"로 끝내, 아래 "왜 넓혀야 할까요?"가 그 답으로 이어지게 합니다 */}
      <p className="mx-auto max-w-2xl text-muted">{HOME_COPY.heroDescription}</p>
      <p className="mx-auto max-w-2xl font-semibold">{HOME_COPY.heroDecline}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <a
          href="#why"
          className="rounded-pill bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          {HOME_COPY.heroSecondary}
        </a>
      </div>
    </section>
  );
}

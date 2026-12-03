// 육해공 제주 먹거리: 땅(육)·바다(해)·날개 달린 것(공) 세 묶음.
// 다양하게 먹는 즐거움이 제주의 큰 장점이라는 점을 보여 줍니다. 바로 위 "언어 걱정 없이"(QR·경험담)로 말 걱정을 푼 뒤에 나오고, 끝의 음식 찾기(여러 언어)로 다시 이어집니다.
import Link from "next/link";
import { ArrowRight, Beef, Drumstick, Fish, Search } from "lucide-react";
import { btnOutline } from "@/components/ui";
import { DISHES_PAGE_COPY, HOME_COPY } from "@/lib/brand";
import { FOOD_GROUPS, FOOD_PHOTOS, type FoodGroup } from "@/lib/homeData";
import { ZoomablePhoto } from "./ZoomablePhoto";

const ICONS: Record<FoodGroup["id"], typeof Beef> = { land: Beef, sea: Fish, air: Drumstick };

export function FoodSection() {
  return (
    <section id="food" aria-labelledby="food-title" className="scroll-mt-28 space-y-3">
      <div className="space-y-1">
        <h2 id="food-title" className="text-lg font-bold">
          {HOME_COPY.foodTitle}
        </h2>
        <p className="text-sm text-muted">{HOME_COPY.foodDescription}</p>
      </div>

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {FOOD_GROUPS.map((group) => {
          const Icon = ICONS[group.id];
          return (
            <li key={group.id} className="space-y-3 rounded-card border border-line bg-surface p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <p>
                  <span className="text-xl font-extrabold">{group.title}</span>{" "}
                  <span className="text-sm text-muted">{group.subtitle}</span>
                  <span role="img" aria-label={group.emoji.label} className="ml-1 text-lg leading-none">
                    {group.emoji.char}
                  </span>
                </p>
              </div>
              <ul className="flex flex-wrap gap-1.5" aria-label={`${group.title} 음식`}>
                {group.items.map((item) => (
                  <li key={item} className="rounded-pill border border-line bg-sand px-3 py-1 text-sm">
                    {item}
                  </li>
                ))}
              </ul>
              <p className="text-sm text-muted">{group.note}</p>
            </li>
          );
        })}
      </ul>

      {/* 실제 음식 사진: 너무 크지 않게 작은 칸으로 한 줄에 늘어놓고, 누르면 크게 볼 수 있습니다. */}
      <ul className="grid grid-cols-4 gap-2 lg:grid-cols-8" aria-label="제주에서 맛볼 수 있는 음식 사진">
        {FOOD_PHOTOS.map(({ name, photo }) => (
          <li key={name} className="overflow-hidden rounded-card border border-line bg-surface">
            <div className="relative aspect-square">
              <ZoomablePhoto photo={photo} sizes="(min-width: 1024px) 13vw, 25vw" />
            </div>
            <p className="px-2 pt-1.5 text-center text-xs font-semibold">{name}</p>
            <p className="truncate px-2 pb-1.5 text-center text-[10px] text-muted">
              {photo.sourceUrl ? (
                <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
                  {photo.credit}
                </a>
              ) : (
                photo.credit
              )}
            </p>
          </li>
        ))}
      </ul>

      {/* 어느 나라 말로 쳐도 공식 번역과 사진이 나오는 음식 찾기(예시)로 이어집니다. */}
      <div className="flex justify-center">
        <Link href="/dishes" className={btnOutline}>
          <Search size={16} aria-hidden="true" />
          {DISHES_PAGE_COPY.open}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

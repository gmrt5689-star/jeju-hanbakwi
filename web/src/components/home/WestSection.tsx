// 서부 한 바퀴: 수월봉(+갈치조림), 산방산과 형제섬, 오설록 녹차밭.
// 공개 라이선스 사진은 저작자·라이선스를 꼭 함께 보여 줘야 하므로 사진 바로 아래에 출처를 둡니다.
import Image from "next/image";
import { BookOpen, ImageOff, MapPin, UtensilsCrossed } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import { WEST_SPOTS, type Photo } from "@/lib/homeData";

function SpotPhoto({ photo, title }: { photo?: Photo; title: string }) {
  if (!photo) {
    // 사진이 없을 때의 대체 그림 (docs/design.md: 부드러운 바탕 + 가운데 작은 아이콘)
    return (
      <div className="flex aspect-[16/9] flex-col items-center justify-center gap-1 bg-gradient-to-br from-primary/10 to-sand text-muted">
        <ImageOff size={24} aria-hidden="true" />
        <span className="text-xs">
          {title} · {HOME_COPY.westNoPhoto}
        </span>
      </div>
    );
  }
  return (
    <figure>
      <div className="relative aspect-[16/9] bg-sand">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <figcaption className="px-4 pt-1 text-[11px] text-muted">
        사진:{" "}
        <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
          {photo.credit}
        </a>
      </figcaption>
    </figure>
  );
}

export function WestSection() {
  return (
    <section id="west" aria-labelledby="west-title" className="scroll-mt-4 space-y-3">
      <div className="space-y-1">
        <h2 id="west-title" className="text-lg font-bold">
          {HOME_COPY.westTitle}
        </h2>
        <p className="text-sm text-muted">{HOME_COPY.westDescription}</p>
      </div>

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {WEST_SPOTS.map((spot) => (
          <li key={spot.id} className="overflow-hidden rounded-card border border-line bg-surface">
            <SpotPhoto photo={spot.photo} title={spot.title} />
            <div className="space-y-3 p-4">
              <div>
                <h3 className="font-bold">{spot.title}</h3>
                <p className="flex items-center gap-1 text-xs text-muted">
                  <MapPin size={12} aria-hidden="true" />
                  {spot.place}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-secondary">{HOME_COPY.westScenery}</p>
                <p className="text-sm">{spot.scenery}</p>
              </div>

              {spot.story && (
                <div className="rounded-xl bg-sand p-3">
                  <p className="flex items-center gap-1 text-xs font-semibold text-secondary">
                    <BookOpen size={12} aria-hidden="true" />
                    {spot.story.title}
                  </p>
                  <p className="text-sm">{spot.story.text}</p>
                </div>
              )}

              {spot.extra && (
                <div className="rounded-xl border border-line p-3">
                  <p className="flex items-center gap-1 text-sm font-semibold">
                    <UtensilsCrossed size={14} className="text-primary" aria-hidden="true" />
                    {spot.extra.title}
                  </p>
                  {spot.extra.nameEn && (
                    <p lang="en" className="text-xs text-secondary">
                      {spot.extra.nameEn}
                    </p>
                  )}
                  <p className="text-sm text-muted">{spot.extra.text}</p>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// 관광지 카드 한 장: 사진(+출처) → 이름·위치 → 경치 → 유래 → 곁들이는 것.
// 공개 라이선스 사진은 저작자·라이선스를 꼭 함께 보여 줘야 하므로 사진 바로 아래에 출처를 둡니다.
import { BookOpen, ImageOff, MapPin, UtensilsCrossed } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import type { Photo, WestSpot } from "@/lib/homeData";
import { ZoomablePhoto } from "./ZoomablePhoto";

function Credit({ photo }: { photo: Photo }) {
  if (!photo.sourceUrl) return <>{photo.credit}</>;
  return (
    <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
      {photo.credit}
    </a>
  );
}

// 사진은 누르면 크게 볼 수 있습니다(ZoomablePhoto).
// 사진이 두 장이면 같은 칸을 반반(5 : 5)으로 나눠 붙입니다. (sidePhoto 가 왼쪽)
function SpotPhoto({ photo, sidePhoto, title }: { photo?: Photo; sidePhoto?: Photo; title: string }) {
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
  const photos = sidePhoto ? [sidePhoto, photo] : [photo];
  return (
    <figure>
      <div className={`grid aspect-[16/9] gap-0.5 bg-sand ${sidePhoto ? "grid-cols-2" : "grid-cols-1"}`}>
        {photos.map((p) => (
          <div key={p.src} className="relative">
            <ZoomablePhoto
              photo={p}
              sizes={sidePhoto ? "(min-width: 768px) 25vw, 50vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
            />
          </div>
        ))}
      </div>
      <figcaption className="px-4 pt-1 text-[11px] text-muted">
        사진:{" "}
        {photos.map((p, i) => (
          <span key={p.src}>
            {i > 0 && " / "}
            <Credit photo={p} />
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

export function SpotCard({ spot }: { spot: WestSpot }) {
  return (
    <article className="overflow-hidden rounded-card border border-line bg-surface">
      <SpotPhoto photo={spot.photo} sidePhoto={spot.sidePhoto} title={spot.title} />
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
    </article>
  );
}

/** id 목록에 맞는 카드를 그 순서대로 그립니다. */
export function SpotCards({ spots, ids }: { spots: WestSpot[]; ids: string[] }) {
  const picked = ids.map((id) => spots.find((s) => s.id === id)).filter((s): s is WestSpot => Boolean(s));
  return (
    <ul className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${picked.length === 3 ? "lg:grid-cols-3" : picked.length === 4 ? "lg:grid-cols-4" : ""}`}>
      {picked.map((spot) => (
        <li key={spot.id}>
          <SpotCard spot={spot} />
        </li>
      ))}
    </ul>
  );
}

"use client";

// 누르면 크게 보는 사진. 카드 안에서는 칸에 맞게 잘려 보이므로, 눌러서 사진 전체를 크게 볼 수 있게 합니다.
// 크게 보기는 서서히 나타나고(globals.css 의 photo-dialog), 그 안에서 보고 싶은 곳을 누르면 그 지점으로 0.7초 동안 천천히 줌인합니다.
// 줌인한 채로 1초 보여 준 뒤 자동으로 원래 크기로 돌아옵니다(그 전에 한 번 더 누르면 바로 돌아옴). 닫으면 줌인도 풀립니다.
// 브라우저 기본 <dialog> 를 써서 라이브러리 없이 만듭니다: Esc·닫기 버튼·사진 바깥 누르기로 닫히고, 열려 있는 동안 뒤 화면은 눌리지 않습니다.
import Image from "next/image";
import { useRef, useState } from "react";
import { X, ZoomIn } from "lucide-react";
import type { Photo } from "@/lib/homeData";

const ZOOM = 3.5; // 누른 곳을 몇 배로 크게 볼지 (너무 키우면 사진 화질보다 커져 흐려집니다)
const ZOOM_MS = 700; // 줌인·줌아웃에 걸리는 시간 (아래 duration-700 과 맞춤)
const HOLD_MS = 1000; // 줌인한 채로 보여 주는 시간. 그다음 자동으로 원래 크기로 돌아옵니다

export function ZoomablePhoto({ photo, sizes }: { photo: Photo; sizes: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(false);
  // 줌인할 지점(사진 칸 안의 % 위치). 줌아웃할 때도 그대로 두어야 사진이 엉뚱한 곳으로 미끄러지지 않습니다.
  const [origin, setOrigin] = useState("50% 50%");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const open = () => {
    stopTimer();
    setZoomed(false);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={`${photo.alt} — 크게 보기`}
        className="group relative block h-full w-full cursor-zoom-in"
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          className="object-cover"
          style={photo.focus ? { objectPosition: photo.focus } : undefined}
        />
        <span className="absolute bottom-2 right-2 rounded-pill bg-surface/90 p-1.5 text-ink opacity-80 transition-opacity group-hover:opacity-100">
          <ZoomIn size={14} aria-hidden="true" />
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={photo.alt}
        onClick={close}
        onClose={() => {
          stopTimer();
          setZoomed(false);
        }}
        className="photo-dialog m-auto max-h-none max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-ink/80"
      >
        <div className="flex h-[90vh] w-[94vw] flex-col items-center justify-center gap-2">
          <div
            className={`relative h-full w-full overflow-hidden ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
            onClick={(event) => {
              event.stopPropagation(); // 사진을 누른 것은 창을 닫지 않고 줌인·줌아웃만 합니다
              stopTimer();
              if (zoomed) return setZoomed(false);
              const box = event.currentTarget.getBoundingClientRect();
              const x = ((event.clientX - box.left) / box.width) * 100;
              const y = ((event.clientY - box.top) / box.height) * 100;
              setOrigin(`${x}% ${y}%`);
              setZoomed(true);
              // 줌인이 끝나고 잠깐 보여 준 뒤 자동으로 원래 크기로 돌아옵니다
              timer.current = setTimeout(() => setZoomed(false), ZOOM_MS + HOLD_MS);
            }}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="94vw"
              className="object-contain transition-transform duration-700 ease-in-out"
              style={{
                transformOrigin: origin,
                transform: zoomed ? `scale(${ZOOM})` : "scale(1)",
              }}
            />
          </div>
          <p className="rounded-pill bg-surface/90 px-3 py-1 text-xs text-ink">사진: {photo.credit}</p>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="닫기"
          className="fixed right-4 top-4 rounded-pill bg-surface p-2 text-ink shadow hover:text-primary"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </dialog>
    </>
  );
}

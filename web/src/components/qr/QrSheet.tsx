// QR 인쇄 모음 화면. 지금 열린 사이트 주소(window.location.origin)로 QR 을 만들므로 브라우저에서만 그립니다.
import Image from "next/image";
import { Printer } from "lucide-react";
import { btnPrimary } from "@/components/ui";
import { QR_SHEET_COPY } from "@/lib/brand";
import { qrSheetItems, qrSvgPath, type QrItem } from "@/lib/qrSheet";

function QrCard({ item }: { item: QrItem }) {
  const { size, d } = qrSvgPath(item.url);
  return (
    <li className="break-inside-avoid overflow-hidden rounded-card border border-line bg-surface">
      {/* 큰 그림(사진, 없으면 권역 색 + 그림 문자)으로 어느 곳인지 먼저 알아보고, 오른쪽 아래 QR 을 찍습니다. */}
      <div className="relative aspect-[4/3]" style={{ background: item.color }}>
        {item.photo && item.sidePhoto ? (
          // 사진 두 장은 반반(왼쪽 sidePhoto, 오른쪽 photo)으로 나눠 붙입니다.
          <div className="absolute inset-0 grid grid-cols-2">
            {[item.sidePhoto, item.photo].map((p) => (
              <div key={p.src} className="relative">
                <Image src={p.src} alt={p.alt} fill sizes="(min-width: 640px) 17vw, 25vw" className="object-cover" style={{ objectPosition: p.focus }} />
              </div>
            ))}
          </div>
        ) : item.photo ? (
          <Image src={item.photo.src} alt={item.photo.alt} fill sizes="(min-width: 640px) 33vw, 50vw" className="object-cover" style={{ objectPosition: item.photo.focus }} />
        ) : (
          <span className="absolute left-3 top-2 text-5xl" aria-hidden="true">{item.emoji}</span>
        )}
        <p className="absolute bottom-2 left-2 max-w-[55%] rounded-lg bg-white/90 px-2 py-1 text-sm font-extrabold leading-tight text-ink">{item.title}</p>
        {/* 둘레 4칸 여백은 QR 규격의 조용한 영역이라 비워 둡니다. 인쇄에서도 검정·흰색 그대로 보이게 색을 고정합니다. */}
        <svg viewBox={`-4 -4 ${size + 8} ${size + 8}`} className="absolute bottom-2 right-2 w-[40%] rounded-md bg-white shadow" role="img" aria-label={`${item.title} QR`} shapeRendering="crispEdges">
          <path d={d} fill="black" />
        </svg>
      </div>
      <p className="break-all px-2 py-1 text-center text-[10px] text-muted">{item.url}</p>
    </li>
  );
}

export function QrSheet() {
  const items = qrSheetItems(window.location.origin);
  const groups = [
    { title: QR_SHEET_COPY.trails, items: items.filter((i) => i.group === "trail") },
    { title: QR_SHEET_COPY.places, items: items.filter((i) => i.group === "place") },
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <p className="text-xs text-muted">{QR_SHEET_COPY.hostNote}</p>
        <button type="button" onClick={() => window.print()} className={btnPrimary}>
          <Printer size={16} aria-hidden="true" />
          {QR_SHEET_COPY.print}
        </button>
      </div>
      {groups.map((g) => (
        <section key={g.title} className="space-y-2">
          <h2 className="font-bold">{g.title}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 print:grid-cols-3">
            {g.items.map((i) => <QrCard key={i.id} item={i} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}

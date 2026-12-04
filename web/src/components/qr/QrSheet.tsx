// QR 인쇄 모음 화면. 지금 열린 사이트 주소(window.location.origin)로 QR 을 만들므로 브라우저에서만 그립니다.
import { Printer } from "lucide-react";
import { btnPrimary } from "@/components/ui";
import { QR_SHEET_COPY } from "@/lib/brand";
import { qrSheetItems, qrSvgPath, type QrItem } from "@/lib/qrSheet";

function QrCard({ item }: { item: QrItem }) {
  const { size, d } = qrSvgPath(item.url);
  return (
    <li className="break-inside-avoid space-y-1 rounded-card border border-line bg-surface p-3 text-center">
      {/* 둘레 4칸 여백은 QR 규격의 조용한 영역이라 비워 둡니다. 인쇄에서도 검정·흰색 그대로 보이게 색을 고정합니다. */}
      <svg viewBox={`-4 -4 ${size + 8} ${size + 8}`} className="mx-auto w-full max-w-40 bg-white" role="img" aria-label={`${item.title} QR`} shapeRendering="crispEdges">
        <path d={d} fill="black" />
      </svg>
      <p className="text-sm font-bold">{item.title}</p>
      <p className="break-all text-[10px] text-muted">{item.url}</p>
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

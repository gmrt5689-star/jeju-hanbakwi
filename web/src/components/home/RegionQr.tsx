// 권역 제목 옆에 두는 작은 QR 자리. 언어 도움 구역의 "QR 하나로 같은 공식 번역"을 권역마다 은근히 다시 보여 줍니다.
// 지금은 "이런 QR 이 놓인다"는 예시라 QR 아이콘으로 자리만 보여 줍니다.
// 실제 QR 을 넣을 때는 배포 사이트의 #legend-{권역} 주소를 담은 그림으로 아이콘을 바꾸면 됩니다.
import { Revised } from "@/components/Revised";
import { QrCode } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";

export function RegionQr({ name }: { name: string }) {
  return (
    <div
      className="ml-auto flex shrink-0 items-center gap-2 rounded-xl bg-surface p-1.5 pr-3 ring-1 ring-line"
      role="note"
      aria-label={`${name} 번역 안내 QR 자리(예시)`}
    >
      <span className="grid size-14 place-items-center rounded-lg border border-dashed border-line bg-sand text-ink sm:size-16">
        <QrCode size={40} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <div className="max-w-36 space-y-0.5">
        <p className="text-xs font-bold text-primary">{HOME_COPY.regionQrLabel}</p>
        <p className="text-[10px] leading-snug text-muted"><Revised text={HOME_COPY.regionQrNote} /></p>
      </div>
    </div>
  );
}

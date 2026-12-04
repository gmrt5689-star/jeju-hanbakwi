// QR 인쇄 모음: 길 안내(한라산·올레·자전거)와 관광지 안내 QR 을 한 장에 모아 인쇄합니다.
import type { Metadata } from "next";
import { QrSheetClient } from "@/components/qr/QrSheetClient";
import { QR_SHEET_COPY } from "@/lib/brand";

export const metadata: Metadata = { title: QR_SHEET_COPY.title };

export default function QrSheetPage() {
  return (
    <div className="space-y-4 py-2">
      <div className="space-y-1">
        <h1 className="text-xl font-bold">{QR_SHEET_COPY.title}</h1>
        <p className="text-sm text-muted">{QR_SHEET_COPY.intro}</p>
      </div>
      <QrSheetClient />
    </div>
  );
}

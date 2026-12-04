// QR 인쇄 모음: 안내판에 붙일 QR 목록과, QR 점 배열을 SVG 경로 한 줄로 바꾸는 순수 함수.
// 주소에 ?lang 을 붙이지 않습니다. 찍는 사람의 휴대폰 언어로 열리게 하려는 것이 목적이기 때문이에요.
import QRCode from "qrcode";
import { PLACE_NAMES } from "./placeI18n";
import { TRAIL_GUIDE_KEYS, TRAIL_GUIDES } from "./trailGuide";

export type QrItem = { id: string; group: "trail" | "place"; title: string; url: string };

export function qrSheetItems(origin: string): QrItem[] {
  const base = origin.replace(/\/+$/, "");
  const trails = TRAIL_GUIDE_KEYS.map((k) => ({
    id: `trail-${k}`, group: "trail" as const, title: TRAIL_GUIDES[k].title.ko, url: `${base}/trail/${k}`,
  }));
  const places = Object.entries(PLACE_NAMES).map(([id, name]) => ({
    id: `place-${id}`, group: "place" as const, title: name.ko, url: `${base}/place/${id}`,
  }));
  return [...trails, ...places];
}

// 검은 칸마다 1×1 사각형을 그립니다. 그림 파일 없이 화면·인쇄 어디서나 선명하게 보입니다.
export function qrSvgPath(text: string): { size: number; d: string } {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
  let d = "";
  for (let r = 0; r < modules.size; r++)
    for (let c = 0; c < modules.size; c++) if (modules.get(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return { size: modules.size, d };
}

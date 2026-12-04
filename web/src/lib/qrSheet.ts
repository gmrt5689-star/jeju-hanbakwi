// QR 인쇄 모음: 안내판에 붙일 QR 목록과, QR 점 배열을 SVG 경로 한 줄로 바꾸는 순수 함수.
// 주소에 ?lang 을 붙이지 않습니다. 찍는 사람의 휴대폰 언어로 열리게 하려는 것이 목적이기 때문이에요.
import QRCode from "qrcode";
import { EAST_SPOTS, NORTH_SPOTS, SOUTH_SPOTS, TRAIL_PHOTOS, WEST_SPOTS, type Photo } from "./homeData";
import { PLACE_NAMES } from "./placeI18n";
import { ROUTE_REGIONS, ROUTE_SPOTS, TRAILS } from "./routeData";
import { TRAIL_GUIDE_KEYS, TRAIL_GUIDES } from "./trailGuide";

// QR 만 있으면 어느 곳인지 구분이 어려워서, 카드마다 사진(없으면 권역 색 + 그림 문자)을 크게 넣습니다.
export type QrItem = { id: string; group: "trail" | "place"; title: string; url: string; emoji: string; color: string; photo?: Photo; sidePhoto?: Photo };

// 명소 소개(홈)의 사진을 같이 씁니다. 두 곳을 한 칸에 묶은 소개는 두 곳 모두 그 사진을 씁니다.
const PHOTO_ALIAS: Record<string, string> = { seongsan: "seongsan-udo", udo: "seongsan-udo", seopjikoji: "seopjikoji-pyoseon", pyoseon: "seopjikoji-pyoseon", geumoreum: "geum-oreum" };
// 두 곳을 한 칸에 묶은 소개(photo = 오른쪽, sidePhoto = 왼쪽)에서 카드마다 서로 다른 사진을 쓰기 위해,
// 성산일출봉·섭지코지는 왼쪽 사진을, 우도·표선은 오른쪽 사진을 씁니다. 같은 사진이 두 번 나오지 않게 하려는 것입니다.
const USE_SIDE = new Set(["seongsan", "seopjikoji"]);
export function placePhoto(id: string): Photo | undefined {
  const key = PHOTO_ALIAS[id] ?? id;
  const spot = [...WEST_SPOTS, ...SOUTH_SPOTS, ...EAST_SPOTS, ...NORTH_SPOTS].find((s) => s.id === key);
  return USE_SIDE.has(id) ? spot?.sidePhoto ?? spot?.photo : spot?.photo;
}

const REGION_COLOR = Object.fromEntries(ROUTE_REGIONS.map((r) => [r.id, r.color])) as Record<string, string>;
function spotLook(id: string) {
  const spot = ROUTE_SPOTS.find((s) => s.id === id);
  return { emoji: spot?.emoji ?? "📍", color: REGION_COLOR[spot?.region ?? "city"], photo: placePhoto(id) };
}

export function qrSheetItems(origin: string): QrItem[] {
  const base = origin.replace(/\/+$/, "");
  const trails = TRAIL_GUIDE_KEYS.map((k) => ({
    id: `trail-${k}`, group: "trail" as const, title: TRAIL_GUIDES[k].title.ko, url: `${base}/trail/${k}`,
    emoji: TRAIL_GUIDES[k].emoji, color: k === "hallasan" ? REGION_COLOR.hallasan : TRAILS[k].color,
    ...TRAIL_PHOTOS[k],
  }));
  const places = Object.entries(PLACE_NAMES).map(([id, name]) => ({
    id: `place-${id}`, group: "place" as const, title: name.ko, url: `${base}/place/${id}`,
    ...spotLook(id),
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

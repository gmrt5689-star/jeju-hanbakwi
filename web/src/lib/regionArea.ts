// 화면의 방향(권역)과 서버·DB 의 지역 이름을 잇는 순수 함수입니다. 화면 없이 테스트합니다.

export type RegionId = "east" | "west" | "south" | "north";

// 첫 화면의 네 권역 → DB 의 area 값 (docs/api.md: 제주시 · 서귀포시 · 동부 · 서부)
const REGION_AREA: Record<RegionId, string> = {
  east: "동부",
  west: "서부",
  south: "서귀포시",
  north: "제주시",
};

/** 권역 아이디로 서버에 보낼 지역 이름을 찾습니다. */
export function areaOf(region: RegionId): string {
  return REGION_AREA[region];
}

/** 사진 출처 글. 저작권이 없는 사진(CC0·퍼블릭 도메인)은 그 사실을 덧붙입니다. 출처가 없으면 빈 글자. */
export function creditLabel(credit: string | null): string {
  if (!credit) return "";
  return /·\s*(CC0|Public domain)\s*$/i.test(credit) ? `${credit} (저작권 없음)` : credit;
}

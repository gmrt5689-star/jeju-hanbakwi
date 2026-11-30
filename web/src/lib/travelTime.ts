// 걸리는 시간을 사람이 읽기 쉬운 글로 바꾸는 순수 함수입니다. 화면 없이 테스트합니다.

/** 분을 "약 50분", "약 1시간", "약 1시간 40분" 처럼 바꿉니다. 0 이하나 숫자가 아니면 빈 글자. */
export function formatMinutes(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return "";
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const rest = rounded % 60;
  if (hours === 0) return `약 ${rest}분`;
  if (rest === 0) return `약 ${hours}시간`;
  return `약 ${hours}시간 ${rest}분`;
}

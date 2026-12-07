// 입장 가능 여부와 붐빔 정도 계산(화면 없이 테스트하는 순수 함수).
// "구글에선 영업 중인데 실제로는 닫혀 있다" 를 막으려면 운영 시간·입장 마감·휴무일을 함께 봐야 해서,
// 문 여는 시간만이 아니라 "마지막 입장" 과 "휴무일 규칙" 까지 따집니다.

export type Schedule = {
  always?: boolean; // 언제든 갈 수 있는 곳(해변·포구 등)
  open?: string; // "09:00"
  lastEntry?: string; // 마지막 입장 "17:00"
  winter?: { open?: string; lastEntry?: string }; // 동절기(10~3월)에만 다른 시간
  closedWeekdays?: number[]; // 0=일 ~ 6=토, 매주 쉬는 요일
  closedNth?: { nth: number; weekday: number }; // 예) 매월 첫째(1) 월요일(1)
  crowd: number[]; // 0~23시 붐빔 정도 0 한산 · 1 보통 · 2 붐빔 · 3 매우 붐빔
  note?: string; // 날씨 등 따로 알아둘 것
};

export type OpenState = "open" | "closing" | "before" | "after" | "dayoff";
export type Status = { state: OpenState; crowd: number | null; message: string };

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** 동절기(10~3월) 여부. 한라산처럼 계절마다 입산 시간이 다른 곳에 씁니다. */
export const isWinter = (date: Date) => date.getMonth() >= 9 || date.getMonth() <= 2;

/** 그 날짜에 적용되는 운영 시간(동절기 값이 있으면 덮어씀). */
export function hoursOf(s: Schedule, date: Date): { open?: string; lastEntry?: string } {
  return isWinter(date) && s.winter ? { open: s.winter.open ?? s.open, lastEntry: s.winter.lastEntry ?? s.lastEntry } : { open: s.open, lastEntry: s.lastEntry };
}

/** 그날이 휴무일인지: 매주 쉬는 요일이거나, "매월 n번째 ○요일" 에 해당하면 휴무. */
export function isDayOff(s: Schedule, date: Date): boolean {
  const wd = date.getDay();
  if (s.closedWeekdays?.includes(wd)) return true;
  if (s.closedNth && s.closedNth.weekday === wd) {
    const nth = Math.floor((date.getDate() - 1) / 7) + 1;
    return nth === s.closedNth.nth;
  }
  return false;
}

/** 입장을 마감하기 이 분 전부터 "곧 입장 마감" 으로 보여 줍니다. */
export const CLOSING_SOON_MIN = 30;

/** 그 시각의 상태. crowd 는 들어갈 수 있을 때만(아니면 null). */
export function statusAt(s: Schedule, date: Date): Status {
  const crowd = s.crowd[date.getHours()] ?? 0;
  if (s.always) return { state: "open", crowd, message: "언제든 갈 수 있어요" };
  if (isDayOff(s, date)) return { state: "dayoff", crowd: null, message: "휴무일이에요" };
  const now = date.getHours() * 60 + date.getMinutes();
  const h = hoursOf(s, date);
  const open = toMin(h.open ?? "00:00");
  const last = toMin(h.lastEntry ?? "23:59");
  if (now < open) return { state: "before", crowd: null, message: `${h.open}에 열어요` };
  if (now > last) return { state: "after", crowd: null, message: `입장 마감 (${h.lastEntry})` };
  if (last - now <= CLOSING_SOON_MIN) return { state: "closing", crowd, message: `곧 입장 마감 (${h.lastEntry})` };
  return { state: "open", crowd, message: `입장 가능 (마지막 입장 ${h.lastEntry})` };
}

export const CROWD_LABEL = ["한산", "보통", "붐빔", "매우 붐빔"];

/** 자주 쓰는 붐빔 모양: 낮에 붐비는 관광지 / 오후에 붐비는 해변 / 해돋이 때도 붐비는 곳 */
export function crowdShape(kind: "attraction" | "beach" | "sunrise"): number[] {
  return Array.from({ length: 24 }, (_, h) => {
    if (kind === "beach") return h >= 13 && h <= 16 ? 2 : h >= 10 && h <= 18 ? 1 : 0;
    if (kind === "sunrise") return h >= 5 && h <= 7 ? 2 : h >= 10 && h <= 14 ? 3 : h >= 8 && h <= 17 ? 1 : 0;
    return h >= 11 && h <= 14 ? 2 : h >= 9 && h <= 17 ? 1 : 0;
  });
}

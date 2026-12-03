// 서버(api)를 부르는 곳은 이 파일 하나입니다. 화면은 여기 함수만 씁니다. (AGENTS.md: 화면에서 fetch 를 직접 부르지 않음)
import type { Spot } from "./types";

// .env.local 의 NEXT_PUBLIC_API_URL. 비어 있으면 내 PC 의 서버(8000)를 부릅니다.
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

/** 서버가 오류를 돌려줬거나(status) 서버에 닿지 못했을 때(status 0) 던지는 오류. */
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { signal });
  } catch (error) {
    if ((error as Error).name === "AbortError") throw error;
    throw new ApiError(0, "서버에 연결할 수 없어요. 서버가 켜져 있는지 확인해 주세요.");
  }
  if (!res.ok) throw new ApiError(res.status, "불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.");
  return (await res.json()) as T;
}

// 서버가 쪽 번호 대신 커서(next_cursor)로 이어 받는 방식이라 응답 모양을 docs/api.md 에 맞춥니다.
export type SpotList = { items: Spot[]; next_cursor: number | null; total: number | null; size: number };

/** 관광지 목록. area 가 있으면 그 지역만. (docs/api.md GET /spots) */
export function fetchSpots(params: { area?: string; size?: number }, signal?: AbortSignal): Promise<SpotList> {
  const query = new URLSearchParams();
  if (params.area) query.set("area", params.area);
  if (params.size) query.set("size", String(params.size));
  const qs = query.toString();
  return getJson<SpotList>(`/spots${qs ? `?${qs}` : ""}`, signal);
}

// ---- 제주 여행 도우미 챗봇 (docs/api.md POST /chat) ----
export type ChatTurn = { role: "user" | "model"; text: string };
export type ChatReply = { answer: string; sources: Spot[] };

/** 상태 번호를 손님이 읽을 안내 글로 바꿉니다. 서버가 꺼져 있으면 status 0. */
export function chatErrorMessage(status: number): string {
  if (status === 0) return "서버에 연결할 수 없어요. 잠시 뒤 다시 물어봐 주세요.";
  if (status === 503) return "지금은 도우미가 쉬고 있어요. (AI 키가 설정되지 않았어요)";
  if (status === 422) return "질문이 너무 길어요. 300자 안으로 줄여 주세요.";
  return "도우미가 답하지 못했어요. 잠시 뒤 다시 물어봐 주세요.";
}

/** 질문 하나를 보내고 답을 받습니다. 앞선 대화(history)를 함께 보내야 앞 이야기를 기억합니다. */
export async function postChat(message: string, history: ChatTurn[], signal?: AbortSignal): Promise<ChatReply> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
      signal,
    });
  } catch (error) {
    if ((error as Error).name === "AbortError") throw error;
    throw new ApiError(0, chatErrorMessage(0));
  }
  if (!res.ok) throw new ApiError(res.status, chatErrorMessage(res.status));
  return (await res.json()) as ChatReply;
}

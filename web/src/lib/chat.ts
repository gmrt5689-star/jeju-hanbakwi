// 챗봇 화면의 계산(순수 함수). 화면 없이 테스트합니다.
import type { ChatTurn } from "./api";
import type { Spot } from "./types";

export const CHAT_MAX_CHARS = 300; // 서버 한도와 같게(docs/api.md)
export const CHAT_HISTORY_LIMIT = 10;
const TURN_MAX_CHARS = 1000;

/** 대화 창의 말풍선 하나. error 는 답 대신 보여 준 안내 글(서버에 다시 보내지 않음). */
export type ChatMessage = { role: "user" | "model"; text: string; sources?: Spot[]; error?: boolean };

/** 서버에 보낼 앞선 대화: 오류 안내는 빼고, 최근 10개만, 한 줄은 1000자까지. */
export function toHistory(messages: ChatMessage[]): ChatTurn[] {
  return messages
    .filter((m) => !m.error)
    .slice(-CHAT_HISTORY_LIMIT)
    .map((m) => ({ role: m.role, text: m.text.slice(0, TURN_MAX_CHARS) }));
}

/** 보낼 수 있는 질문인지: 비어 있지 않고 300자 이하, 답을 기다리는 중이 아님. */
export function canSend(text: string, busy: boolean): boolean {
  const t = text.trim();
  return !busy && t.length > 0 && t.length <= CHAT_MAX_CHARS;
}

/** 답 글을 줄 단위로 나눕니다. "- " 로 시작하는 줄은 목록으로 그립니다. */
export function splitAnswer(text: string): { bullet: boolean; text: string }[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => (/^[-*•]\s+/.test(line) ? { bullet: true, text: line.replace(/^[-*•]\s+/, "") } : { bullet: false, text: line }));
}

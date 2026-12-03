"use client";

// 챗봇 대화 상태: 말풍선 목록, 답을 기다리는 중인지. 대화는 이 화면(브라우저 탭)에만 있고 서버에 저장하지 않습니다.
// 창을 닫았다 열어도 대화가 남도록 상태는 단추가 아니라 이 훅을 쓰는 바깥 컴포넌트에 둡니다.
import { useCallback, useRef, useState } from "react";
import { ApiError, postChat } from "@/lib/api";
import { canSend, toHistory, type ChatMessage } from "@/lib/chat";

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!canSend(text, busy)) return;
      const history = toHistory(messages);
      setMessages((m) => [...m, { role: "user", text }]);
      setBusy(true);
      controller.current = new AbortController();
      try {
        const reply = await postChat(text, history, controller.current.signal);
        setMessages((m) => [...m, { role: "model", text: reply.answer, sources: reply.sources }]);
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        const message = error instanceof ApiError ? error.message : "알 수 없는 오류가 났어요.";
        setMessages((m) => [...m, { role: "model", text: message, error: true }]);
      } finally {
        setBusy(false);
      }
    },
    [busy, messages],
  );

  // "새 대화": 기다리던 답은 취소하고 말풍선을 비웁니다.
  const reset = useCallback(() => {
    controller.current?.abort();
    setMessages([]);
    setBusy(false);
  }, []);

  return { messages, busy, send, reset };
}

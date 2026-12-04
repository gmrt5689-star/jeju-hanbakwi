"use client";

// 제주 여행 도우미 챗봇. 모든 화면 오른쪽 아래의 💬 단추를 누르면 대화 창이 열립니다.
// 답 아래에는 AI 가 말한 관광지(우리 DB 에 있는 곳만)를 카드로 붙여, 눌러서 상세로 갈 수 있게 합니다.
// 좁은 화면에서는 하단 탭 위에 단추를 띄웁니다.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { CHAT_COPY } from "@/lib/brand";
import { CHAT_MAX_CHARS, canSend, splitAnswer } from "@/lib/chat";
import { useChat } from "@/hooks/useChat";

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const { messages, busy, send, reset } = useChat();
  const bottom = useRef<HTMLDivElement>(null);

  // 새 말풍선이 생기면 맨 아래로 내려 보여 줍니다.
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages, busy, open]);

  const submit = (value: string) => {
    if (!canSend(value, busy)) return;
    setText("");
    void send(value);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={CHAT_COPY.open}
        className="print:hidden fixed bottom-20 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-ink/20 hover:bg-primary-dark md:bottom-6"
      >
        <MessageCircle size={26} aria-hidden="true" />
      </button>
    );
  }

  return (
    <section
      role="dialog"
      aria-label={CHAT_COPY.title}
      className="fixed inset-x-2 bottom-20 z-50 flex max-h-[70vh] flex-col overflow-hidden rounded-card bg-surface shadow-2xl shadow-ink/20 ring-1 ring-line md:inset-x-auto md:bottom-6 md:right-6 md:w-96"
    >
      <header className="flex items-center gap-2 bg-ink px-4 py-3 text-white">
        <div className="flex-1">
          <p className="font-bold">{CHAT_COPY.title}</p>
          <p className="text-[11px] text-white/70">{CHAT_COPY.subtitle}</p>
        </div>
        <button type="button" onClick={reset} aria-label={CHAT_COPY.reset} title={CHAT_COPY.reset} className="rounded-full p-1.5 hover:bg-white/10">
          <RotateCcw size={16} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => setOpen(false)} aria-label={CHAT_COPY.close} className="rounded-full p-1.5 hover:bg-white/10">
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-3" aria-live="polite">
        <p className="rounded-2xl rounded-tl-sm bg-sand p-3 text-sm">{CHAT_COPY.greeting}</p>
        {messages.length === 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="예시 질문">
            {CHAT_COPY.examples.map((q) => (
              <li key={q}>
                <button type="button" onClick={() => submit(q)} className="rounded-pill bg-surface px-3 py-1.5 text-xs font-semibold ring-1 ring-line hover:bg-sand">
                  {q}
                </button>
              </li>
            ))}
          </ul>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <p key={i} className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-primary px-3 py-2 text-sm text-white">
              {m.text}
            </p>
          ) : (
            <div key={i} className={`max-w-[90%] space-y-2 rounded-2xl rounded-tl-sm p-3 text-sm ${m.error ? "bg-alert/10 text-alert" : "bg-sand"}`}>
              {splitAnswer(m.text).map((line, j) =>
                line.bullet ? (
                  <p key={j} className="flex gap-1.5">
                    <span aria-hidden="true">•</span>
                    {line.text}
                  </p>
                ) : (
                  <p key={j}>{line.text}</p>
                ),
              )}
              {m.sources && m.sources.length > 0 && (
                <ul className="flex flex-wrap gap-1.5 pt-1" aria-label="답에 나온 관광지">
                  {m.sources.map((s) => (
                    <li key={s.id}>
                      <Link href={`/spots/${s.id}`} className="inline-block rounded-pill bg-surface px-2.5 py-1 text-xs font-semibold text-ink ring-1 ring-line hover:ring-primary">
                        📍 {s.title} <span className="text-muted">· {s.area}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ),
        )}
        {busy && <p className="w-fit animate-pulse rounded-2xl bg-sand px-3 py-2 text-sm text-muted">{CHAT_COPY.thinking}</p>}
        <div ref={bottom} />
      </div>

      <form
        className="space-y-1 border-t border-line p-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
      >
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={CHAT_MAX_CHARS}
            placeholder={CHAT_COPY.placeholder}
            aria-label={CHAT_COPY.placeholder}
            className="min-w-0 flex-1 rounded-pill border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
          />
          <button
            type="submit"
            disabled={!canSend(text, busy)}
            aria-label={CHAT_COPY.send}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white disabled:opacity-40"
          >
            <Send size={16} aria-hidden="true" />
          </button>
        </div>
        <p className="px-2 text-[10px] text-muted">{CHAT_COPY.notice}</p>
      </form>
    </section>
  );
}

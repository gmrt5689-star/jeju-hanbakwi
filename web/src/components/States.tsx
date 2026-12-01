// 로딩 · 빈 결과 · 오류 — 모든 화면이 같은 모양으로 상태를 보여 주도록 모았습니다.
import { AlertCircle, Loader2, SearchX } from "lucide-react";

/** 오류. 서버가 꺼져 있어도 화면이 죽지 않고 이 안내와 "다시 시도" 버튼을 보여 줍니다. */
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-2 py-12 text-center">
      <AlertCircle size={32} className="text-primary" aria-hidden="true" />
      <p className="font-semibold">불러오지 못했어요</p>
      <p className="text-sm text-muted">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 rounded-pill border border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-primary"
        >
          다시 시도
        </button>
      )}
    </div>
  );
}

export function Loading({ text = "불러오는 중이에요..." }: { text?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-16 text-muted">
      <Loader2 className="animate-spin" size={20} aria-hidden="true" />
      {text}
    </div>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-16 text-center">
      <SearchX size={32} className="text-muted" aria-hidden="true" />
      <p className="font-semibold">{title}</p>
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
  );
}

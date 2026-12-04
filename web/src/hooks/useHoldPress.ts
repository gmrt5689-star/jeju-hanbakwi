"use client";

// 꾹 누르기: 누르고 있는 동안 0→1 로 차오르고, 다 차면 onDone(id). 중간에 손을 떼거나 밖으로 나가면 취소.
// pointer 이벤트라 손가락(모바일)과 마우스(컴퓨터)를 함께 받습니다.
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { holdRatio, STAMP_HOLD_MS } from "@/lib/trailStamps";

export function useHoldPress(onDone: (id: string) => void, ms = STAMP_HOLD_MS) {
  // 지금 누르고 있는 칸과 채워진 정도(그리기용)
  const [holding, setHolding] = useState<{ id: string; ratio: number } | null>(null);
  // 다 찼는지는 타이머로 정합니다(requestAnimationFrame 은 숨은 탭·바쁜 휴대폰 브라우저에서 멈추거나 느려져 도장이 안 찍힐 수 있어서).
  // 차오르는 둘레 그리기만 짧은 간격으로 갱신합니다.
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const ticker = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  // 꾹 눌러 끝난 직후 따라오는 click 은 무시합니다(짧게 누르기와 겹치지 않게).
  const fired = useRef(false);

  const clear = () => {
    clearTimeout(timer.current);
    clearInterval(ticker.current);
  };
  const stop = () => {
    clear();
    setHolding(null);
  };
  useEffect(() => clear, []);

  const start = (id: string) => {
    clear();
    const t0 = Date.now();
    setHolding({ id, ratio: 0 });
    ticker.current = setInterval(() => setHolding({ id, ratio: holdRatio(Date.now() - t0, ms) }), 50);
    timer.current = setTimeout(() => {
      clear();
      setHolding(null);
      fired.current = true;
      onDone(id);
    }, ms);
  };

  /** 칸 하나에 붙일 이벤트. onTap 은 짧게 눌렀을 때(꾹 누르기가 아닐 때)만. */
  const bind = (id: string, onTap?: () => void) => ({
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0) return;
      fired.current = false;
      start(id);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    // 휴대폰에서 꾹 누르면 뜨는 메뉴(복사 등)를 막습니다.
    onContextMenu: (e: MouseEvent) => e.preventDefault(),
    onClick: () => {
      if (fired.current) {
        fired.current = false;
        return;
      }
      onTap?.();
    },
  });

  return { holding, bind };
}

// 맵기 표시: 고추 4개 중 몇 개가 켜졌는지 + 그 언어로 된 단계 이름.
// 컵라면의 나트륨 숫자 눈금과 헷갈리지 않게 숫자는 쓰지 않고, 고추 그림과 말로만 보여 줍니다.
import { SPICE_MAX, SPICE_UI, clampSpice, spiceLabel } from "@/lib/spice";
import type { MenuLang } from "@/lib/menuData";

// 단계가 올라갈수록 진해지는 색: 안 매움은 바다 틸(안심), 매울수록 경고 색.
const TONE = [
  "bg-secondary/10 text-secondary",
  "bg-primary/10 text-primary-dark",
  "bg-primary/15 text-primary-dark",
  "bg-alert/15 text-alert",
  "bg-alert text-white",
];

export function SpiceMeter({ level, lang }: { level: number; lang: MenuLang }) {
  const n = clampSpice(level);
  const label = spiceLabel(n, lang);
  return (
    <span
      lang={lang}
      className={`inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-[11px] font-bold ${TONE[n]}`}
      title={`${SPICE_UI[lang].title}: ${label}`}
    >
      <span className="sr-only">{SPICE_UI[lang].title}: </span>
      <span aria-hidden="true" className="text-xs tracking-[-0.2em]">
        {Array.from({ length: SPICE_MAX }, (_, i) => (
          <span key={i} className={i < n ? "" : "opacity-20 grayscale"}>
            🌶️
          </span>
        ))}
      </span>
      {label}
    </span>
  );
}

// "시원한 맛" 표시: 그 나라 말로 가장 가까운 느낌을 적고, 누르거나 올리면 뜻을 풀어 줍니다.
import type { MenuLang } from "@/lib/menuData";
import { SIWON_UI } from "@/lib/siwon";

export function SiwonTag({ lang }: { lang: MenuLang }) {
  const ui = SIWON_UI[lang];
  return (
    <span
      lang={lang}
      title={ui.note}
      className="inline-flex items-center gap-1 rounded-pill bg-secondary/10 px-2 py-0.5 text-[11px] font-bold text-secondary"
    >
      <span aria-hidden="true">😌</span>
      {ui.tag}
    </span>
  );
}

/** 뜻 풀이 상자: 시원한 맛 요리가 화면에 있을 때 위쪽에 한 번 보여 줍니다. */
export function SiwonNote({ lang }: { lang: MenuLang }) {
  const ui = SIWON_UI[lang];
  return (
    <div lang={lang} className="mx-auto flex max-w-2xl gap-2 rounded-xl bg-secondary/10 px-3 py-2 text-xs leading-relaxed">
      <span aria-hidden="true">😌</span>
      <p>
        <b className="text-secondary">{ui.title}</b> — {ui.note}
      </p>
    </div>
  );
}

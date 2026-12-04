"use client";

// QR 로 여는 길 안내(한라산 등반 · 올레길 · 자전거 섬 일주). 들머리·안내판의 QR 을 찍으면 휴대폰에 이 화면이 열립니다.
// 주소에 ?lang= 이 없으면 휴대폰 언어로 엽니다. 위의 언어 단추로 언제든 바꿀 수 있어요.
import { useState } from "react";
import { Info, Languages, Phone, ShieldCheck } from "lucide-react";
import { LANG_LABEL, MENU_LANGS, type MenuLang } from "@/lib/menuData";
import { browserLang, TRAIL_GUIDE_UI, TRAIL_GUIDES, type TrailGuideKey } from "@/lib/trailGuide";

export function TrailGuide({ k, initialLang }: { k: TrailGuideKey; initialLang?: string | null }) {
  const fromUrl = MENU_LANGS.includes(initialLang as MenuLang);
  const [lang, setLang] = useState<MenuLang>(() => (fromUrl ? (initialLang as MenuLang) : browserLang(navigator.languages ?? [navigator.language])));
  const [auto, setAuto] = useState(!fromUrl);
  const g = TRAIL_GUIDES[k];
  const ui = TRAIL_GUIDE_UI[lang];

  return (
    <div lang={lang} className="mx-auto w-full max-w-md overflow-hidden rounded-[28px] bg-surface shadow-2xl shadow-ink/10 ring-1 ring-line">
      <header className="space-y-2 bg-ink px-5 pb-5 pt-6 text-white">
        <p className="inline-flex items-center gap-1.5 rounded-pill bg-white/10 px-2.5 py-1 text-[11px] font-semibold">
          <ShieldCheck size={13} className="text-primary" aria-hidden="true" />
          {ui.badge}
        </p>
        <h2 className="text-2xl font-extrabold leading-tight">
          <span aria-hidden="true">{g.emoji} </span>
          {g.title[lang]}
        </h2>
        {lang !== "ko" && (
          <p lang="ko" className="text-sm text-white/70">
            {g.title.ko}
          </p>
        )}
      </header>

      {/* 언어 고르기 */}
      <div className="space-y-1 border-b border-line px-3 py-2">
        <div role="radiogroup" aria-label="Language" className="grid grid-cols-5 gap-1 rounded-pill bg-sand p-1">
          {MENU_LANGS.map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={lang === l}
              lang={l}
              onClick={() => {
                setLang(l);
                setAuto(false);
              }}
              className={`rounded-pill py-1.5 text-xs font-semibold transition-colors ${lang === l ? "bg-primary text-white shadow" : "text-muted hover:text-ink"}`}
            >
              {LANG_LABEL[l]}
            </button>
          ))}
        </div>
        {auto && (
          <p className="flex items-center justify-center gap-1 text-[11px] text-muted">
            <Languages size={12} aria-hidden="true" />
            {ui.auto}
          </p>
        )}
      </div>

      <div className="space-y-4 p-5">
        <p className="text-base font-semibold leading-relaxed">{g.summary[lang]}</p>

        <section className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-bold text-muted">
            <Info size={13} aria-hidden="true" />
            {ui.tips}
          </p>
          <ul className="space-y-1.5 text-sm">
            {g.tips.map((tip, i) => (
              <li key={i} className="flex gap-2 rounded-xl bg-sand px-3 py-2">
                <span className="font-bold text-primary">{i + 1}</span>
                {tip[lang]}
              </li>
            ))}
          </ul>
        </section>

        {/* 안전: 전화 번호는 눌러서 바로 걸 수 있게 */}
        <section className="space-y-1.5 rounded-xl bg-secondary/10 p-3 text-sm">
          <p className="font-bold text-secondary">{g.safety.title[lang]}</p>
          <p>{g.safety.body[lang]}</p>
          <a href={`tel:${g.safety.tel}`} className="inline-flex items-center gap-1 rounded-pill bg-secondary px-3 py-1 text-xs font-bold text-white">
            <Phone size={12} aria-hidden="true" />
            {ui.call} {g.safety.tel}
          </a>
        </section>
      </div>
    </div>
  );
}

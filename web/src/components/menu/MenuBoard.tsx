"use client";

// QR 로 연 메뉴(예시). 휴대폰 화면처럼 좁은 판 하나에 담아, 발표에서 "찍으면 이렇게 열린다"를 그대로 보여 줍니다.
// 언어를 바꾸면 가게 이름·메뉴·재료·안내 문구가 모두 그 언어로 바뀌고(같은 공식 번역본),
// 빼고 싶은 재료를 고르면 그 재료가 든 메뉴는 사라지지 않고 흐려지며 뒤로 가고 경고가 붙습니다.
import Image from "next/image";
import { Check, HandPlatter, Leaf, ShieldCheck, TriangleAlert } from "lucide-react";
import { SaucePairing } from "@/components/SaucePairing";
import { SpiceMeter } from "@/components/SpiceMeter";
import { SPICE_UI } from "@/lib/spice";
import { useMenuFilter } from "@/hooks/useMenuFilter";
import { conflictsOf, formatPrice, isEdible } from "@/lib/menu";
import { ALLERGEN_LABEL, ALLERGENS, LANG_LABEL, MACHINE_SHOP_NAME, MENU_LANGS, MENU_UI } from "@/lib/menuData";

export function MenuBoard({ initialLang }: { initialLang?: string | null }) {
  const { lang, setLang, excluded, toggleAllergen, veganOnly, toggleVegan, mildOnly, toggleMild, items } =
    useMenuFilter(initialLang);
  const ui = MENU_UI[lang];
  const blocked = items.filter((i) => !isEdible(i, excluded, veganOnly, mildOnly)).length;

  return (
    <div
      lang={lang}
      className="mx-auto w-full max-w-md overflow-hidden rounded-[28px] bg-surface shadow-2xl shadow-ink/10 ring-1 ring-line"
    >
      {/* 가게 이름 띠: 영어일 때는 기계 번역이었다면 나왔을 이름을 지운 줄로 함께 보여 줍니다. */}
      <header className="space-y-2 bg-ink px-5 pb-5 pt-6 text-white">
        <p className="inline-flex items-center gap-1.5 rounded-pill bg-white/10 px-2.5 py-1 text-[11px] font-semibold">
          <ShieldCheck size={13} className="text-primary" aria-hidden="true" />
          {ui.badge}
        </p>
        <h2 className="text-2xl font-extrabold leading-tight">{ui.shop}</h2>
        {lang === "en" && (
          <p className="text-xs text-white/60">
            <span className="mr-1">Machine translation:</span>
            <del className="decoration-primary decoration-2">{MACHINE_SHOP_NAME}</del>
          </p>
        )}
      </header>

      {/* 언어 고르기: 맨 위에 붙어 있어 스크롤해도 바로 바꿀 수 있습니다. */}
      <div className="sticky top-0 z-10 border-b border-line bg-surface/95 px-3 py-2 backdrop-blur">
        <div role="radiogroup" aria-label={ui.language} className="grid grid-cols-5 gap-1 rounded-pill bg-sand p-1">
          {MENU_LANGS.map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={lang === l}
              lang={l}
              onClick={() => setLang(l)}
              className={`rounded-pill py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                lang === l ? "bg-primary text-white shadow" : "text-muted hover:text-ink"
              }`}
            >
              {LANG_LABEL[l]}
            </button>
          ))}
        </div>
      </div>

      {/* 맵기 안내: 숫자 눈금이 아니라 고추 개수이고, 한국 사람 입맛 기준이라는 점 */}
      <p className="mx-4 mt-4 flex gap-2 rounded-xl bg-primary/10 px-3 py-2 text-[11px] leading-relaxed text-ink">
        <span aria-hidden="true">🌶️</span>
        {SPICE_UI[lang].note}
      </p>

      {/* 빼고 싶은 재료 */}
      <section className="space-y-2 px-4 pt-4" aria-label={ui.filterTitle}>
        <p className="text-xs font-bold text-muted">{ui.filterTitle}</p>
        <div className="flex flex-wrap gap-1.5">
          {ALLERGENS.map((a) => {
            const on = excluded.includes(a);
            return (
              <button
                key={a}
                type="button"
                aria-pressed={on}
                onClick={() => toggleAllergen(a)}
                className={`inline-flex items-center gap-1 rounded-pill border px-2.5 py-1 text-xs font-medium transition-colors ${
                  on ? "border-alert bg-alert text-white" : "border-line bg-surface text-ink hover:border-alert/50"
                }`}
              >
                {on && <Check size={12} aria-hidden="true" />}
                {ALLERGEN_LABEL[a][lang]}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={veganOnly}
            onClick={toggleVegan}
            className={`inline-flex items-center gap-1 rounded-pill border px-2.5 py-1 text-xs font-semibold transition-colors ${
              veganOnly ? "border-secondary bg-secondary text-white" : "border-secondary/40 text-secondary hover:border-secondary"
            }`}
          >
            <Leaf size={12} aria-hidden="true" />
            {ui.veganOnly}
          </button>
          <button
            type="button"
            aria-pressed={mildOnly}
            onClick={toggleMild}
            className={`inline-flex items-center gap-1 rounded-pill border px-2.5 py-1 text-xs font-semibold transition-colors ${
              mildOnly ? "border-primary bg-primary text-white" : "border-primary/40 text-primary-dark hover:border-primary"
            }`}
          >
            <span aria-hidden="true">🌶️</span>
            {SPICE_UI[lang].mildOnly}
          </button>
        </div>
        <p
          className={`flex items-center gap-1.5 text-xs font-semibold text-alert transition-opacity ${blocked ? "opacity-100" : "opacity-0"}`}
          aria-live="polite"
        >
          <TriangleAlert size={13} aria-hidden="true" />
          {blocked ? ui.conflictCount(blocked) : " "}
        </p>
      </section>

      {/* 메뉴 목록 */}
      <ul className="space-y-2.5 px-4 pb-4 pt-1">
        {items.map((item) => {
          const hits = conflictsOf(item, excluded);
          const ok = isEdible(item, excluded, veganOnly, mildOnly);
          return (
            <li
              key={item.id}
              className={`flex gap-3 rounded-card border p-2.5 transition-all duration-300 ${
                ok ? "border-line bg-surface" : "border-alert/40 bg-alert/5 opacity-50 grayscale-[60%]"
              }`}
            >
              <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-sand">
                {item.photo ? (
                  <Image src={item.photo} alt="" fill sizes="80px" className="object-cover" />
                ) : (
                  <span className="grid size-full place-items-center text-3xl" aria-hidden="true">
                    {item.emoji}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold leading-snug">{item.name[lang]}</p>
                  <p className="shrink-0 text-sm font-bold text-primary tabular-nums">{formatPrice(item.price, lang)}</p>
                </div>
                {/* 한국어 이름을 작게 함께: 손님이 가리키면 직원이 바로 알아봅니다. */}
                {lang !== "ko" && (
                  <p lang="ko" className="text-[11px] text-muted">
                    {item.name.ko}
                  </p>
                )}
                <p className="text-xs leading-relaxed text-muted">{item.desc[lang]}</p>
                <div className="flex flex-wrap items-center gap-1 pt-0.5">
                  <SpiceMeter level={item.spice} lang={lang} />
                  {item.vegan && (
                    <span className="inline-flex items-center gap-0.5 rounded-pill bg-secondary/10 px-2 py-0.5 text-[10px] font-bold text-secondary">
                      <Leaf size={10} aria-hidden="true" />
                      {ui.vegan}
                    </span>
                  )}
                  {hits.length > 0 && (
                    <span className="inline-flex items-center gap-0.5 rounded-pill bg-alert px-2 py-0.5 text-[10px] font-bold text-white">
                      <TriangleAlert size={10} aria-hidden="true" />
                      {ui.contains}: {hits.map((a) => ALLERGEN_LABEL[a][lang]).join(", ")}
                    </span>
                  )}
                </div>
                <SaucePairing ids={item.sauces} lang={lang} />
              </div>
            </li>
          );
        })}
      </ul>

      <footer className="flex items-center justify-center gap-2 border-t border-line bg-sand px-4 py-3 text-xs font-semibold text-ink">
        <HandPlatter size={15} className="text-primary" aria-hidden="true" />
        {ui.showStaff}
      </footer>
    </div>
  );
}

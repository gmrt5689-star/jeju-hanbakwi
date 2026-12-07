"use client";

// QR 로 여는 관광지 안내(예시). 입구 안내판의 QR 을 찍으면 휴대폰에 이 화면이 열립니다.
// 손님의 언어로 "지금 들어갈 수 있는지 · 붐비는지 · 언제 여는지" 를 한눈에 보여 주는 것이 목적입니다.
// 지금 시각으로 계산하므로 브라우저에서만 그립니다(PlaceGuideClient 참고).
import { useState } from "react";
import { Clock, Languages, ShieldCheck, TriangleAlert, Users } from "lucide-react";
import { LANG_LABEL, MENU_LANGS, type MenuLang } from "@/lib/menuData";
import { statusAt, type OpenState } from "@/lib/openStatus";
import { PLACE_NAMES, PLACE_NOTES, PLACE_UI, statusText } from "@/lib/placeI18n";
import { ROUTE_SPOTS, SPOT_SCHEDULES } from "@/lib/routeData";
import { browserLang, TRAIL_GUIDE_UI } from "@/lib/trailGuide";

const STATE_BG: Record<OpenState, string> = {
  open: "var(--color-secondary)",
  closing: "var(--color-primary)",
  before: "var(--color-muted)",
  after: "var(--color-muted)",
  dayoff: "var(--color-alert)",
};

export function PlaceGuide({ id, initialLang }: { id: string; initialLang?: string | null }) {
  // 주소에 ?lang= 이 없으면 휴대폰 언어로(QR 길 안내와 같은 규칙)
  const fromUrl = MENU_LANGS.includes(initialLang as MenuLang);
  const [lang, setLang] = useState<MenuLang>(() => (fromUrl ? (initialLang as MenuLang) : browserLang(navigator.languages ?? [navigator.language])));
  const [auto, setAuto] = useState(!fromUrl);
  const [now] = useState(() => new Date());
  const spot = ROUTE_SPOTS.find((s) => s.id === id)!;
  const schedule = SPOT_SCHEDULES[id];
  const ui = PLACE_UI[lang];
  const status = statusAt(schedule, now);
  const note = PLACE_NOTES[id]?.[lang];
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  return (
    <div lang={lang} className="mx-auto w-full max-w-md overflow-hidden rounded-[28px] bg-surface shadow-2xl shadow-ink/10 ring-1 ring-line">
      <header className="space-y-2 bg-ink px-5 pb-5 pt-6 text-white">
        <p className="inline-flex items-center gap-1.5 rounded-pill bg-white/10 px-2.5 py-1 text-[11px] font-semibold">
          <ShieldCheck size={13} className="text-primary" aria-hidden="true" />
          {ui.badge}
        </p>
        <h2 className="text-2xl font-extrabold leading-tight">
          <span aria-hidden="true">{spot.emoji} </span>
          {PLACE_NAMES[id][lang]}
        </h2>
        {lang !== "ko" && (
          <p lang="ko" className="text-sm text-white/70">
            {PLACE_NAMES[id].ko}
          </p>
        )}
      </header>

      {/* 언어 고르기 */}
      <div className="border-b border-line px-3 py-2">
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
          <p className="mt-1 flex items-center justify-center gap-1 text-[11px] text-muted">
            <Languages size={12} aria-hidden="true" />
            {TRAIL_GUIDE_UI[lang].auto}
          </p>
        )}
      </div>

      <div className="space-y-4 p-5">
        {/* 지금 들어갈 수 있는지: 가장 크게 */}
        <section className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-bold text-muted">
            <Clock size={13} aria-hidden="true" />
            {ui.question} · {time}
          </p>
          <p className="rounded-2xl px-4 py-4 text-center text-xl font-extrabold text-white" style={{ background: STATE_BG[status.state] }}>
            {statusText(status, schedule, lang)}
          </p>
        </section>

        {/* 붐빔 정도: 막대 네 칸 */}
        {status.crowd !== null && (
          <section className="space-y-1.5">
            <p className="flex items-center gap-1.5 text-xs font-bold text-muted">
              <Users size={13} aria-hidden="true" />
              {ui.crowd}
            </p>
            <div className="flex items-center gap-2">
              <div className="flex flex-1 gap-1" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={`h-3 flex-1 rounded-pill ${i <= status.crowd! ? (status.crowd! >= 2 ? "bg-primary" : "bg-secondary") : "bg-sand"}`} />
                ))}
              </div>
              <span className="text-sm font-bold">{ui.crowdLevels[status.crowd]}</span>
            </div>
          </section>
        )}

        {/* 운영 시간과 휴무 규칙 */}
        <section className="space-y-1 rounded-xl bg-sand p-3 text-sm">
          <p className="text-xs font-bold text-muted">{ui.hours}</p>
          {schedule.always ? (
            <p className="font-semibold">{ui.anytime}</p>
          ) : (
            <p className="font-semibold">
              {schedule.open} ~ · {ui.lastEntry} {schedule.lastEntry}
              {schedule.winter && ` (☀ 4–9 · ${schedule.lastEntry} / ❄ 10–3 · ${schedule.winter.lastEntry ?? schedule.lastEntry})`}
            </p>
          )}
          {schedule.closedNth && <p className="text-alert">{ui.dayoffRule(schedule.closedNth.nth, schedule.closedNth.weekday)}</p>}
        </section>

        {note && (
          <p className="flex gap-2 rounded-xl bg-primary/10 p-3 text-sm">
            <TriangleAlert size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            {note}
          </p>
        )}

        <p className="text-[11px] leading-relaxed text-muted">{ui.notice}</p>
      </div>
    </div>
  );
}

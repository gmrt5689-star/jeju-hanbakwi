"use client";

// 취향으로 찾기: 묶음(걷기·하이킹·자전거 …)을 누르면 주제(한라산 등반 · 올레길 …)가 나오고,
// 주제를 눌렀을 때만 그 주제의 장소·길을 지도에 보여 줍니다(권역으로 나누지 않음). 장소를 누르면 동선에 넣고 뺍니다.
import Link from "next/link";
import { QrCode } from "lucide-react";
import { routeCopy, tr, type RouteLang } from "@/lib/routeI18n";
import { TOPIC_GUIDE } from "@/lib/trailGuide";
import { focusIds, THEME_GROUPS, TOPIC_HINT_DEFAULT, TOPIC_HINTS, trailsFor } from "@/lib/routeTheme";
import { TRAILS } from "@/lib/routeData";
import { chip } from "@/components/ui";

type Props = {
  lang: RouteLang;
  group: string | null;
  setGroup: (g: string | null) => void;
  topic: string | null;
  setTopic: (t: string | null) => void;
};

export function ThemePicker({ lang, group, setGroup, topic, setTopic }: Props) {
  const current = THEME_GROUPS.find((g) => g.title === group);
  const C = routeCopy(lang);

  return (
    <section aria-label={C.themeTitle} className="space-y-2 rounded-card bg-surface p-3 ring-1 ring-line">
      <div>
        <p className="text-sm font-bold">
          {C.themeTitle} <span className="font-semibold text-primary">· {C.themeTagline}</span>
        </p>
        <p className="text-xs text-muted">{C.themeNote}</p>
      </div>

      {/* 묶음 */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={lang === "ko" ? "묶음" : "Groups"}>
        {THEME_GROUPS.map((g) => (
          <button
            key={g.title}
            type="button"
            aria-pressed={group === g.title}
            onClick={() => {
              setGroup(group === g.title ? null : g.title);
              setTopic(null);
            }}
            className={chip(group === g.title)}
          >
            <span aria-hidden="true">{g.emoji}</span> {tr(g.title, lang)}
          </button>
        ))}
      </div>

      {/* 주제: 묶음 아래 칸이라는 게 보이게 들여 쓰고 왼쪽에 선, 글씨는 묶음보다 작게 */}
      {current && (
        <div className="ml-2 flex flex-wrap items-center gap-1 border-l-2 border-primary/40 pl-2" role="group" aria-label={lang === "ko" ? "주제" : "Topics"}>
          <span className="text-[11px] text-muted" aria-hidden="true">↳</span>
          {current.items.map((it) => (
            <button
              key={it.name}
              type="button"
              aria-pressed={topic === it.name}
              onClick={() => setTopic(topic === it.name ? null : it.name)}
              className={`rounded-pill px-2.5 py-0.5 text-[11px] font-semibold ring-1 transition-colors ${topic === it.name ? "bg-secondary text-white ring-secondary" : "bg-sand ring-line hover:ring-primary"}`}
            >
              {tr(it.name, lang)}
              {it.badge && <span className="ml-1 text-[10px] opacity-70">· {tr(it.badge, lang)}</span>}
            </button>
          ))}
        </div>
      )}

      {/* 주제의 장소: 권역별로 같은 색 상자 */}
      {topic && (
        <div className="space-y-2">
          {/* 지도에 장소가 없는 주제만 "아직 넣지 않았어요" 를 보여 줍니다 */}
          {(TOPIC_HINTS[topic] || focusIds(topic).length === 0) && <p className="text-xs text-muted">※ {tr(TOPIC_HINTS[topic] ?? TOPIC_HINT_DEFAULT, lang)}</p>}
          {/* 한라산·올레·자전거: 현장 QR 을 찍으면 열리는 길 안내(손님 언어로) */}
          {TOPIC_GUIDE[topic] && (
            <Link
              href={`/trail/${TOPIC_GUIDE[topic]}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-pill bg-ink px-3 py-1 text-xs font-bold text-white hover:bg-ink/85"
            >
              <QrCode size={14} aria-hidden="true" />
              {tr("QR 길 안내 보기 · 5개 언어", lang)}
            </Link>
          )}
          {/* 올레길: 혼자 걷는 손님을 위한 안심 콜센터(전화 번호는 눌러서 바로 걸 수 있게) */}
          {trailsFor(topic).includes("olle") && (
            <div className="space-y-0.5 rounded-xl bg-secondary/10 px-3 py-2 text-[11px] leading-relaxed text-ink">
              <p className="text-xs font-bold text-secondary">
                <a href={`tel:${C.olleCallTel}`} className="underline-offset-2 hover:underline">
                  {C.olleCallTitle}
                </a>
              </p>
              <p>{C.olleCall}</p>
              <p className="text-muted">{C.olleCallHours}</p>
              {/* 같은 안내를 5개 언어로: 혼자 걷는 외국인 손님도 알 수 있게(지금 화면 언어와 같은 칸은 뺍니다) */}
              {([["ko", null], ["en", C.olleCallEn], ["ja", C.olleCallJa], ["zh-Hans", C.olleCallZh], ["zh-Hant", C.olleCallZhHant]] as const)
                .filter(([code, v]) => v && code !== lang)
                .map(([code, v]) => (
                  <div key={code} lang={code} className="mt-1.5 space-y-0.5 border-t border-secondary/20 pt-1.5">
                    <p className="font-bold text-secondary">{v!.title}</p>
                    <p>{v!.body}</p>
                    <p className="text-muted">{v!.hours}</p>
                  </div>
                ))}
            </div>
          )}
          {/* 길 번호가 어디인지: 올레 코스 시작점 / 자전거 인증센터 */}
          {trailsFor(topic).map((k) => {
            const t = TRAILS[k];
            const marks = t.loopLabel ? [...t.marks, t.loopLabel] : t.marks;
            return (
              <p key={k} className="text-[11px] leading-relaxed text-muted">
                <span className="font-bold" style={{ color: t.color }}>
                  {tr(t.name, lang)}
                </span>{" "}
                {marks.map((m) => `${m.label} ${tr(m.name, lang)}`).join(" · ")}
              </p>
            );
          })}
        </div>
      )}
    </section>
  );
}

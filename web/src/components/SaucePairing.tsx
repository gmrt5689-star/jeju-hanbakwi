// 요리 옆에 곁들이면 좋은 소스. 소스 이름(그 언어 + 한국어)과 맵기, 한 줄 설명을 작게 붙입니다.
// 한국어 이름을 함께 두는 건, 손님이 "이 소스 주세요" 하고 가리킬 수 있게 하려는 것입니다.
import { SpiceMeter } from "@/components/SpiceMeter";
import type { MenuLang } from "@/lib/menuData";
import { SAUCE_UI, saucesOf } from "@/lib/sauceData";

// center: 음식 찾기 카드처럼 가운데 정렬된 카드 안에서 쓸 때 (QR 메뉴는 왼쪽 정렬)
export function SaucePairing({ ids, lang, center = false }: { ids?: string[]; lang: MenuLang; center?: boolean }) {
  const sauces = saucesOf(ids);
  if (!sauces.length) return null;
  return (
    <div className={`space-y-1.5 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-2 ${center ? "text-center" : ""}`}>
      <p lang={lang} className={`flex items-center gap-1 text-[11px] font-bold text-primary-dark ${center ? "justify-center" : ""}`}>
        <span aria-hidden="true">🥣</span>
        {SAUCE_UI[lang]}
      </p>
      <ul className="space-y-1.5">
        {sauces.map((s) => (
          <li key={s.id} className="space-y-0.5">
            <p className={`flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs ${center ? "justify-center" : ""}`}>
              <span lang={lang} className="font-bold">
                {s.name[lang]}
              </span>
              {lang !== "ko" && (
                <span lang="ko" className="text-muted">
                  {s.name.ko}
                </span>
              )}
              <SpiceMeter level={s.spice} lang={lang} />
            </p>
            <p lang={lang} className="text-[11px] leading-snug text-muted">
              {s.desc[lang]}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

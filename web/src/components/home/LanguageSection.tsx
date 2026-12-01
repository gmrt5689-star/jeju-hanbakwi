// 언어 걱정 없이: 메뉴 카드, 보여 주는 문장, QR 번역 안내.
// 같은 낱말은 어디서나 같은 번역을 쓰도록 lib/homeData.ts 한 곳에서만 가져옵니다.
import { MessageCircle, QrCode, UtensilsCrossed } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import { MENU_CARDS, PHRASES } from "@/lib/homeData";

export function LanguageSection() {
  return (
    <section id="language" aria-labelledby="language-title" className="scroll-mt-28 space-y-3">
      <div className="space-y-1">
        <h2 id="language-title" className="text-lg font-bold">
          {HOME_COPY.languageTitle}
        </h2>
        <p className="text-sm text-muted">{HOME_COPY.languageDescription}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="space-y-2 rounded-card border border-line bg-surface p-4">
          <p className="flex items-center gap-2 font-bold">
            <UtensilsCrossed size={18} className="text-primary" aria-hidden="true" />
            메뉴 카드
          </p>
          <ul className="space-y-2 text-sm">
            {MENU_CARDS.map((menu) => (
              <li key={menu.ko}>
                <span className="font-semibold">{menu.ko}</span>{" "}
                <span lang="en" className="text-secondary">
                  {menu.romanized}
                </span>
                <span lang="en" className="block text-muted">
                  {menu.en}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2 rounded-card border border-line bg-surface p-4">
          <p className="flex items-center gap-2 font-bold">
            <MessageCircle size={18} className="text-primary" aria-hidden="true" />
            보여 주는 문장
          </p>
          <ul className="space-y-2 text-sm">
            {PHRASES.map((phrase) => (
              <li key={phrase.ko}>
                <span className="font-semibold">{phrase.ko}</span>
                <span lang="en" className="block text-muted">
                  {phrase.en}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2 rounded-card border border-line bg-surface p-4">
          <p className="flex items-center gap-2 font-bold">
            <QrCode size={18} className="text-primary" aria-hidden="true" />
            {HOME_COPY.qrTitle}
          </p>
          <p className="text-sm text-muted">{HOME_COPY.qrDescription}</p>
        </div>
      </div>
    </section>
  );
}

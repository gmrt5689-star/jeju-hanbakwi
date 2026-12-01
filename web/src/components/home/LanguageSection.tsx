// 언어 걱정 없이: QR 하나로 어디서나 같은 공식 번역본을 본다는 것을 가장 크게 보여 줍니다.
// 여행 오는 사람은 거의 모두 휴대폰이 있으니, 종이 메뉴 카드보다 "찍으면 열리는 하나의 번역"이 더 확실하기 때문입니다.
// 같은 문장은 어디서나 같은 번역을 쓰도록 lib/homeData.ts 한 곳에서만 가져옵니다.
import { CheckCircle2, MessageCircle, QrCode, Smartphone } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";
import { PHRASES } from "@/lib/homeData";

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
        <div className="space-y-3 rounded-card bg-surface p-5 ring-2 ring-primary/40 md:col-span-2">
          <p className="flex items-center gap-2 text-lg font-extrabold">
            <QrCode size={28} className="text-primary" aria-hidden="true" />
            {HOME_COPY.qrTitle}
          </p>
          <p className="flex items-start gap-2 text-sm">
            <Smartphone size={16} className="mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
            {HOME_COPY.qrDescription}
          </p>
          <ul className="space-y-2 text-sm">
            {HOME_COPY.qrPoints.map((point) => (
              <li key={point} className="flex items-start gap-2 font-semibold">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                {point}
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
      </div>
    </section>
  );
}

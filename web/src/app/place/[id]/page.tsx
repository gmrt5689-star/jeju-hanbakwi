// QR 로 여는 관광지 안내(예시). 관광지 입구 안내판의 QR 이 이 주소(/place/명소?lang=언어)를 담습니다. 언어가 없으면 휴대폰 언어로 열립니다.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PlaceGuideClient } from "@/components/place/PlaceGuideClient";
import { PLACE_PAGE_COPY } from "@/lib/brand";
import { PLACE_NAMES } from "@/lib/placeI18n";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: PLACE_NAMES[id] ? `${PLACE_NAMES[id].ko} · ${PLACE_PAGE_COPY.title}` : PLACE_PAGE_COPY.title };
}

export default async function PlacePage({ params, searchParams }: Props) {
  const { id } = await params;
  const { lang } = await searchParams;
  if (!PLACE_NAMES[id]) notFound();
  return (
    <div className="space-y-4 py-2">
      <div className="mx-auto max-w-md space-y-1 text-center">
        <Link href="/route" className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
          <ArrowLeft size={13} aria-hidden="true" />
          {PLACE_PAGE_COPY.back}
        </Link>
        <p className="text-sm text-muted">{PLACE_PAGE_COPY.intro}</p>
      </div>
      <PlaceGuideClient id={id} initialLang={lang} />
    </div>
  );
}

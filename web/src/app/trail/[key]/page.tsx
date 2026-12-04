// QR 로 여는 길 안내(한라산 등반 · 올레길 · 자전거 섬 일주). 들머리·안내판의 QR 이 이 주소(/trail/길?lang=언어)를 담습니다.
// 언어를 붙이지 않으면 휴대폰 언어로 열립니다.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TrailGuideClient } from "@/components/trail/TrailGuideClient";
import { TRAIL_GUIDE_PAGE_COPY } from "@/lib/brand";
import { TRAIL_GUIDE_KEYS, TRAIL_GUIDES, type TrailGuideKey } from "@/lib/trailGuide";

type Props = { params: Promise<{ key: string }>; searchParams: Promise<{ lang?: string }> };

const isKey = (k: string): k is TrailGuideKey => (TRAIL_GUIDE_KEYS as readonly string[]).includes(k);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { key } = await params;
  return { title: isKey(key) ? `${TRAIL_GUIDES[key].title.ko} · ${TRAIL_GUIDE_PAGE_COPY.title}` : TRAIL_GUIDE_PAGE_COPY.title };
}

export default async function TrailGuidePage({ params, searchParams }: Props) {
  const { key } = await params;
  const { lang } = await searchParams;
  if (!isKey(key)) notFound();
  return (
    <div className="space-y-4 py-2">
      <div className="mx-auto max-w-md space-y-1 text-center">
        <Link href="/route" className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
          <ArrowLeft size={13} aria-hidden="true" />
          {TRAIL_GUIDE_PAGE_COPY.back}
        </Link>
        <p className="text-sm text-muted">{TRAIL_GUIDE_PAGE_COPY.intro}</p>
        <Link href="/qr" className="text-xs text-muted underline hover:text-ink">{TRAIL_GUIDE_PAGE_COPY.sheet}</Link>
      </div>
      <TrailGuideClient k={key} initialLang={lang} />
    </div>
  );
}

// 발표의 문제(왜 고객을 넓혀야 하나) 부분과 해결(권역별 장소·음식·계획) 부분 사이에 두는 다리 문장.
import { Revised } from "@/components/Revised";
import { ArrowDown } from "lucide-react";
import { HOME_COPY } from "@/lib/brand";

export function Transition() {
  return (
    <div className="flex flex-col items-center gap-2 py-2 text-center">
      <p className="max-w-2xl text-lg font-bold md:text-xl">{HOME_COPY.transitionText}</p>
      <p className="max-w-2xl text-sm text-muted"><Revised text={HOME_COPY.transitionThemeNote} /></p>
      <ArrowDown size={22} className="text-primary" aria-hidden="true" />
    </div>
  );
}

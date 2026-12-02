// 확인 전 문구 표시: 지운 글은 취소선, 새 글은 노란 형광펜으로 보여 줍니다.
// 사용자가 화면에서 바뀐 곳을 바로 보고 고르게 하려는 임시 표시입니다.
import { Fragment } from "react";
import type { Copy } from "@/lib/revision";

export function Revised({ text }: { text: Copy }) {
  if (typeof text === "string") return <>{text}</>;
  if (Array.isArray(text)) {
    return (
      <>
        {text.map((part, i) => (
          <Fragment key={i}>
            <Revised text={part} />
          </Fragment>
        ))}
      </>
    );
  }
  return (
    <>
      {text.before && <del className="text-muted/70">{text.before}</del>}
      {text.before && text.after && " "}
      {text.after && <ins className="rounded bg-yellow-200/70 px-0.5 text-ink no-underline">{text.after}</ins>}
    </>
  );
}

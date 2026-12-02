// 문구를 고칠 때 사용자 확인을 받기 전까지 "지운 글 → 새 글"을 화면에 함께 보여 주기 위한 모양입니다.
// 문장 일부만 바뀌면 ["바뀌지 않은 앞부분 ", { before, after }] 처럼 배열로 적습니다.
// 확인이 끝나면 다시 평범한 문자열 하나로 합치면 됩니다.
export type Revision = { before: string; after: string };
export type Copy = string | Revision | (string | Revision)[];

/** 확인 전 문구면 새 글만 이어 붙여 돌려줍니다. 화면 읽기용 설명 등 글자만 필요할 때 씁니다. */
export function finalText(copy: Copy): string {
  if (typeof copy === "string") return copy;
  if (Array.isArray(copy)) return copy.map(finalText).join("");
  return copy.after;
}

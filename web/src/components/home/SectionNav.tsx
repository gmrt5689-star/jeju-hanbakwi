// 첫 화면 안의 구역으로 이동하는 목차. 원래 머리말에 있던 것을, 머리말이 홈·탐색 메뉴로 바뀌면서 여기로 옮겼습니다.
// 머리말(높이 56px) 바로 아래에 붙어 따라 내려오고, 좁은 화면에서는 가로로 밀어서 봅니다.
const SECTIONS = [
  { href: "#why", label: "왜 넓혀야 할까" },
  { href: "#regions", label: "권역 일정" },
  { href: "#explore", label: "직접 찾아보기" },
  { href: "#legend", label: "서부 권역" },
  { href: "#oreum", label: "오름" },
  { href: "#food", label: "먹거리" },
  { href: "#language", label: "언어 도움" },
  { href: "#planner", label: "AI 플래너" },
];

export function SectionNav() {
  return (
    <nav
      aria-label="첫 화면 구역"
      className="no-scrollbar sticky top-14 z-30 -mx-4 flex gap-4 overflow-x-auto border-b border-line bg-sand/95 px-4 py-2 text-sm text-muted backdrop-blur"
    >
      {SECTIONS.map((s) => (
        <a key={s.href} href={s.href} className="shrink-0 hover:text-ink">
          {s.label}
        </a>
      ))}
    </nav>
  );
}

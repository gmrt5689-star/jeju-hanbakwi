// 첫 화면 안의 구역으로 이동하는 목차. 원래 머리말에 있던 것을, 머리말이 홈·탐색 메뉴로 바뀌면서 여기로 옮겼습니다.
// 발표 흐름(문제 → 제주 소개 → 여행 도움)이 목차에서도 보이도록 세 묶음으로 나누고, 묶음마다 작은 제목을 붙였습니다.
// 머리말(높이 56px) 바로 아래에 붙어 따라 내려오고, 좁은 화면에서는 가로로 밀어서 봅니다.
type NavItem = { href: string; label: string; sub?: boolean };
const GROUPS: { title: string; items: NavItem[] }[] = [
  { title: "문제", items: [{ href: "#why", label: "왜 넓혀야 할까" }] },
  {
    title: "제주 소개",
    items: [
      { href: "#charms", label: "네 가지 매력" },
      { href: "#regions", label: "1시간 섬" },
      { href: "#legend", label: "권역 명소" },
      // 발표 중에 권역 카드로 바로 넘어가려고 서·남·동·북 바로가기를 작게 붙였습니다.
      { href: "#legend-west", label: "서", sub: true },
      { href: "#legend-south", label: "남", sub: true },
      { href: "#legend-east", label: "동", sub: true },
      { href: "#legend-north", label: "북", sub: true },
    ],
  },
  {
    title: "여행 도움",
    items: [
      // 화면 순서와 같게: 언어 도움 → 먹거리
      { href: "#language", label: "언어 도움" },
      { href: "#food", label: "먹거리" },
    ],
  },
];

export function SectionNav() {
  return (
    <nav
      aria-label="첫 화면 구역"
      className="no-scrollbar sticky top-14 z-30 -mx-4 flex items-center gap-2 overflow-x-auto border-b border-line bg-sand/95 px-4 py-2 text-sm text-muted backdrop-blur"
    >
      {GROUPS.map((g, i) => (
        <div key={g.title} className="flex shrink-0 items-center gap-3">
          {i > 0 && <span className="h-4 w-px bg-line" aria-hidden="true" />}
          <span className="rounded-pill bg-surface px-2 py-0.5 text-[11px] font-bold text-primary ring-1 ring-line">{g.title}</span>
          {g.items.map((s) => (
            <a
              key={s.href}
              href={s.href}
              className={s.sub ? "-ml-2 shrink-0 rounded-pill px-1.5 text-xs ring-1 ring-line hover:text-ink" : "shrink-0 hover:text-ink"}
            >
              {s.label}
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
}

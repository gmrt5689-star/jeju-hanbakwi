"use client";

// 제주 음식 찾기(예시): 어느 나라 말로 쳐도 같은 공식 번역과 사진이 바로 나옵니다.
// 분류는 대분류(육·해·공) → 재료(중분류) → 요리(소분류) 세 단계입니다.
// - 둘러보기: 육·해·공을 누르면 재료가, 재료를 누르면 요리가 나오며 한 단계씩 내려갑니다(위쪽 경로로 되돌아가기).
// - 검색: 결과도 같은 세 단계로 묶어, "해 › 갈치 → 갈치구이 · 갈치조림 · 갈치국" 처럼 갈래가 나뉘어 보입니다.
// 카드마다 한국어 이름을 함께 적어 두어, 손님이 화면을 가리키면 직원이 바로 알아봅니다.
import Image from "next/image";
import { ChevronRight, Languages, Search, X } from "lucide-react";
import { SaucePairing } from "@/components/SaucePairing";
import { DialectNote, SiwonNote, SiwonTag } from "@/components/SiwonTag";
import { SpiceMeter } from "@/components/SpiceMeter";
import { useDishSearch } from "@/hooks/useDishSearch";
import { DISHES_PAGE_COPY } from "@/lib/brand";
import { DISH_EXAMPLES, DISH_GROUPS, DISH_UI, type Dish, type DishFamily } from "@/lib/dishData";
import { DISH_CATEGORIES } from "@/lib/dishCategories";
import { bySection, dishesIn, familiesIn, type DishGroup } from "@/lib/dishSearch";
import { LANG_LABEL, MENU_LANGS, type MenuLang } from "@/lib/menuData";
import { FOOD_PHOTOS } from "@/lib/homeData";
import { SPICE_UI } from "@/lib/spice";

export function DishSearch() {
  const s = useDishSearch();
  const { query, setQuery, typeQuery, imeMode, setImeMode, candidates, typed, lang, groups, category } = s;
  const ui = DISH_UI[lang];
  const total = groups.reduce((n, g) => n + g.dishes.length, 0);

  return (
    <div className="space-y-6">
      {/* 검색창: 크게, 가운데에. 치는 즉시 아래 결과가 바뀝니다. */}
      <div className="mx-auto max-w-2xl space-y-3">
        <label className="group flex items-center gap-3 rounded-pill border border-line bg-surface px-5 py-3.5 shadow-lg shadow-ink/5 transition-shadow focus-within:border-primary focus-within:shadow-primary/15">
          <Search size={20} className="shrink-0 text-muted group-focus-within:text-primary" aria-hidden="true" />
          <span className="sr-only">{DISHES_PAGE_COPY.title}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => typeQuery(e.target.value)}
            placeholder={DISHES_PAGE_COPY.placeholder}
            autoFocus
            className="w-full bg-transparent text-base outline-none placeholder:text-muted/70 [&::-webkit-search-cancel-button]:hidden"
          />
          {typed && (
            <button type="button" onClick={() => setQuery("")} className="shrink-0 rounded-full p-1 text-muted hover:bg-sand" aria-label="지우기">
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </label>

        {/* 입력기: ABC(그대로) · あ(영문→일본어 가나) · 中(병음→한자). 후보를 누르면 그 말로 찾습니다. */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
          {([["abc", "ABC", "한국어·영어 그대로"], ["ja", "あ", "영문으로 일본어 입력"], ["zh", "中", "병음으로 중국어 입력"]] as const).map(([id, label, hint]) => (
            <button
              key={id}
              type="button"
              onClick={() => setImeMode(id)}
              aria-pressed={imeMode === id}
              title={hint}
              className={`rounded-pill border px-3 py-1 font-bold ${imeMode === id ? "border-primary bg-primary text-white" : "border-line bg-surface text-muted hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
          {candidates.length > 0 && (
            <ul className="flex flex-wrap items-center gap-1" aria-label="후보">
              {candidates.map((w, i) => (
                <li key={w}>
                  <button type="button" onClick={() => setQuery(w)} lang={imeMode === "ja" ? "ja" : "zh"} className="rounded-pill bg-sand px-2.5 py-1 font-semibold text-ink hover:bg-secondary hover:text-white">
                    <span className="mr-1 text-muted">{i + 1}</span>
                    {w}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {typed ? (
          <p className="flex items-center justify-center gap-1.5 text-xs text-muted" aria-live="polite">
            <Languages size={14} className="text-secondary" aria-hidden="true" />
            <span lang={lang} className="font-semibold text-secondary">
              {ui.showing}
            </span>
            {total > 0 && <span lang={lang}>· {ui.count(total)}</span>}
          </p>
        ) : null}
        {/* 비슷한 말 묶음으로 찾았을 때: 어떤 종류로 찾았는지 그 언어로 */}
        {typed && category ? (
          <p className="flex justify-center">
            <span lang={lang} className="inline-flex items-center gap-1 rounded-pill bg-secondary px-3 py-1 text-xs font-bold text-white">
              <span aria-hidden="true">{category.emoji}</span>
              {category.label[lang]}
            </span>
          </p>
        ) : null}
        {!typed && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
            <span className="text-muted">{DISHES_PAGE_COPY.examples}</span>
            {DISH_EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setQuery(ex)}
                className="rounded-pill border border-line bg-surface px-3 py-1 font-medium hover:border-primary hover:text-primary"
              >
                {ex}
              </button>
            ))}
          </div>
        )}
      </div>

      {(!typed || groups.length > 0) && (
        <p lang={lang} className="mx-auto flex max-w-2xl gap-2 rounded-xl bg-primary/10 px-3 py-2 text-xs leading-relaxed">
          <span aria-hidden="true">🌶️</span>
          {SPICE_UI[lang].note}
        </p>
      )}

      {/* 첫 화면은 제주 사투리로 "고른 나라 말로 뜻이 나온다" 를 보여 주고, 찾은 요리에 시원한 맛이 있으면 그 뜻 풀이를 */}
      {!typed && <DialectNote lang={lang} />}
      {typed && groups.some((g) => g.dishes.some((d) => d.siwon)) && <SiwonNote lang={lang} />}

      {typed ? <Results lang={lang} groups={groups} noResult={ui.noResult} /> : <Browse {...s} />}
    </div>
  );
}

/** 검색 결과: 대분류 → 재료 → 요리 */
function Results({ lang, groups, noResult }: { lang: MenuLang; groups: DishGroup[]; noResult: string }) {
  if (groups.length === 0) {
    return (
      <p lang={lang} className="rounded-card bg-surface p-8 text-center text-sm text-muted ring-1 ring-line">
        {noResult}
      </p>
    );
  }
  return (
    <div className="space-y-10">
      {bySection(groups).map(({ group, families }) => (
        <section key={group.id} className="space-y-5">
          <SectionTitle emoji={group.emoji} name={group.name[lang]} lang={lang} />
          {families.map(({ family, dishes }) => (
            <FamilyTree key={family.id} family={family} dishes={dishes} lang={lang} />
          ))}
        </section>
      ))}
    </div>
  );
}

/** 둘러보기: 대분류 → 재료 → 요리로 한 단계씩 내려갑니다. */
function Browse({ lang, setBrowseLang, groupId, familyId, openGroup, openFamily, setQuery }: ReturnType<typeof useDishSearch>) {
  const group = DISH_GROUPS.find((g) => g.id === groupId) ?? null;
  const family = group ? (familiesIn(group.id).find((f) => f.id === familyId) ?? null) : null;
  const ui = DISH_UI[lang];

  return (
    <section className="space-y-5">
      {/* 둘러볼 언어 고르기 (검색할 때는 검색어에서 알아냅니다) */}
      <div role="radiogroup" aria-label="Language" className="mx-auto grid max-w-md grid-cols-5 gap-1 rounded-pill bg-surface p-1 ring-1 ring-line">
        {MENU_LANGS.map((l) => (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={lang === l}
            lang={l}
            onClick={() => setBrowseLang(l)}
            className={`rounded-pill py-1.5 text-xs font-semibold transition-colors ${lang === l ? "bg-primary text-white" : "text-muted hover:text-ink"}`}
          >
            {LANG_LABEL[l]}
          </button>
        ))}
      </div>
      <p className="text-center text-[11px] text-muted">{DISHES_PAGE_COPY.langNote}</p>

      {/* 맛으로 찾기: 원하는 맛을 누르면 그 맛의 요리를 바로 찾아 줍니다(고른 언어의 이름으로 검색). */}
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-1.5">
        <span className="text-xs font-bold text-muted">{DISHES_PAGE_COPY.byTaste}</span>
        {DISH_CATEGORIES.filter((c) => c.kind === "taste").map((c) => (
          <button
            key={c.id}
            type="button"
            lang={lang}
            onClick={() => setQuery(c.label[lang])}
            className="inline-flex items-center gap-1 rounded-pill bg-surface px-3 py-1 text-xs font-semibold ring-1 ring-line hover:text-primary hover:ring-primary"
          >
            <span aria-hidden="true">{c.emoji}</span>
            {c.label[lang]}
          </button>
        ))}
      </div>

      {/* 지금 위치: 재료로 둘러보기 › 해 › 갈치 */}
      <nav aria-label="breadcrumb" className="flex flex-wrap items-center justify-center gap-1 text-sm">
        <Crumb active={!group} onClick={() => openGroup(null)}>
          {DISHES_PAGE_COPY.browse}
        </Crumb>
        {group && (
          <>
            <ChevronRight size={14} className="text-muted" aria-hidden="true" />
            <Crumb active={!family} onClick={() => openFamily(null)} lang={lang}>
              {group.emoji} {group.name[lang]}
            </Crumb>
          </>
        )}
        {family && (
          <>
            <ChevronRight size={14} className="text-muted" aria-hidden="true" />
            <Crumb active lang={lang}>
              {family.emoji} {family.name[lang]}
            </Crumb>
          </>
        )}
      </nav>

      {/* 1단계: 육·해·공 */}
      {!group && (
        <ul className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-3">
          {DISH_GROUPS.map((g) => (
            <li key={g.id}>
              <button
                type="button"
                onClick={() => openGroup(g.id)}
                className="flex w-full animate-[rise_0.35s_ease-out_both] flex-col items-center gap-2 rounded-card bg-surface px-4 py-7 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-primary"
              >
                <span className="text-4xl" aria-hidden="true">
                  {g.emoji}
                </span>
                <span lang={lang} className="text-lg font-extrabold">
                  {g.name[lang]}
                </span>
                {lang !== "ko" && (
                  <span lang="ko" className="text-xs text-muted">
                    {g.name.ko}
                  </span>
                )}
                <span lang={lang} className="text-xs text-muted">
                  {familiesIn(g.id)
                    .map((f) => f.name[lang])
                    .join(" · ")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* 2단계: 재료 */}
      {group && !family && (
        <ul className="mx-auto grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {familiesIn(group.id).map((f) => (
            <li key={f.id}>
              <button
                type="button"
                onClick={() => openFamily(f.id)}
                className="flex w-full animate-[rise_0.35s_ease-out_both] flex-col items-center gap-1 rounded-card bg-surface px-3 py-5 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-primary"
              >
                <span className="text-3xl" aria-hidden="true">
                  {f.emoji}
                </span>
                <span lang={lang} className="font-bold">
                  {f.name[lang]}
                </span>
                {lang !== "ko" && (
                  <span lang="ko" className="text-xs text-muted">
                    {f.name.ko}
                  </span>
                )}
                <span lang={lang} className="mt-1 rounded-pill bg-sand px-2 py-0.5 text-[11px] font-semibold text-muted">
                  {ui.count(dishesIn(f.id).length)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* 3단계: 요리 */}
      {family && <FamilyTree family={family} dishes={dishesIn(family.id)} lang={lang} />}
    </section>
  );
}

function Crumb({ active, onClick, lang, children }: { active: boolean; onClick?: () => void; lang?: string; children: React.ReactNode }) {
  return active ? (
    <span lang={lang} aria-current="page" className="rounded-pill bg-ink px-3 py-1 font-bold text-white">
      {children}
    </span>
  ) : (
    <button type="button" lang={lang} onClick={onClick} className="rounded-pill px-3 py-1 font-semibold text-muted hover:bg-surface hover:text-ink">
      {children}
    </button>
  );
}

function SectionTitle({ emoji, name, lang }: { emoji: string; name: string; lang: MenuLang }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px flex-1 bg-line" aria-hidden="true" />
      <span className="text-2xl" aria-hidden="true">
        {emoji}
      </span>
      <h2 lang={lang} className="text-xl font-extrabold">
        {name}
      </h2>
      <span className="h-px flex-1 bg-line" aria-hidden="true" />
    </div>
  );
}

/** 재료(줄기) → 요리(가지) */
function FamilyTree({ family, dishes, lang }: { family: DishFamily; dishes: Dish[]; lang: MenuLang }) {
  const ui = DISH_UI[lang];
  return (
    <section aria-label={family.name[lang]} className="space-y-3">
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-2xl" aria-hidden="true">
          {family.emoji}
        </span>
        <div>
          <h3 lang={lang} className="text-lg font-extrabold leading-tight">
            {family.name[lang]}
          </h3>
          {lang !== "ko" && (
            <p lang="ko" className="text-xs text-muted">
              {family.name.ko}
            </p>
          )}
        </div>
        <span lang={lang} className="rounded-pill bg-sand px-2.5 py-1 text-xs font-semibold text-muted ring-1 ring-line">
          {ui.count(dishes.length)}
        </span>
      </div>

      {/* 재료에서 요리로 갈래가 나뉘는 선: 가운데 줄기에서 가로선으로 퍼집니다. 카드는 가운데 정렬. */}
      <div className="mx-auto h-4 w-0.5 bg-primary/25" aria-hidden="true" />
      <ul className="flex flex-wrap justify-center gap-3 border-t-2 border-primary/25 pt-4">
        {dishes.map((dish) => (
          <DishCard key={dish.id} dish={dish} lang={lang} koLabel={ui.ko} />
        ))}
      </ul>
    </section>
  );
}

// 사진 출처: 요리에 적힌 것이 없으면 먹거리 구역의 같은 사진 출처를 씁니다.
function creditOf(dish: Dish): { text: string; href?: string } | null {
  if (!dish.photo) return null;
  if (dish.photoCredit) return { text: dish.photoCredit, href: dish.photoSource };
  const food = FOOD_PHOTOS.find((f) => f.photo.src === dish.photo)?.photo;
  return food ? { text: food.credit, href: food.sourceUrl } : null;
}

function DishCard({ dish, lang, koLabel }: { dish: Dish; lang: MenuLang; koLabel: string }) {
  const credit = creditOf(dish);
  return (
    <li className="w-full animate-[rise_0.35s_ease-out_both] overflow-hidden rounded-card bg-surface ring-1 ring-line transition-shadow hover:shadow-lg hover:shadow-ink/5 sm:w-[calc(50%-0.375rem)] lg:w-[calc(33.333%-0.5rem)]">
      <div className="relative aspect-[16/10] bg-gradient-to-br from-sand to-[var(--section-food)]">
        {dish.photo ? (
          <Image src={dish.photo} alt="" fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" className="object-cover" />
        ) : (
          <span className="grid size-full place-items-center text-5xl" aria-hidden="true">
            {dish.emoji}
          </span>
        )}
        {/* 공개 라이선스 사진의 저작자 표시 */}
        {credit && (
          <a
            href={credit.href}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-1 right-1 max-w-[90%] truncate rounded bg-ink/60 px-1.5 py-0.5 text-[9px] text-white hover:bg-ink/80"
          >
            📷 {credit.text}
          </a>
        )}
      </div>
      <div className="space-y-1.5 p-3.5 text-center">
        <p lang={lang} className="text-base font-bold leading-snug">
          {dish.name[lang]}
        </p>
        {/* 직원에게 보여 줄 한국어 이름 */}
        {lang !== "ko" && (
          <p className="flex items-center justify-center gap-1.5 text-sm">
            <span className="rounded bg-ink px-1.5 py-0.5 text-[10px] font-bold text-white">{koLabel}</span>
            <span lang="ko" className="font-bold">
              {dish.name.ko}
            </span>
          </p>
        )}
        {/* 다른 나라 말 이름도 작게: 영어로 찾아도 일본어·중국어 이름이 함께 보입니다(같은 글자는 한 번만) */}
        {lang !== "ko" && (
          <p className="flex flex-wrap justify-center gap-x-2 text-[11px] text-muted">
            {otherNames(dish.name, lang).map(([l, n]) => (
              <span key={l} lang={l}>{n}</span>
            ))}
          </p>
        )}
        <p lang={lang} className="text-xs leading-relaxed text-muted">
          {dish.desc[lang]}
        </p>
        <div className="flex flex-wrap justify-center gap-1">
          <SpiceMeter level={dish.spice} lang={lang} />
          {dish.siwon && <SiwonTag lang={lang} />}
        </div>
        <SaucePairing ids={dish.sauces} lang={lang} center />
      </div>
    </li>
  );
}

/** 지금 보는 언어와 한국어를 뺀 다른 언어 이름들(같은 글자는 하나만). */
function otherNames(name: Record<MenuLang, string>, lang: MenuLang): [MenuLang, string][] {
  const seen = new Set<string>([name[lang], name.ko]);
  const out: [MenuLang, string][] = [];
  for (const l of ["en", "ja", "zh", "zh-Hant"] as MenuLang[]) {
    if (l === lang || seen.has(name[l])) continue;
    seen.add(name[l]);
    out.push([l, name[l]]);
  }
  return out;
}

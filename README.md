# Jeju, Again and Again — 처음이어도, 다시 와도 새로운 제주

## 목차

- [왜 만들었나](#왜-만들었나)
- [무엇을 할 수 있나](#무엇을-할-수-있나)
- [구조](#구조)
- [쓴 기술](#쓴-기술)
- [내가 직접 한 일](#내가-직접-한-일)
- [막혔던 것과 해결한 방법](#막혔던-것과-해결한-방법)
- [지키는 규칙](#지키는-규칙)
- [처음 실행하기](#처음-실행하기)
- [문서](#문서)
- [앞으로](#앞으로)
- [쓰는 외부 서비스](#쓰는-외부-서비스-모두-무료-등급)

> 한국을 찾은 여러 나라 여행자에게 **"Korea, then Jeju"(한국, 다음은 제주)** 를 알리고,
> 첫 제주 여행을 쉽고 만족스럽게 만들어 다시 오게 하는 여행 도우미입니다. (웹 · 서버 · 안드로이드 앱)

- 웹 서비스: https://jeju-hanbakwi-git-my-jeju-imhyunbin.vercel.app/
- 소개 영상(약 3분 21초): [`portfolio/Jeju_Again_and_Again_소개영상.mp4`](portfolio/Jeju_Again_and_Again_소개영상.mp4) · 발표 자료: [`portfolio/Jeju_Again_and_Again_발표.pptx`](portfolio/Jeju_Again_and_Again_발표.pptx)

<p align="center">
  <img src="portfolio/screens/01_home.png" width="280" alt="앱 홈 화면">
  <img src="portfolio/screens/02_route.png" width="280" alt="동선 짜기 화면">
</p>
<p align="center">앱 홈 화면(왼쪽) · 동선 짜기(오른쪽)</p>

## 왜 만들었나

- 제주는 세계적으로도 관광 자원이 다양하고 우수한 곳이지만, **잘 알려지지 않았거나 말이 통하지 않을까 하는 걱정** 때문에 찾지 못하는 손님이 많습니다.
- 내국인 관광객은 2022년 이후 3년 연속 줄었고, 외국인은 늘지만 **중국 한 나라에 70.2%(2025)** 가 쏠려 있습니다. 사드 때는 외국인이 1년 만에 66% 줄었습니다.
- 그래서 달걀을 여러 바구니에 나눠 담듯 **여러 나라로 손님을 넓히고**, 처음 온 손님이 만족해 입소문이 나게 하는 것이 목표입니다. 취지는 한마디로 **"잘 알리자"** 입니다.

## 무엇을 할 수 있나

| 기능 | 설명 |
|---|---|
| **제주의 네 가지 매력** | 사계절 자연 · 화산섬 지질(유네스코 세계자연유산·세계지질공원) · 해양 레저 · 한국 문화 체험(해녀 문화). 항공·배 비용을 빼면 버스·무료 명소·전통시장으로 알뜰하게 즐길 수 있다는 안내 |
| **1시간 섬 · 권역별 소개** | 공항에서 동·서·남·북 어느 권역이든 차로 약 1시간. 권역마다 대표 명소와 설문대할망 이야기 |
| **동선 짜기** | 지도에서 가고 싶은 곳을 누르면 순서대로 길을 그리고, 가장 짧은 순서로 바꿔 줌. 입장 가능 여부·붐빔(예시)·우도 배편과 렌터카 반입 규칙 안내. **🌐 한국어 ↔ 영어** |
| **취향으로 찾기** | 걷기·하이킹·자전거 / 체험 / 전시·테마파크 / 계절 묶음 → 주제를 고르면 그곳만 지도에 표시 |
| **올레길 · 자전거 섬 일주 도장판** | 꾹 눌러 도장 찍기, 간 거리·남은 시간, 코스 난이도(제주올레 공식 ★), 진행 방향 화살표, 올레 안심 콜센터(영어 안내 포함) |
| **QR 안내 (5개 언어)** | 관광지·한라산·올레·자전거 안내판의 QR 을 찍으면 **휴대폰 언어(한·영·일·중 간체·번체)로 자동** 표시. `/qr` 에서 QR 을 모아 인쇄 |
| **QR 메뉴 · 음식 찾기** | 식당마다 제각각인 번역 대신 하나의 공식 번역본으로 제주 음식 이름·설명 제공 |
| **AI 여행 도우미** | 챗봇과 AI 일정 짜기. 일정에는 DB 에 있는 실제 관광지만 넣고, AI 가 지어낸 장소는 버림 |
| **앱 (Flutter)** | 홈 화면 하나(어디로 가볼까요? → 동선 짜기·지도·음식 찾기·권역별 소개·QR), 도장판, 맨 아래 "웹에서 자세히 보기"로 웹 서비스 열기. 탐색·내 여행 탭과 챗봇 단추는 뺐고 화면 파일은 남겨 둠 |

## 구조

```
[web  Next.js]  ─┐
                 ├─→ [api  FastAPI] ─→ Supabase (PostgreSQL)
[app  Flutter]  ─┘          └─→ Gemini · TourAPI · Open-Meteo
```

| 폴더 | 내용 |
|---|---|
| `web/` | 웹 화면 (Next.js, Tailwind) — 화면 문구·데이터의 원본(`src/lib/`) |
| `api/` | 서버 (FastAPI) · 테스트(pytest) · 웹에서 내보낸 화면 자료(`data/content_*.json`) |
| `app/` | 안드로이드 앱 (Flutter) |
| `supabase/` | DB 테이블 정의 (SQL) |
| `docs/` | 문서 (아래 "문서" 표) |

## 쓴 기술

| 구분 | 기술 |
|---|---|
| 웹 | Next.js · TypeScript · Tailwind |
| 앱 | Flutter |
| 서버 | Python · FastAPI |
| DB · 로그인 | Supabase |
| AI | Gemini |
| 배포 | Vercel |
| 작업 도구 | Claude Code · Git/GitHub |

## 내가 직접 한 일

- **기획 · 방향 결정:** 주제를 "Korea, then Jeju"로 정하고, 중국 쏠림(70.2%)을 근거로 여러 나라 손님으로 넓히는 목표를 세웠습니다. 앱에 무엇을 넣고 뺄지도 직접 정했습니다.
- **검수 · 피드백:** 앱과 소개 영상을 직접 보고 문구, 발음, 타이밍, 화면 위치를 하나씩 짚어 고치게 했습니다.
- **실제 경험 반영:** 홍콩 영수증을 번역기로 비춰 본 일과 외국인과 이야기하며 알게 된 맵기 오해를 내용에 넣었습니다.
- 코드는 AI 도구(Claude Code)와 함께 만들었고, 기능과 문구는 제가 정하고 화면에서 확인했습니다.

## 막혔던 것과 해결한 방법

- **소리와 화면이 어긋남:** 소개 영상의 자막이 소리보다 0.33초 늦었습니다. 영상에서 소리를 뽑아 글자 치는 소리의 시작점을 재서 그만큼 앞당겼습니다.
- **AI 음성이 어색하게 읽음:** "외국인"이 "외꾹인"처럼 들렸습니다. 자막은 그대로 두고, 읽는 글자만 따로 지정해 고쳤습니다.
- **완주 표시가 안 보임:** 도장판을 다 채워도 축하 표시가 안 보인다는 말을 듣고, 지도가 화면 밖에 있었을 거라 보고 완주하면 지도로 자동으로 올라가게 했습니다(웹·앱).

## 지키는 규칙

1. 화면(web·app)은 DB 나 외부 API 를 직접 부르지 않고 **반드시 서버(api)를 거칩니다.** Supabase 는 화면에서 구글 로그인에만 씁니다.
2. **비밀 키는 `api/.env` 에만** 둡니다. `.env`, `.env.local`, `env.json` 은 git 에 올리지 않습니다.
3. 기능 하나씩: 단위 테스트 → 실제 실행 → 화면 확인 → [체크리스트](docs/CHECKLIST.md) 갱신 → 커밋. 확인하지 못한 것은 ⏳ 로 남깁니다.

## 처음 실행하기

준비물: Node.js 22 이상 · Python 3.12 이상 · Flutter(앱) · Supabase 프로젝트
폴더는 `C:\work\jeju-hanbakwi` 처럼 **영문 경로**에 두세요.

### 1. DB

Supabase 대시보드 > SQL Editor 에 [`supabase/migrations/`](supabase/migrations) 의 SQL 파일을 **번호 순서대로** 실행합니다.

### 2. 서버 (api)

```bash
cd api
python -m venv .venv
.venv\Scripts\activate            # macOS·Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
copy .env.example .env            # 그다음 .env 를 열어 값을 채웁니다
uvicorn main:app --reload
```

`http://localhost:8000/docs` 에서 주소를 직접 눌러 볼 수 있습니다. 테스트는 `pytest`.

### 3. 웹 (web)

```bash
cd web
npm install
npm run dev
```

`http://localhost:3000` · 검사: `npm run lint` · `npx tsc --noEmit` · `npm test` · `npm run build`
화면 문구·데이터를 고친 뒤에는 `npm run content:export` 로 서버 자료(`api/data`)도 맞춥니다.

### 4. 앱 (app)

```bash
cd app
copy env.example.json env.json    # 값을 채웁니다
flutter run --dart-define-from-file=env.json
```

검사: `flutter analyze` · `flutter test`

## 문서

| 문서 | 내용 |
|---|---|
| [구조와 설계](docs/architecture.md) | 층 나누기, 설계 패턴, 자료가 흐르는 길, 테스트 전략 |
| [API 명세](docs/api.md) | 서버 주소와 응답 모양 (웹·앱이 함께 쓰는 약속) |
| [화면·디자인 기준](docs/design.md) | 디자인 토큰, 화면 구성 |
| [배포 안내](docs/deploy.md) | Supabase + Vercel 무료 등급에 올리는 순서 |
| [운영과 수정](docs/operations.md) | 올린 뒤 살펴보기, 데이터 바꾸기, 사고 대응 |
| [체크리스트](docs/CHECKLIST.md) | 무엇을 확인했고 무엇이 남았는지 |
| [사진 출처](docs/photo-credits.md) | 사진의 저작자와 라이선스 |

## 앞으로

- 첫 화면 · 앱 화면도 여러 언어로 (지금은 동선 짜기 영어, QR 안내 5개 언어)
- 운영 시간 · 붐빔 · 배 운항을 공식 실시간 자료와 연결 (지금은 예시)
- 배포 후 실제 휴대폰으로 QR 찍기 · 로그인 흐름 확인

## 쓰는 외부 서비스 (모두 무료 등급)

Supabase · Vercel · Google Gemini · 한국관광공사 TourAPI · Open-Meteo

---

수업용 샘플 "제주 한 바퀴"를 바탕으로 주제와 기능을 바꿔 만든 프로젝트입니다.

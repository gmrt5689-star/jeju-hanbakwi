"""제주 여행 도우미 챗봇. (POST /chat)

AI(Gemini)에게 "관광지 찾기" 도구 하나를 쥐여 줍니다. 관광지를 추천할 때는 이 도구로 우리 DB 에서 찾은 곳만 말하게 해서,
AI 가 없는 장소를 지어내지 않게 합니다. 답에 이름이 나온 관광지는 sources 로 함께 돌려줘 화면이 카드로 보여 줍니다.
대화는 저장하지 않습니다. 화면이 최근 대화(history)를 함께 보내면 그걸로 앞 이야기를 이어 갑니다.
"""

import logging

from fastapi import HTTPException

from config import settings
from constants import AREAS, THEMES
from schemas import ChatRequest
from services.plan_ai import AI_TIMEOUT_MS, run_tool
from services.plan_common import brief

log = logging.getLogger("chat")

MAX_ROUNDS = 4      # 도구를 부르는 왕복 3번 + 마지막 답. 챗봇은 빨리 답하는 게 중요합니다.
MAX_SOURCES = 5     # 답 아래 카드로 보여 줄 관광지 수

SYSTEM_PROMPT = f"""너는 제주 여행 도우미 '한바퀴'다.
규칙:
- 손님이 쓴 언어로 답한다. (한국어면 존댓말, 영어면 영어, 일본어면 일본어, 중국어면 중국어)
- 관광지를 추천할 때는 반드시 search_spots 도구로 찾은 곳만 이름을 말한다. 도구 결과에 없는 장소를 지어내지 않는다.
- 이동 시간, 날씨 대비, 준비물 같은 일반적인 여행 요령은 도구 없이 답해도 된다.
- 제주 여행과 상관없는 질문은 한 문장으로 정중히 거절하고 제주 여행 이야기로 돌린다.
- 답은 짧게: 다섯 문장 이내. 목록이 필요하면 '- ' 로 시작하는 줄을 3개까지만 쓴다. 마크다운 굵은 글씨(**)는 쓰지 않는다.
- 사용할 수 있는 테마: {", ".join(THEMES)} / 지역: {", ".join(AREAS)}"""


def ask_gemini_chat(message: str, history: list[dict], tools: dict, api_key: str | None = None) -> str:
    """Gemini 에게 앞선 대화와 새 질문을 주고 답 글을 받아 옵니다. 도구는 직접 실행합니다(plan_ai 와 같은 방식)."""
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key or settings.gemini_api_key, http_options=types.HttpOptions(timeout=AI_TIMEOUT_MS))
    config = types.GenerateContentConfig(
        system_instruction=SYSTEM_PROMPT,
        tools=list(tools.values()),
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
        temperature=0.6,
        thinking_config=types.ThinkingConfig(thinking_level="low"),
    )
    contents = [types.Content(role=turn["role"], parts=[types.Part(text=turn["text"])]) for turn in history]
    contents.append(types.Content(role="user", parts=[types.Part(text=message)]))
    for _ in range(MAX_ROUNDS):
        response = client.models.generate_content(model=settings.gemini_model, contents=contents, config=config)
        calls = response.function_calls or []
        if not calls:
            return response.text or ""
        contents.append(response.candidates[0].content)
        results = [types.Part.from_function_response(name=call.name, response=run_tool(tools, call)) for call in calls]
        contents.append(types.Content(role="user", parts=results))
    raise ValueError("AI 가 도구만 부르다 답을 내지 못했습니다.")


def pick_sources(answer: str, found: dict[int, dict]) -> list[dict]:
    """AI 에게 보여 준 관광지 가운데 답에 이름이 나온 곳만 고릅니다. (말하지 않은 곳까지 카드로 보이면 헷갈립니다)"""
    picked = [spot for spot in found.values() if spot["title"] in answer]
    return picked[:MAX_SOURCES]


def chat(body: ChatRequest, repo, ask=ask_gemini_chat, user_key: str | None = None) -> dict:
    """질문 하나에 답합니다. ask 는 "AI 에게 묻는 함수"로, 테스트에서는 가짜로 바꿔 끼웁니다."""
    if not (user_key or settings.gemini_api_key):
        raise HTTPException(status_code=503, detail="지금은 챗봇을 쓸 수 없어요. (AI 키가 설정되지 않았어요)")

    found: dict[int, dict] = {}

    def search_spots(keyword: str = "", theme: str = "", area: str = "", indoor_only: bool = False) -> list[dict]:
        """제주 관광지를 우리 DB 에서 찾는다.

        Args:
            keyword: 이름이나 한 줄 소개에 들어간 낱말. 예: 폭포, 성산, 시장
            theme: 테마 하나. 예: 바다, 오름, 숲, 박물관, 아이와
            area: 지역 하나. 제주시, 서귀포시, 동부, 서부 중 하나
            indoor_only: 실내만 찾으려면 true (비 오는 날)
        """
        items, _ = repo.list_spots(
            q=keyword or None,
            theme=theme if theme in THEMES else None,
            area=area if area in AREAS else None,
            indoor=True if indoor_only else None,
            size=8,
        )
        for spot in items:
            found[spot["id"]] = spot
        return [brief(spot) for spot in items]

    history = [turn.model_dump() for turn in body.history]
    try:
        answer = ask(body.message, history, {"search_spots": search_spots}, user_key).strip()
    except Exception as error:
        # 키가 오류 글에 섞여 로그에 남지 않게 종류만 적습니다.
        log.warning("챗봇 AI 호출 실패: %s", type(error).__name__)
        raise HTTPException(status_code=502, detail="AI 가 답하지 못했어요. 잠시 뒤 다시 물어봐 주세요.") from error
    if not answer:
        raise HTTPException(status_code=502, detail="AI 가 빈 답을 보냈어요. 다시 물어봐 주세요.")
    return {"answer": answer[:2000], "sources": pick_sources(answer, found)}

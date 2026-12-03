"""제주 여행 도우미 챗봇 주소. 누구나 쓸 수 있습니다.

받아 넘기고 돌려주기만 합니다. 답을 만드는 일은 services/chat.py 가 합니다.
X-Gemini-Key 헤더는 /agent/plan 과 같습니다(이 요청에만 쓰고 저장하지 않음).
"""

from fastapi import APIRouter, Depends, Request

from deps import get_chat_asker
from repo import get_repo
from routers.agent import UserKey
from schemas import ChatRequest, ChatResponse
from services import chat as chat_service
from services.photos import with_photo_addresses

router = APIRouter(tags=["챗봇"])


@router.post("/chat", response_model=ChatResponse)
def chat(body: ChatRequest, request: Request, user_key: UserKey = None, repo=Depends(get_repo), ask=Depends(get_chat_asker)):
    result = chat_service.chat(body, repo, ask=ask, user_key=user_key)
    result["sources"] = with_photo_addresses(result["sources"], request)
    return result

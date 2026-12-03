"""발표 화면 자료 주소. 앱이 웹과 같은 첫 화면·동선 지도를 그리려고 부릅니다. 누구나 볼 수 있습니다. (일은 services/content.py)"""

from fastapi import APIRouter

from services import content

router = APIRouter(prefix="/content", tags=["발표 화면 자료"])


@router.get("/home")
def home():
    """첫 화면: 문구, 관광객 추세·국적 비율, 권역 카드(서·남·동·북), 먹거리, 취향 여행 묶음."""
    return content.load("home")


@router.get("/route")
def route():
    """동선 짜기 지도: 해안선·권역·큰길·올레길/자전거길, 명소, 취향 주제, 이동 속도."""
    return content.load("route")


@router.get("/dishes")
def dishes():
    """음식 찾기: 육·해·공 → 재료 → 요리(다섯 언어 이름·풀이·맵기·사진), 비슷한 말 묶음(생선·매운 …)과 그 요리 id."""
    return content.load("dishes")

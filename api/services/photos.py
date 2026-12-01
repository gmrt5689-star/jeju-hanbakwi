"""사진 주소 완성하기.

내 주제의 사진은 우리 서버가 직접 내줍니다. (api/static/photos/S001.jpg → /photos/S001.jpg)
DB 에는 "/photos/S001.jpg" 처럼 짧은 주소만 두고, 응답할 때 이 서버의 주소를 앞에 붙입니다.
(main 브랜치 services/photos.py 와 같은 방식)
"""

from pathlib import Path

from fastapi import Request

from config import settings

PHOTO_DIR = Path(__file__).parent.parent / "static" / "photos"


def with_photo_address(spot: dict, request: Request) -> dict:
    """짧은 사진 주소 앞에 이 서버의 주소를 붙인 새 사전을 돌려줍니다.

    웹은 localhost:8000, 에뮬레이터는 10.0.2.2:8000 으로 이 서버를 부릅니다.
    요청이 들어온 주소를 그대로 붙여 주면 각자 자기가 닿을 수 있는 주소로 사진을 받습니다.
    바깥 사진(https://...)이나 사진이 없는 경우는 그대로 둡니다.
    """
    image_url = spot.get("image_url")
    if not image_url or not image_url.startswith("/"):
        return spot
    base = settings.public_api_url or str(request.base_url).rstrip("/")
    return {**spot, "image_url": base + image_url}  # 원본은 건드리지 않고 복사본을 돌려줍니다


def with_photo_addresses(spots: list[dict], request: Request) -> list[dict]:
    return [with_photo_address(spot, request) for spot in spots]

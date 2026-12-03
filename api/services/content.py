"""발표 화면 · 동선 지도 · 음식 찾기 자료. (GET /content/home · /content/route · /content/dishes)

자료는 웹이 만든 JSON(api/data/content_*.json)을 그대로 내줍니다. 웹의 homeData.ts · routeData.ts 에서
`npm run content:export` 로 만들고, 웹 테스트(contentExport.test.ts)가 둘이 같은지 지켜봅니다.
사진 주소("/photos/...")는 이 서버의 /photos 에서 내주므로 화면이 서버 주소를 앞에 붙여 씁니다.
"""

import json
from functools import lru_cache

from services.topics import DATA_DIR

NAMES = {"home": "content_home.json", "route": "content_route.json", "dishes": "content_dishes.json"}


@lru_cache(maxsize=None)
def load(name: str) -> dict:
    """자료는 바뀌지 않으니 한 번만 읽어 둡니다."""
    return json.loads((DATA_DIR / NAMES[name]).read_text(encoding="utf-8"))

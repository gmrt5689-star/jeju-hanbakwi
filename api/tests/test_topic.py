"""내 주제 데이터 연결: 지역 거르기, 사진 주소 완성, 사진 내주기, 그리고 seed_topic.sql 자체 점검."""

import re
from pathlib import Path

from config import settings
from services.photos import PHOTO_DIR

ROOT = Path(__file__).parent.parent.parent
SEED = ROOT / "supabase" / "seed_topic.sql"


# ---------------------------------------------------------------- 지역 거르기

def test_spots_area_filter(client, repo):
    body = client.get("/spots", params={"area": "서부"}).json()
    # 가짜 DB 의 서부 개수는 main 에서 바뀔 수 있어, 숫자를 박지 않고 가짜 DB 에서 셉니다.
    assert body["total"] == sum(1 for s in repo.spots if s["area"] == "서부")
    assert {s["area"] for s in body["items"]} == {"서부"}


def test_spots_unknown_area_is_empty(client):
    body = client.get("/spots", params={"area": "없는지역"}).json()
    assert body == {"items": [], "next_cursor": None, "total": 0, "size": 20}


# ---------------------------------------------------------------- 사진 주소

def test_short_photo_address_gets_server_address(client, repo):
    repo.spots[0]["image_url"] = "/photos/S001.jpg"
    assert client.get("/spots/1").json()["image_url"] == "http://testserver/photos/S001.jpg"
    assert client.get("/spots").json()["items"][0]["image_url"] == "http://testserver/photos/S001.jpg"


def test_outside_photo_and_no_photo_stay_as_is(client, repo):
    repo.spots[0]["image_url"] = "https://example.com/a.jpg"
    repo.spots[1]["image_url"] = None
    assert client.get("/spots/1").json()["image_url"] == "https://example.com/a.jpg"
    assert client.get("/spots/2").json()["image_url"] is None


def test_public_api_url_wins(client, repo, monkeypatch):
    monkeypatch.setattr(settings, "public_api_url", "https://api.example.com")
    repo.spots[0]["image_url"] = "/photos/S001.jpg"
    assert client.get("/spots/1").json()["image_url"] == "https://api.example.com/photos/S001.jpg"


def test_photo_file_is_served(client):
    res = client.get("/photos/S001.jpg")
    assert res.status_code == 200
    assert res.headers["content-type"] == "image/jpeg"
    assert client.get("/photos/none.jpg").status_code == 404


# ---------------------------------------------------------------- seed_topic.sql 점검

def _rows():
    text = SEED.read_text(encoding="utf-8")
    return re.findall(r"^\s*\('sample', '(S\d{3})', '[^']*', '([^']*)', '([^']*)'.*?'(/photos/S\d{3}\.jpg)', '([^']*)'", text, re.M)


def test_seed_has_20_spots_5_per_area():
    rows = _rows()
    assert len(rows) == 20
    assert len({r[0] for r in rows}) == 20  # 아이디가 겹치지 않음
    areas = [r[2] for r in rows]
    assert {a: areas.count(a) for a in set(areas)} == {"동부": 5, "서부": 5, "서귀포시": 5, "제주시": 5}


def test_seed_uses_allowed_values_and_existing_photos_with_credit():
    from constants import AREAS, CATEGORIES

    for source_id, category, area, image_url, credit in _rows():
        assert category in CATEGORIES
        assert area in AREAS
        assert (PHOTO_DIR / Path(image_url).name).exists(), image_url
        assert " · " in credit  # "저작자 · 라이선스"


def test_dummy_seed_saekdal_uses_allowed_values_and_photo():
    """더미 데이터(seed_saekdal.sql)도 허용된 분류·권역·테마를 쓰고, 사진 파일과 출처가 있어야 합니다."""
    from constants import AREAS, CATEGORIES, THEMES

    text = (SEED.parent / "seed_saekdal.sql").read_text(encoding="utf-8")
    rows = re.findall(r"^\s*\('dummy', '(D\d{3})', '[^']*', '([^']*)', '([^']*)'.*?'(/photos/D\d{3}\.jpg)', '([^']*)'.*?array\[([^\]]*)\]", text, re.M)
    assert len(rows) == 1
    source_id, category, area, image_url, credit, tags = rows[0]
    assert category in CATEGORIES
    assert area in AREAS
    assert (PHOTO_DIR / Path(image_url).name).exists(), image_url
    assert " · " in credit
    assert all(t.strip("'") in THEMES for t in tags.split(","))

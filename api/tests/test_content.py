"""발표 화면 자료 주소: 모양과 사진 파일."""

from services.photos import PHOTO_DIR


def test_첫_화면_자료(client):
    body = client.get("/content/home").json()
    assert [g["id"] for g in body["legend"]] == ["west", "south", "east", "north"]
    assert all(g["spots"] for g in body["legend"])
    assert body["visitorTrend"][0]["year"] == 2011
    assert body["copy"]["heroTitle"]


def test_동선_지도_자료(client):
    body = client.get("/content/route").json()
    ids = {s["id"] for s in body["spots"]}
    assert "hallasan" in ids and "seongsan" in ids
    # 주제의 장소는 모두 지도 명소 안에 있어야 합니다.
    assert all(i in ids for spots in body["topicSpots"].values() for i in spots)
    assert body["moveKmh"] == {"car": 45, "walk": 4, "bike": 15}


def test_음식_찾기_자료(client):
    body = client.get("/content/dishes").json()
    ids = {d["id"] for d in body["dishes"]}
    families = {f["id"] for f in body["families"]}
    assert all(d["family"] in families for d in body["dishes"])
    # 묶음(생선·매운 …)에 든 요리는 모두 사전에 있어야 합니다.
    assert all(i in ids for c in body["categories"] for i in c["dishIds"])
    assert set(body["dishes"][0]["name"]) == {"ko", "en", "ja", "zh", "zh-Hant"}


def test_자료의_사진은_서버가_내줄_수_있다(client):
    body = [client.get(f"/content/{n}").json() for n in ("home", "dishes")]
    srcs = []

    def walk(v):
        if isinstance(v, str) and v.startswith("/photos/"):
            srcs.append(v)
        elif isinstance(v, list):
            for x in v:
                walk(x)
        elif isinstance(v, dict):
            for x in v.values():
                walk(x)

    walk(body)
    assert srcs and all((PHOTO_DIR / s.removeprefix("/photos/")).exists() for s in srcs)
    assert client.get(srcs[0]).status_code == 200

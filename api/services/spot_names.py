"""관광지 이름의 영어·일본어·중국어(간체) 표기.

챗봇이 외국어로 답할 때, 답 속의 한국어 관광지 이름을 이 표의 이름으로 바꿔 보여 줍니다.
AI 에게 "이름을 옮겨 써라"고 시키면 가벼운 모델은 글자를 섞어 쓰거나(協재해수욕장) 답 언어까지 흔들려서,
이름은 서버가 표를 보고 바꿉니다. DB 에 관광지를 더하면 여기에도 한 줄 더하세요. (없으면 한국어 이름 그대로)
표기는 한국관광공사 외국어 안내에서 흔히 쓰는 이름을 따랐습니다.
"""

# 한국어 이름: (영어, 일본어, 중국어 간체)
SPOT_NAMES: dict[str, tuple[str, str, str]] = {
    "성산일출봉": ("Seongsan Ilchulbong Peak", "城山日出峰", "城山日出峰"),
    "만장굴": ("Manjanggul Lava Tube", "万丈窟", "万丈窟"),
    "협재해수욕장": ("Hyeopjae Beach", "挟才海水浴場", "挟才海水浴场"),
    "오설록 티뮤지엄": ("O'sulloc Tea Museum", "オーソルロク ティーミュージアム", "O'sulloc茶博物馆"),
    "동문재래시장": ("Dongmun Traditional Market", "東門在来市場", "东门传统市场"),
    "우도": ("Udo Island", "牛島", "牛岛"),
    "함덕해수욕장": ("Hamdeok Beach", "咸徳海水浴場", "咸德海水浴场"),
    "비자림": ("Bijarim Forest", "榧子林", "榧子林"),
    "수월봉": ("Suwolbong Peak", "水月峰", "水月峰"),
    "산방산": ("Sanbangsan Mountain", "山房山", "山房山"),
    "송악산 둘레길": ("Songaksan Mountain Trail", "松岳山 遊歩道", "松岳山环山步道"),
    "정방폭포": ("Jeongbang Waterfall", "正房瀑布", "正房瀑布"),
    "대포 주상절리대": ("Daepo Jusangjeolli Cliff", "大浦柱状節理帯", "大浦柱状节理带"),
    "천제연폭포": ("Cheonjeyeon Waterfalls", "天帝淵瀑布", "天帝渊瀑布"),
    "외돌개": ("Oedolgae Rock", "外石塊（ウェドルゲ）", "孤石（外石块）"),
    "서귀포매일올레시장": ("Seogwipo Maeil Olle Market", "西帰浦毎日オルレ市場", "西归浦每日偶来市场"),
    "한라산 어리목 탐방로": ("Hallasan Eorimok Trail", "漢拏山 御里牧 登山道", "汉拿山御里牧登山路"),
    "용두암": ("Yongduam Rock", "龍頭岩", "龙头岩"),
    "제주돌문화공원": ("Jeju Stone Park", "済州石文化公園", "济州石文化公园"),
    "국수문화거리": ("Noodle Culture Street", "ククス文化通り", "面条文化街"),
    "중문색달해수욕장": ("Jungmun Saekdal Beach", "中文穡達海水浴場", "中文穑达海水浴场"),
}

LANG_INDEX = {"en": 0, "ja": 1, "zh": 2}


def name_in(title: str, lang: str) -> str | None:
    """관광지 이름을 그 언어로. 표에 없거나 한국어면 None."""
    names = SPOT_NAMES.get(title)
    if not names or lang not in LANG_INDEX:
        return None
    return names[LANG_INDEX[lang]]

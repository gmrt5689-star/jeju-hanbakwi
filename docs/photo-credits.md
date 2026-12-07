# 샘플 사진 출처

샘플 관광지 사진은 모두 [위키미디어 공용](https://commons.wikimedia.org)에서 가져왔고, 각 사진의 라이선스(CC BY · CC BY-SA · CC0 · 퍼블릭 도메인)에 따라 저작자와 라이선스를 표시합니다.

- 사진 파일은 `api/static/photos/` 에 있고(가로 960px, 원본을 고치지 않고 크기만 줄인 것), 우리 서버가 `/photos/S001.jpg` 주소로 내줍니다. 수업 중 바깥 사이트 접속이 막혀도 사진이 나오게 하려는 것입니다.
- 화면에서는 상세 화면의 사진 아래에 출처를 보여 줍니다(`image_credit`, `image_source_url`).
- 사진마다 아래 표의 라이선스가 그대로 적용됩니다(저장소의 다른 코드와 별개). CC BY-SA 사진을 고쳐서 다시 배포하면 같은 라이선스를 붙여야 합니다.
- 사진이 있는 곳 55 / 전체 68. 알맞은 공개 사진을 찾지 못한 곳은 대체 그림으로 나옵니다.
- `my-jeju` 브랜치의 내 주제 데이터 20곳(`supabase/seed_topic.sql`)의 사진 `S001 · S002 · S003 · S004 · S005 · S007 · S009 · S015 · S019 · S020 · S021 · S024 · S031 · S032 · S034 · S039 · S041 · S049 · S052 · S060` 은 `api/static/photos/` 에 있고, 서버가 `/photos/S001.jpg` 주소로 내줍니다. 첫 화면 "서부 권역" 카드가 쓰는 `S009 · S052` 는 `web/public/photos/` 에도 있습니다. 저작자·라이선스는 아래 표와 같고, DB 의 `image_credit` 에도 넣어 화면의 사진 아래에 표시합니다. 이 중 저작권이 없는 사진(CC0·퍼블릭 도메인)은 S007·S021·S031·S039·S041 이고, 나머지는 저작자 표시가 필요한 CC BY·CC BY-SA 입니다.
- 내 주제로 바꿀 때는 직접 찍은 사진이나 TourAPI 사진(한국관광공사, 공공누리 조건 확인)을 쓰세요.

| 파일 | 관광지 | 저작자 | 라이선스 | 원본 |
|---|---|---|---|---|
| `S001.jpg` | 성산일출봉 | Korea.net (KOCIS)on Service | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_from_the_air.jpg) |
| `S002.jpg` | 한라산 어리목 탐방로 | Basile Morin | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Wooden_staircase_steps_in_the_forest_of_Hallasan_Park_Eorimok_Trail_at_dusk_on_Jeju_Island_in_South_Korea.jpg) |
| `S003.jpg` | 만장굴 | Gary Cycles | CC BY 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Manjanggul_Lava_tube.jpg) |
| `S004.jpg` | 협재해수욕장 | Lcarrion88 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Hyeopjae_Beach_Scenery.jpg) |
| `S005.jpg` | 우도 | Integral | CC BY-SA 2.0 kr | [보기](https://commons.wikimedia.org/wiki/File:Red_algal_nodule_beach.JPG) |
| `S006.jpg` | 천지연폭포 | Martin Chen | CC BY 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Korea-Jeju-Cheonjiyeon_Waterfall-01.jpg) |
| `S007.jpg` | 정방폭포 | Abasaa | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Jeongbang_Waterfall_01.JPG) |
| `S008.jpg` | 섭지코지 | song songroov | CC BY 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Seopjikoji-ro,_Seongsan-eup,_Seogwipo-si,_Jeju-do,_South_Korea_-_panoramio_-_song_songroov_(7).jpg) |
| `S009.jpg` | 오설록 티뮤지엄 | 골뱅이 | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:O%27Sulloc_Tea_Museum,_Jeju_(%EC%98%A4%EC%84%A4%EB%A1%9D_%EB%85%B9%EC%B0%A8%EB%B0%95%EB%AC%BC%EA%B4%80,_%EC%A0%9C%EC%A3%BC)_-_panoramio.jpg) |
| `web/public/photos/osulloc-field-original.jpg` | 오설록 녹차밭(티뮤지엄 전망대에서) | 제주특별자치도 (제주데이터허브 「제주특별자치도_무장애여행정보_오설록」) | ⏳ 데이터 페이지에 이용 조건이 적혀 있지 않음 — 공공기관 공개 자료로 출처를 표시해 씀 | [보기](https://jejudatahub.net/data/view/data/TOURISM/635) · 원본 그대로(크기만 1600×1200 으로 줄임) |
| `web/public/photos/suwolbong-view-mine.jpg` | 수월봉에서 내려다본 차귀도와 바다 | 직접 촬영 | 직접 찍은 사진(저작권 본인) | 크기만 1600px 너비로 줄임 |
| `web/public/photos/hongkong-receipt-items.jpg` | 언어 도움: 홍콩 영수증을 번역기로 비춘 화면 | 직접 촬영 | 직접 찍은 사진(저작권 본인) | 품목 줄만 잘라 냄(가게 번호·전화·결제 번호·날짜·바코드 제외) |
| `web/public/photos/cupramen-sodium.webp` | 언어 도움: 맵기 오해 경험담(컵라면 뚜껑 나트륨 눈금) | 직접 촬영 | 직접 찍은 사진(저작권 본인) | 그대로 씀. 제품 포장이 보이는 사진이라 상업적 사용은 피함 |
| `web/public/photos/sanbangsan-olle10.jpg` | 제주올레 10코스에서 본 사계 해안과 산방산 | Jeju Olle Foundation (사단법인 제주올레) | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jejuolle_Route_10.jpg) · 크기만 1600×1067 로 줄임 |
| `web/public/photos/hyeongjeseom-kto.jpg` | 사계 바닷가에서 본 형제섬 | 제주관광공사 비짓제주 (한국관광공사 관광정보, 위기브 "형제섬" 페이지에 실림) | ⏳ 공공누리 유형 미확인(관광공사 사진은 보통 제1유형 또는 제3유형) — 바꾸지 않고 출처를 밝혀 씀 | [보기](https://www.wegive.co.kr/contents/wetownDetail/128793) · 원본 그대로(940×627), 사진 속 © 표시 유지 |
| `api/static/photos/D001.jpg` | 중문색달해수욕장 (더미 데이터용, 위 사진과 같은 파일) | Yoo Chung | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Beach_at_Jungmun_Tourism_Complex.jpg) |
| `web/public/photos/saekdal-beach.jpg` | 중문색달해수욕장 | Jisoo-U | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jungmun_Beach_1.jpg) · 원본 그대로(1440×810) |
| `web/public/photos/daepo-jusangjeolli.jpg` | 대포 주상절리대 | Jocelyndurrey | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%EB%8C%80%ED%8F%AC_%EC%A3%BC%EC%83%81%EC%A0%88%EB%A6%AC_(3).jpg) · 크기만 줄임 |
| `web/public/photos/saeyeongyo.jpg` | 새연교 | Jocelyndurrey | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%83%88%EC%97%B0%EA%B5%90_(3).jpg) · 크기만 줄임(최대 1600px) |
| `web/public/photos/soesokkak-5.jpg` | 쇠소깍 | Jocelyndurrey | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%87%A0%EC%86%8C%EA%B9%8D_(5).jpg) · 크기만 줄임 |
| `web/public/photos/S006.jpg` | 천지연폭포 (main 브랜치 사진 그대로) | Martin Chen | CC BY 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Korea-Jeju-Cheonjiyeon_Waterfall-01.jpg) · 크기만 줄임(최대 1600px) |
| `web/public/photos/seongsan-ilchulbong.jpg` | 성산일출봉 | Justin De La Ornellas | CC BY 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Seongsan_Jeju_Island_%EC%A0%9C%EC%A3%BC%EB%8F%84.jpg) · 크기만 줄임(긴 변 1600px) |
| `web/public/photos/udo-sunrise-peak.jpg` | 우도에서 본 성산일출봉 | gary4now | CC BY 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Sunrise_peak_from_Udo_island_-_panoramio.jpg) · 크기만 줄임(긴 변 1600px) |
| `web/public/photos/seopjikoji.jpg` | 섭지코지 | song songroov | CC BY 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Seopjikoji-ro,_Seongsan-eup,_Seogwipo-si,_Jeju-do,_South_Korea_-_panoramio.jpg) · 크기만 줄임(긴 변 1600px) |
| `web/public/photos/pyoseon-beach.jpg` | 표선해수욕장 | Jocelyndurrey | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%ED%91%9C%EC%84%A0%ED%95%B4%EB%B9%84%EC%B9%98%ED%95%B4%EB%B3%80_(1).jpg) · 크기만 줄임(긴 변 1600px) |
| `web/public/photos/bijarim.jpg` | 비자림 | ProjectManhattan | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Bijarim_forest,_Jeju.jpg) · 크기만 줄임(긴 변 1600px) |
| `web/public/photos/geum-oreum-crater.jpg` | 금오름 (북부 카드) | Yeon So Jeong | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Geumoreum(%EA%B8%88%EC%98%A4%EB%A6%84).jpg) · 원본 그대로(960px) |
| `web/public/photos/hamdeok-beach.jpg` | 함덕해수욕장 (북부 카드) | Hong Da Hyeon | CC0 | `S021.jpg` 와 같은 사진 |
| `web/public/photos/manjanggul.jpg` | 만장굴 (북부 카드) | Gary Cycles | CC BY 2.0 | `S003.jpg` 와 같은 사진 |
| `web/public/photos/dongmun-market-alley.jpg` | 동문시장 (북부 카드) | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Dongmun_Traditional_Market_04.jpg) · Commons 에서 크기만 줄인 것(긴 변 1280px) |
| `web/public/photos/food-galchi-jorim.jpg` | 먹거리: 갈치조림 | Dr 방원장 | CC BY 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Galchi-aehobak-jorim.jpg) · 크기만 줄임(짧은 변 640px) |
| `web/public/photos/food-gogi-guksu.jpg` | 먹거리: 고기국수 | 신동혁 | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Gogi-guksu.jpg) · 크기만 줄임(짧은 변 640px) |
| `web/public/photos/food-pork-ssam.jpg` | 먹거리: 돼지고기 쌈 | 대경라이프 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Samgyeopsal-gui-ssam.jpg) · 크기만 줄임(짧은 변 640px) |
| `web/public/photos/food-seafood.jpg` | 먹거리: 해산물 모둠 | LWY (flickr) | CC BY 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Korean.cuisine-Hoe-01.jpg) · 크기만 줄임(짧은 변 640px) |
| `web/public/photos/food-haemul-ramyeon.jpg` | 먹거리: 해물라면 | lazy fri13th | CC BY 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Haemul-ramyeon.jpg) · 크기만 줄임(짧은 변 640px) |
| `web/public/photos/food-haejangguk.jpg` | 먹거리: 해장국 | lazy fri13th | CC BY 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Haejang-guk_3.jpg) · 크기만 줄임(짧은 변 640px) |
| `web/public/photos/food-samgyetang.jpg` | 먹거리: 삼계탕 | ayustety | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Korean.food-Samgyetang-01.jpg) · 크기만 줄임(짧은 변 640px) |
| `web/public/photos/food-chicken.jpg` | 먹거리: 치킨(반반) | ewhity | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Korean_fried_chicken_(banban).jpg) · 크기만 줄임(짧은 변 640px) |
| `S010.jpg` | 아쿠아플라넷 제주 | Camodr25 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Hanwha_Aquaplanet_Jeju_Island_Entrance.JPG) |
| `S011.jpg` | 제주민속촌 | G41rn8 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Korean_Folk_Village_IMG_2127.jpg) |
| `S012.jpg` | 국립제주박물관 | Republic of Koreaf Korea | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Island_20141129_10_(15926202611).jpg) |
| `S013.jpg` | 넥슨컴퓨터박물관 | Narnars0 | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Nexon_Computer_Museum.jpg) |
| `S014.jpg` | 사려니숲길 | 기나ㅏㄴ | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%82%AC%EB%A0%A4%EB%8B%88%EC%88%B2%EA%B8%B8_%EC%99%B8%EB%B6%80_%EB%AA%A8%EC%8A%B5.jpg) |
| `S015.jpg` | 비자림 | Sgroey | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Bijarim_nutmeg_forest_jeju_korea_3.jpg) |
| `S016.jpg` | 새별오름 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Saebyeol_Oreum_03.jpg) |
| `S017.jpg` | 용머리해안 | Sadopaul | CC BY 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Cliff_at_Yongmeori_Beach_(2025-01)_2.jpg) |
| `S018.jpg` | 카멜리아힐 | 골뱅이 | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Waterfall,_Camellia_Hill,_Jeju_(%ED%8F%AD%ED%8F%AC,_%EC%A0%9C%EC%A3%BC_%EC%B9%B4%EB%A9%9C%EB%A6%AC%EC%95%84%ED%9E%90)_-_panoramio.jpg) |
| `S019.jpg` | 동문재래시장 | thddbwnd | CC BY 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_dongmun_market_4.JPG) |
| `S020.jpg` | 서귀포매일올레시장 | Seefooddiet | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Seogwipo_Maeil_Olle_Market_03.jpg) |
| `S021.jpg` | 함덕해수욕장 | Hong Da Hyeon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg) |
| `S022.jpg` | 월정리해변 | Sgroey | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_woljeongri_beach_2.jpg) |
| `S023.jpg` | 쇠소깍 | Jocelyndurrey | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%87%A0%EC%86%8C%EA%B9%8D_(5).jpg) |
| `S024.jpg` | 산방산 | Korea.net (KOCIS)on Service | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Sanbangsan_(5983281424).jpg) |
| `S027.jpg` | 제주항공우주박물관 | Hunini | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Aerospace_Museum_20140606-01.JPG) |
| `S028.jpg` | 에코랜드 테마파크 | Christian Bolz | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Ecoland.jpg) |
| `S030.jpg` | 한림공원 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Hallim_Park_21.jpg) |
| `S031.jpg` | 대포 주상절리대 | Bernard Gagnon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Daepo_Jusangjeolli_Cliff_02.jpg) |
| `S032.jpg` | 용두암 | Bohao Zhao | CC BY 3.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%A0%9C%EC%A3%BC_%ED%95%B4%EC%95%88_Yongduam_Rock_-_panoramio.jpg) |
| `S033.jpg` | 이호테우해수욕장 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Iho_Tewoo_Beach_05.jpg) |
| `S034.jpg` | 송악산 둘레길 | Lcarrion88 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Songaksan.jpg) |
| `S035.jpg` | 금오름 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Geum_Oreum_07.jpg) |
| `S038.jpg` | 김녕미로공원 | 골뱅이 | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Gimnyeong_Maze_Park,_Jeju_(%EC%A0%9C%EC%A3%BC_%EA%B9%80%EB%85%95%EB%AF%B8%EB%A1%9C%EA%B3%B5%EC%9B%90)_-_panoramio.jpg) |
| `S039.jpg` | 제주돌문화공원 | Bernard Gagnon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Stone_Park_11.jpg) |
| `S041.jpg` | 천제연폭포 | Abasaa | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Cheonjeyeon_Waterfall_02.JPG) |
| `S042.jpg` | 여미지식물원 | WSTAY.com | CC BY 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Yeomiji.jpg) |
| `S043.jpg` | 제주4·3평화공원 | GtDX8NNO3Efn2oF6q0s3 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_4.3_Peace_Park_-_Memorial_Hall.jpg) |
| `S046.jpg` | 곽지해수욕장 | Jeong seolah | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Gwakji_Beach_in_Jeju_Island,_2022.jpg) |
| `S047.jpg` | 성읍민속마을 | Trainholic | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Seongeup_Historic_Village.jpg) |
| `S048.jpg` | 표선해수욕장 | Jocelyndurrey This photo was taken with LG G3 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%ED%91%9C%EC%84%A0%ED%95%B4%EB%B9%84%EC%B9%98%ED%95%B4%EB%B3%80_(1).jpg) |
| `S049.jpg` | 외돌개 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Oedolgae_2026_02.jpg) |
| `S050.jpg` | 중문색달해수욕장 | Jisoo-U | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jungmun_Beach_2.jpg) |
| `S051.jpg` | 제주현대미술관 | PODO Museum (photo provided by internal archive) | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:PODO_Museum_Front_View_2025.jpg) |
| `S052.jpg` | 수월봉 | Sohyeon Bak | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Suwol_Peak_Geo_Park_3.jpg) |
| `S053.jpg` | 마라도 | https://www.flickr.com/photos/87306261@N00/ | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Marado_Buildings.jpg) |
| `S056.jpg` | 삼성혈 | Abasaa | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Samseonghyeol_03.JPG) |
| `S057.jpg` | 제주목 관아 | Thddbwnd | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Gwandeokjeong_Pavilion_2.JPG) |
| `S058.jpg` | 도두봉 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Dodubong_05.jpg) |
| `S060.jpg` | 국수문화거리 | Seefooddiet | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Gogi-guksu_2024.jpg) |
| `S062.jpg` | 모슬포항 방어거리 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Moseulpo_Port_02.jpg) |
| `S063.jpg` | 세화해변 카페거리 | Bohyunlee | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%84%B8%ED%99%94%ED%95%B4%EC%88%98%EC%9A%95%EC%9E%A52.JPG) |
| `S064.jpg` | 제주들불축제 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Saebyeol_Oreum_01.jpg) |
| `S065.jpg` | 성산일출축제 | Sukkim1996 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Sunrise_with_Seongsan_Ilchulbong.jpg) |
| `S066.jpg` | 서귀포유채꽃축제 | Joycekim77 | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Canola_Flowers_Jeju_Island-_%EC%A0%9C%EC%A3%BC%EB%8F%84_%EC%9C%A0%EC%B1%84%EA%BD%83.jpg) |
| `S067.jpg` | 제주레일바이크 | ProjectManhattan | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Rail_Bike.jpg) |
| `web/public/photos/dish-mackerel-gui.jpg` | 제주 음식 찾기: mackerel-gui | david&alina (Flickr) | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Korean_cuisine-Godeungeo_gui-01.jpg (가로 1200px 이하로 줄임) |
| `web/public/photos/dish-mackerel-hoe.jpg` | 제주 음식 찾기: mackerel-hoe | Geoff Peters from Vancouver, BC, Canada | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Chef%27s_special_Sashimi_(3470637172).jpg (가로 1200px 이하로 줄임) |
| `web/public/photos/dish-dombe-gogi.jpg` | 제주 음식 찾기: dombe-gogi | 신동혁 | CC0 | https://commons.wikimedia.org/wiki/File:Dombe-gogi.jpg (가로 1200px 이하로 줄임) |
| `web/public/photos/dish-haemul-ttukbaegi.jpg` | 제주 음식 찾기: haemul-ttukbaegi | Korea.net (KOCIS) | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:KOCIS_sundubu-jjigae,_Spicy_Soft_Tofu_Stew_(4556151465).jpg (가로 1200px 이하로 줄임) |
| `web/public/photos/dish-jeonbok-juk.jpg` | 제주 음식 찾기: jeonbok-juk | linlilian (Flickr) | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Korean_abalone_porridge-Jeonbokjuk-01A.jpg (가로 1200px 이하로 줄임) |
| `web/public/photos/dish-jeonbok-gui.jpg` | 제주 음식 찾기: jeonbok-gui | T.Tseng | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Grilled_abalone_(28049398713).jpg (가로 1200px 이하로 줄임) |
| `web/public/photos/dish-seongge-miyeokguk.jpg` | 제주 음식 찾기: seongge-miyeokguk | karendotcom127 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Korean_soup-Miyeokguk-01.jpg (가로 1200px 이하로 줄임) |
| `web/public/photos/dish-seongge-bibimbap.jpg` | 제주 음식 찾기: seongge-bibimbap | Republic of Korea | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Namhae_Seafood_Mukbang_Tour_Day2_21.jpg (가로 1200px 이하로 줄임) |
| `web/public/photos/dish-omegi-tteok.jpg` | 제주 음식 찾기: omegi-tteok | Republic of Korea | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Jeju_Island_20141129_11_(15741302010).jpg (가로 1200px 이하로 줄임) |
| `web/public/photos/dish-bing-tteok.jpg` | 제주 음식 찾기: bing-tteok | Tong-Seob Kim (Flickr) | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Korean_cuisine-Jeju_Island-Bingtteok-01.jpg (가로 1200px 이하로 줄임) |
| `web/public/photos/dish-dakbokkeumtang.jpg` | 제주 음식 찾기: dakbokkeumtang | Derek Woodward | CC0 | https://commons.wikimedia.org/wiki/File:13-hadirector1_hoya00571_hoya0057.jpg (가로 1200px 이하로 줄임) |
| `web/public/photos/dish-kkwong-shabu.jpg` | 제주 음식 찾기: kkwong-shabu | 漱石の猫 | CC0 | https://commons.wikimedia.org/wiki/File:Shabu-shabu_Sapporo.jpg (가로 1200px 이하로 줄임) |

## QR 인쇄 모음 길 안내 카드 사진 (추가)

| 파일 | 내용 | 저작자 | 라이선스 | 비고 |
|---|---|---|---|---|
| `web/public/photos/hallasan-eorimok.jpg` | 한라산 어리목 탐방로 | Basile Morin | CC BY-SA 4.0 | `api/static/photos/S002.jpg` 와 같은 사진 |
| `web/public/photos/jeju-path-riders.jpg` | 돌담 옆 길을 걷고 자전거 타는 사람들 | Korea.net / KOCIS | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:KOCIS_Trip_to_Jeju_Island_and_Seoul_(6278677939).jpg) · 너비 700px 미리보기 |
| `web/public/photos/jeju-coast-kocis.jpg` | 제주 바닷가 검은 바위와 바다 | Korea.net / KOCIS | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:KOCIS_Trip_to_Jeju_Island_and_Seoul_(6278636399).jpg) · 너비 700px 미리보기 |
| `web/public/photos/halla-gwaneumsa.jpg` | 눈 덮인 한라산 탐방로(관음사 권역 소개) | Emilynoh | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Halla_mountain_winter_trail.jpg) · 너비 960px 미리보기 |
| `web/public/photos/halla-seongpanak-stairs.jpg` | 한라산 숲 속 나무 계단 탐방로(성판악 권역 소개, 사용자가 고른 사진) | Basile Morin | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Wooden_staircase_along_Yeongsil_Trail_with_the_mountains_of_Hallasan_Park_Jeju_Island_South_Korea.jpg) · 너비 960px 미리보기 |
| `web/public/photos/halla-baengnokdam.jpg` | 백록담 | Sadopaul | CC BY 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Baengnokdam_(2025-01)_3.jpg) · 너비 960px 미리보기 |

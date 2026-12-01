-- seed_saekdal.sql — 더미 데이터: 중문색달해수욕장 1곳 (남부·서귀포시)
-- seed_topic.sql 다음에 실행합니다. (여러 번 실행해도 안전)
--   로컬 Docker:  Get-Content supabase/seed_saekdal.sql | docker compose -f dev/docker-compose.yml exec -T db psql -U postgres
--   Supabase   :  SQL Editor 에 붙여 넣고 실행
--
-- 실제 공공데이터가 아니라 화면·서버 연결을 확인하려고 만든 "더미" 한 줄입니다.
--   주소는 동 단위, 위도·경도는 해변 가운데쯤의 대략값입니다.
--   source 를 'dummy' 로 두어, seed_topic.sql 이 sample 이 아닌 줄을 지울 때 함께 지워지지 않게 합니다.
-- 사진: 위키미디어 공용 "Beach at Jungmun Tourism Complex" (Yoo Chung, CC BY-SA 3.0). 파일은 api/static/photos/D001.jpg.

insert into public.spots
  (source, source_id, title, category, area, address, lat, lng, image_url, image_credit, image_source_url, overview, one_liner, theme_tags, indoor)
values
  ('dummy', 'D001', '중문색달해수욕장', '관광지', '서귀포시', '제주특별자치도 서귀포시 색달동', 33.2447, 126.4106, '/photos/D001.jpg', 'Yoo Chung · CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Beach_at_Jungmun_Tourism_Complex.jpg', '중문관광단지 앞에 활처럼 휘어 펼쳐진 모래 해변입니다. 파도가 좋은 날이 많아 서핑 명소로 꼽히고, 해 질 녘 노을도 아름답습니다. 가까운 대포 주상절리대와 함께 둘러보기 좋습니다.', '중문관광단지 앞에 활처럼 휘어 펼쳐진 모래 해변입니다.', array['바다','체험','사진']::text[], false)
on conflict (source, source_id) do update set
  title = excluded.title, category = excluded.category, area = excluded.area, address = excluded.address,
  lat = excluded.lat, lng = excluded.lng, image_url = excluded.image_url, image_credit = excluded.image_credit,
  image_source_url = excluded.image_source_url, overview = excluded.overview, one_liner = excluded.one_liner,
  theme_tags = excluded.theme_tags, indoor = excluded.indoor, updated_at = now();

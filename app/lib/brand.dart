/// 서비스 이름과 화면 문구. 수강생이 자기 서비스로 바꿀 때 여기만 고치면 됩니다.
class Brand {
  static const String name = '제주 한 바퀴';
  static const String greeting = '어디로 가볼까요?';
  // 홈 맨 아래 "웹에서 자세히 보기": 웹 서비스(배포 주소)를 브라우저로 엽니다.
  static const String detailOpen = '웹에서 자세히 보기';
  static const String detailUrl = 'https://jeju-hanbakwi-git-my-jeju-imhyunbin.vercel.app/';
  static const String searchHint = '가고 싶은 곳, 하고 싶은 것을 검색해 보세요';
  // 홈의 세 기능
  static const String routeCardTitle = '동선 짜기';
  static const String routeCardBody = '지도에서 가고 싶은 곳을 누르면 길과 이동 시간을 보여 드려요.';
  static const String routeOpen = '지도에서 동선 짜 보기';
  static const String regionTitle = '권역별로 둘러보기';
  // 올레길 · 자전거 섬 일주 도장 찍기(웹 ROUTE_PAGE_COPY.stamps 와 같은 문구)
  static const Map<String, String> stampTitle = {'olle': '올레 도장 찍기', 'bike': '인증센터 도장 찍기'};
  static const Map<String, String> stampUnit = {'olle': '코스', 'bike': '구간'};
  static const String stampHint = '다녀온 칸이나 지도의 번호를 1초 남짓 꾹 누르면 도장이 찍혀요. 찍힌 칸은 다시 꾹 누르거나 한 번 눌러 지워요. 순서는 상관없고, 이 기기에 저장돼요.';
  static const String trailDoneKm = '이동한 거리';
  static const String trailLeftKm = '남은 거리';
  static const String trailDoneTime = '이동한 시간';
  static const String trailLeftTime = '남은 시간';
  static const String stampComplete = '한 바퀴 완주! 🎉';
  static const String stampCongrats = '🎉 축하합니다! 🎉';
  static const String stampMapCongratsOff = '지도의 축하 표시 끄기';
  static const String stampMapCongratsOn = '지도에 축하 표시 켜기';
  static const String stampCompleteOlle = '올레길 모든 코스를 걸어서 완주했어요. 제주를 두 발로 한 바퀴 돌았어요!';
  static const String stampCompleteBike = '자전거 섬 일주 모든 구간을 완주했어요. 제주를 자전거로 한 바퀴 돌았어요!';
  static const String stampReset = '도장 모두 지우기';
  // 한라산·올레·자전거: 현장 QR 을 찍으면 열리는 웹 길 안내(손님 휴대폰 언어로)
  static const String trailGuideOpen = 'QR 길 안내 보기 · 5개 언어';
  // 길 난이도: 올레는 제주올레 공식 ★ 1~3개, 자전거는 공식 등급이 없어 대략값
  static const List<String> levelNames = ['쉬움', '보통', '어려움'];
  static const Map<String, String> levelNote = {
    'olle': '점 색은 제주올레 공식 난이도(★ 1~3개)예요.',
    'bike': '자전거길은 공식 등급이 없어요. 같은 해안을 지나는 올레길 난이도와 비슷하게 맞췄어요.',
  };
  static const String regionBody = '권역을 누르면 소개와 그곳 관광지가 나와요. 관광지를 누르면 동선에 담겨요.';
  static const String dishSearchOpen = '음식 이름, 원하는 맛으로 찾아보기 (여러 언어)';
  static const String loginNeedTitle = '로그인이 필요해요';
  static const String loginNeedBody = '찜하기는 로그인 후에 쓸 수 있어요.\n"내 여행" 탭에서 구글로 로그인해 주세요.';
  static const String loginNotReady = '로그인 설정이 아직 없어요';

  // 챗봇 (웹의 CHAT_COPY 와 같은 문구)
  static const String chatOpen = '제주 도우미에게 묻기';
  static const String chatTitle = '제주 도우미 한바퀴';
  static const String chatSubtitle = 'AI(Gemini)가 우리 관광지 자료로 답해요';
  static const String chatGreeting = '안녕하세요! 제주 여행에서 궁금한 걸 물어보세요. 영어·일본어·중국어로 물어도 그 언어로 답해요.';
  static const List<String> chatExamples = ['비 오는 날 아이랑 갈 만한 곳?', '성산일출봉 근처에 또 볼 곳은?', 'Where can I see the sunrise in Jeju?'];
  static const String chatHint = '질문을 적어 주세요 (300자까지)';
  static const String chatSend = '보내기';
  static const String chatReset = '새 대화';
  static const String chatThinking = '답을 찾고 있어요…';
  static const String chatNotice = 'AI 답은 틀릴 수 있어요. 운영 시간·요금은 공식 안내로 한 번 더 확인해 주세요.';

  // ---- QR 찍기 ----
  static const String qrScan = '카메라로 QR 찍기';
  static const String qrScanTitle = 'QR 코드를 화면 안에 맞춰 주세요';
  static const String qrOpen = '열기';
  static const String qrNotLink = '주소가 아닌 QR 이에요';
}

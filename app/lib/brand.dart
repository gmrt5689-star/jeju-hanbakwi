/// 서비스 이름과 화면 문구. 수강생이 자기 서비스로 바꿀 때 여기만 고치면 됩니다.
class Brand {
  static const String name = '제주 한 바퀴';
  static const String greeting = '어디로 한 바퀴 돌까요?';
  static const String searchHint = '가고 싶은 곳, 하고 싶은 것을 검색해 보세요';
  static const String aiCardTitle = 'AI에게 일정 맡기기';
  static const String aiCardBody = '누구와, 며칠, 어떤 여행인지만 알려 주세요.\n하루하루 코스를 짜 드려요.';
  static const String loginNeedTitle = '로그인이 필요해요';
  static const String loginNeedBody = '찜하기와 일정 저장은 로그인 후에 쓸 수 있어요.\n"내 여행" 탭에서 구글로 로그인해 주세요.';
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

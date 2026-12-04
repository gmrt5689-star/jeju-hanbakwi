import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// 올레·자전거 도장(찍은 칸 id 목록, JSON 글자)을 두는 곳.
/// 진짜는 기기 저장소([DeviceStampStore]), 테스트에서는 [MemoryStampStore].
abstract class StampStore {
  Future<String?> read(String trail);
  Future<void> write(String trail, String value);
}

/// 앱을 껐다 켜도 남게 기기 저장소에 둡니다.
/// 새 패키지를 더하지 않으려고, 이미 쓰고 있는 flutter_secure_storage 를 함께 씁니다.
class DeviceStampStore implements StampStore {
  final FlutterSecureStorage _storage = const FlutterSecureStorage();
  static String _name(String trail) => 'jeju_hanbakwi_stamps_$trail';

  @override
  Future<String?> read(String trail) => _storage.read(key: _name(trail));

  @override
  Future<void> write(String trail, String value) => _storage.write(key: _name(trail), value: value);
}

/// 메모리에만 두는 곳(테스트 · 홈의 지도 미리 보기처럼 도장을 안 쓰는 곳).
class MemoryStampStore implements StampStore {
  final Map<String, String> _values = {};

  @override
  Future<String?> read(String trail) async => _values[trail];

  @override
  Future<void> write(String trail, String value) async => _values[trail] = value;
}

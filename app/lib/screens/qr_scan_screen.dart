import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import 'package:url_launcher/url_launcher.dart';

import '../brand.dart';
import '../format.dart';
import '../theme.dart';

/// QR 찍기: 카메라로 가게·관광지의 공식 번역 QR 을 읽어, 웹 주소면 바깥 브라우저로 엽니다.
/// 한 번 읽으면 카메라를 멈추고 아래에 결과를 보여 줍니다(같은 QR 을 여러 번 여는 일을 막으려고).
class QrScanScreen extends StatefulWidget {
  const QrScanScreen({super.key});

  static Future<void> open(BuildContext context) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const QrScanScreen()));

  @override
  State<QrScanScreen> createState() => _QrScanScreenState();
}

class _QrScanScreenState extends State<QrScanScreen> {
  final _camera = MobileScannerController(detectionSpeed: DetectionSpeed.noDuplicates);
  String? _read;

  @override
  void dispose() {
    _camera.dispose();
    super.dispose();
  }

  void _onDetect(BarcodeCapture capture) {
    final raw = capture.barcodes.map((b) => b.rawValue).whereType<String>().firstOrNull;
    if (raw == null || _read != null) return;
    setState(() => _read = raw);
    _camera.stop();
    final link = qrLink(raw);
    if (link != null) launchUrl(link, mode: LaunchMode.externalApplication);
  }

  void _again() {
    setState(() => _read = null);
    _camera.start();
  }

  @override
  Widget build(BuildContext context) {
    final read = _read;
    final link = read == null ? null : qrLink(read);
    return Scaffold(
      appBar: AppBar(title: const Text(Brand.qrScan)),
      body: Column(
        children: [
          Expanded(
            child: MobileScanner(
              controller: _camera,
              onDetect: _onDetect,
              // 권한을 거절했거나 카메라가 없으면 화면이 죽지 않고 안내만.
              errorBuilder: (context, error) => Center(
                child: Padding(
                  padding: const EdgeInsets.all(24),
                  child: Text('카메라를 열 수 없어요. 설정에서 카메라 권한을 허용해 주세요.\n(${error.errorCode.name})',
                      textAlign: TextAlign.center, style: const TextStyle(color: Colors.white)),
                ),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: read == null
                ? const Text(Brand.qrScanTitle, style: TextStyle(color: AppColors.muted))
                : Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(link == null ? Brand.qrNotLink : link.toString(), maxLines: 3, overflow: TextOverflow.ellipsis),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          if (link != null)
                            FilledButton(
                              onPressed: () => launchUrl(link, mode: LaunchMode.externalApplication),
                              child: const Text(Brand.qrOpen),
                            ),
                          const SizedBox(width: 8),
                          OutlinedButton(onPressed: _again, child: const Text('다시 찍기')),
                        ],
                      ),
                    ],
                  ),
          ),
        ],
      ),
    );
  }
}

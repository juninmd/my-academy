import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

import 'asset_server.dart';

/// Shows the 3D player page in a WebView.
class Exercise3dFrame extends StatefulWidget {
  const Exercise3dFrame({required this.page, super.key});

  /// Asset key of the page, with its query.
  final String page;

  @override
  State<Exercise3dFrame> createState() => _Exercise3dFrameState();
}

class _Exercise3dFrameState extends State<Exercise3dFrame> {
  WebViewController? _controller;
  bool _failed = false;

  @override
  void initState() {
    super.initState();
    _open();
  }

  @override
  void didUpdateWidget(Exercise3dFrame oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.page != widget.page) _open();
  }

  Future<void> _open() async {
    // Desktop and widget tests have no WebView.
    if (WebViewPlatform.instance == null) {
      _failed = true;
      return;
    }
    try {
      final base = await AssetServer.instance.start();
      final controller = _controller ?? WebViewController();
      await controller.setJavaScriptMode(JavaScriptMode.unrestricted);
      await controller.setBackgroundColor(Colors.transparent);
      await controller.loadRequest(base.resolve(widget.page));
      if (mounted) setState(() => _controller = controller);
    } on Exception {
      if (mounted) setState(() => _failed = true);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_failed) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.all(24),
          child: Text(
            'O boneco 3D não está disponível neste aparelho.',
            textAlign: TextAlign.center,
          ),
        ),
      );
    }
    final controller = _controller;
    if (controller == null) {
      return const Center(child: CircularProgressIndicator());
    }
    return WebViewWidget(controller: controller);
  }
}

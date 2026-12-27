import 'dart:js_interop';
import 'dart:js_interop_unsafe';
import 'dart:ui_web' as ui_web;

import 'package:flutter/widgets.dart';
import 'package:web/web.dart' as web;

/// Shows the 3D player page in an iframe.
class Exercise3dFrame extends StatefulWidget {
  const Exercise3dFrame({required this.page, super.key});

  /// Asset key of the page, with its query.
  final String page;

  @override
  State<Exercise3dFrame> createState() => _Exercise3dFrameState();
}

class _Exercise3dFrameState extends State<Exercise3dFrame> {
  late final JSFunction _onMessage = _scroll.toJS;
  web.HTMLIFrameElement? _iframe;

  @override
  void initState() {
    super.initState();
    web.window.addEventListener('message', _onMessage);
  }

  @override
  void dispose() {
    web.window.removeEventListener('message', _onMessage);
    super.dispose();
  }

  /// The iframe swallows the wheel, so its page sends it back here.
  void _scroll(web.MessageEvent event) {
    if (!mounted || event.source != _iframe?.contentWindow) return;
    final data = event.data;
    if (!data.isA<JSObject>()) return;
    final delta = (data as JSObject)['exercise3dWheel'];
    final position = Scrollable.maybeOf(context)?.position;
    if (position == null || !delta.isA<JSNumber>()) return;
    final target = position.pixels + (delta as JSNumber).toDartDouble;
    position.jumpTo(
      target.clamp(position.minScrollExtent, position.maxScrollExtent),
    );
  }

  @override
  Widget build(BuildContext context) {
    return HtmlElementView.fromTagName(
      key: ValueKey(widget.page),
      tagName: 'iframe',
      onElementCreated: (element) {
        _iframe = (element as web.HTMLIFrameElement)
          ..title = 'Como fazer em 3D'
          ..src = ui_web.assetManager.getAssetUrl(widget.page)
          ..style.border = '0'
          ..style.width = '100%'
          ..style.height = '100%';
      },
    );
  }
}

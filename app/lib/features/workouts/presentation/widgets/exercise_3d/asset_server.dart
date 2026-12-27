import 'dart:async';
import 'dart:io';

import 'package:flutter/services.dart';

/// Serves the bundled 3D player on the loopback address, because a WebView
/// can't `fetch` files from the app bundle.
class AssetServer {
  AssetServer({AssetBundle? bundle}) : _bundle = bundle ?? rootBundle;

  static final instance = AssetServer();

  static const _root = 'assets/exercise3d/';
  static final _types = {
    'html': ContentType.html,
    'css': ContentType('text', 'css', charset: 'utf-8'),
    'js': ContentType('text', 'javascript', charset: 'utf-8'),
    'json': ContentType.json,
    'jpg': ContentType('image', 'jpeg'),
  };

  final AssetBundle _bundle;
  Future<HttpServer>? _server;

  /// Starts once; later calls return the same address.
  Future<Uri> start() async {
    try {
      final server = await (_server ??= _bind());
      return Uri.parse('http://127.0.0.1:${server.port}/');
    } on Exception {
      _server = null;
      rethrow;
    }
  }

  Future<void> stop() async {
    final server = _server;
    _server = null;
    await (await server)?.close(force: true);
  }

  Future<HttpServer> _bind() async {
    final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    server.listen((request) => unawaited(_answer(request)));
    return server;
  }

  Future<void> _answer(HttpRequest request) async {
    final response = request.response;
    final key = request.uri.path.substring(1);
    try {
      if (!key.startsWith(_root)) throw const FormatException('Outside root');
      final data = await _bundle.load(key);
      response.headers.contentType =
          _types[key.split('.').last] ?? ContentType.binary;
      response.add(Uint8List.sublistView(data));
    } on Object {
      // A missing asset is a FlutterError, not an Exception.
      response.statusCode = HttpStatus.notFound;
    }
    await response.close();
  }
}

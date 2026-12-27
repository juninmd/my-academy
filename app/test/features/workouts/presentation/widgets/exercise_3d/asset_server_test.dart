import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:my_academy/features/workouts/presentation/widgets/exercise_3d/asset_server.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  Future<HttpClientResponse> get(Uri uri) => HttpOverrides.runWithHttpOverrides(
    () async => (await HttpClient().getUrl(uri)).close(),
    _RealHttp(),
  );

  test('serves the player and nothing outside its folder', () async {
    final server = AssetServer();
    addTearDown(server.stop);
    final base = await server.start();
    expect(await server.start(), base);

    final page = await get(
      base.resolve('assets/exercise3d/index.html?clip=barbell-curl'),
    );
    expect(page.statusCode, HttpStatus.ok);
    expect(page.headers.contentType?.mimeType, 'text/html');

    final clip = await get(
      base.resolve('assets/exercise3d/data/clips/barbell-curl-male.bin'),
    );
    final bytes = await clip.expand((chunk) => chunk).toList();
    expect(String.fromCharCodes(bytes.take(4)), 'TTF1');

    for (final path in [
      'assets/images/bg1.jpg',
      'assets/exercise3d/missing.bin',
      '',
    ]) {
      expect((await get(base.resolve(path))).statusCode, HttpStatus.notFound);
    }
  });
}

class _RealHttp extends HttpOverrides {}

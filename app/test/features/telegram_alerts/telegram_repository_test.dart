import 'package:flutter_test/flutter_test.dart';
import 'package:my_academy/core/network/api_client.dart';
import 'package:my_academy/features/telegram_alerts/data/telegram_repository.dart';

import '../progress/fake_dio.dart';

void main() {
  final settings = {
    'linked': false,
    'botUsername': 'academy_bot',
    'notifyStudentWorkouts': true,
    'notifyInactiveStudents': false,
    'notifyOverduePayments': true,
  };

  TelegramRepository repoFor(FakeDio fake) =>
      TelegramRepository(ApiClient(baseUrl: 'http://api.test/', dio: fake.dio));

  test('reads settings and toggles one alert', () async {
    final fake = FakeDio((_) => settings);
    final repo = repoFor(fake);

    final s = (await repo.settings('u1')).getOrElse(() => throw StateError(''));
    expect(s.linked, isFalse);
    expect(s.notifyInactiveStudents, isFalse);

    await repo.setAlert('u1', 'notifyInactiveStudents', true);
    await repo.unlink('u1');
    expect(fake.seen.map((o) => '${o.method} ${o.path}'), [
      'GET telegram/users/u1',
      'PATCH telegram/users/u1',
      'DELETE telegram/users/u1/link',
    ]);
    expect(fake.seen[1].data, {'notifyInactiveStudents': true});
  });

  test('creates a link code', () async {
    final fake = FakeDio(
      (_) => {
        'code': 'MA-ABCDEF',
        'command': '/start MA-ABCDEF',
        'expiresAt': '2026-12-14T12:15:00.000Z',
        'botUsername': 'academy_bot',
        'deepLink': 'https://t.me/academy_bot?start=MA-ABCDEF',
      },
    );
    final code = (await repoFor(
      fake,
    ).createCode('u1')).getOrElse(() => throw StateError(''));
    expect(fake.seen.single.path, 'telegram/users/u1/link-code');
    expect(code.command, '/start MA-ABCDEF');
    expect(code.deepLink, 'https://t.me/academy_bot?start=MA-ABCDEF');
  });
}

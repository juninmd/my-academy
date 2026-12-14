import 'package:flutter_test/flutter_test.dart';
import 'package:my_academy/core/network/api_client.dart';
import 'package:my_academy/features/students/data/repositories/student_overview_repository.dart';

import '../../../progress/fake_dio.dart';

void main() {
  test(
    'combines progress, muscles and the last two months of sessions',
    () async {
      final fake = FakeDio((o) {
        switch (o.path) {
          case 'progress/summary':
            return {
              'trainingDays': 3,
              'totalSets': 42,
              'totalVolume': 12400.5,
              'activity': [
                {'date': '2026-12-13', 'sets': 18, 'volume': 7420},
              ],
            };
          case 'progress/muscles':
            return {
              'muscles': [
                {
                  'muscle': 'hamstrings',
                  'weightedSets': 0,
                  'lastTrained': null,
                  'state': 'untrained',
                },
                {
                  'muscle': 'chest',
                  'weightedSets': 9,
                  'lastTrained': '2026-12-11',
                  'state': 'recovered',
                },
              ],
              'balance': [],
            };
          default:
            return o.queryParameters['month'] == 12
                ? [
                  {
                    'date': '2026-12-13T00:00:00.000Z',
                    'workoutsGroups': {'name': 'Treino B'},
                  },
                ]
                : [
                  {'date': '2026-11-30T00:00:00.000Z', 'workoutsGroups': null},
                ];
        }
      });
      final repo = StudentOverviewRepository(
        ApiClient(baseUrl: 'http://api.test/', dio: fake.dio),
      );

      final o = (await repo.load(
        'ana',
        days: 30,
        now: DateTime(2026, 12, 14),
      )).getOrElse(() => throw StateError('failed'));

      expect(o.trainingDays, 3);
      expect(o.totalVolume, 12400.5);
      expect(o.activeDays, {DateTime.utc(2026, 12, 13)});
      expect(o.forgottenMuscles, ['hamstrings']);
      expect(o.recentSessions.map((s) => s.groupName), ['Treino B', 'Treino']);
      expect(o.daysSinceLast(DateTime(2026, 12, 14)), 1);
      expect(
        fake.seen
            .where((r) => r.path == 'workouts-sessions/ana')
            .map((r) => r.queryParameters),
        [
          {'month': 12, 'year': 2026},
          {'month': 11, 'year': 2026},
        ],
      );
    },
  );

  test('removes the student by contract id', () async {
    final fake = FakeDio((_) => {});
    final repo = StudentOverviewRepository(
      ApiClient(baseUrl: 'http://api.test/', dio: fake.dio),
    );
    expect((await repo.removeStudent(7)).isRight(), isTrue);
    expect(fake.seen.single.method, 'DELETE');
    expect(fake.seen.single.path, 'personals/7');
  });
}

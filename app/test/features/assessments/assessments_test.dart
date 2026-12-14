import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:my_academy/core/network/api_client.dart';
import 'package:my_academy/features/assessments/data/assessments_repository.dart';
import 'package:my_academy/features/assessments/domain/assessment_entity.dart';
import 'package:my_academy/features/assessments/presentation/widgets/assessment_form_sheet.dart';
import 'package:my_academy/features/assessments/presentation/widgets/assessment_tile.dart';

import '../progress/fake_dio.dart';

void main() {
  setUpAll(() => initializeDateFormatting('pt_BR'));

  test('lists assessments newest first and computes BMI', () async {
    final fake = FakeDio(
      (_) => [
        {
          'id': 1,
          'date': '2026-09-12T00:00:00Z',
          'weight': 71.4,
          'height': 1.68,
        },
        {
          'id': 2,
          'date': '2026-10-14T00:00:00Z',
          'weight': 70.2,
          'height': 1.68,
          'fatPercentage': 26,
          'waist': 77.5,
        },
      ],
    );
    final repo = AssessmentsRepository(
      ApiClient(baseUrl: 'http://api.test/', dio: fake.dio),
    );

    final items = (await repo.list('ana')).getOrElse(() => []);

    expect(fake.seen.single.queryParameters, {'studentId': 'ana'});
    expect(items.map((a) => a.id), [2, 1]);
    expect(items.first.fatPercentage, 26);
    expect(items.first.bmi, closeTo(24.87, 0.01));
  });

  test('sends only filled measures, with the BMI rounded', () {
    final json = AssessmentsRepository.toJson(
      AssessmentEntity(
        date: DateTime(2026),
        weight: 69.3,
        height: 1.68,
        waist: 76,
      ),
      studentId: 'ana',
      personalId: 'carla',
    );
    expect(json, {
      'studentId': 'ana',
      'personalId': 'carla',
      'weight': 69.3,
      'height': 1.68,
      'imc': 24.6,
      'waist': 76,
    });
  });

  test('parses measures typed with a comma', () {
    expect(parseMeasure('69,3'), 69.3);
    expect(parseMeasure(''), isNull);
    expect(parseMeasure('-2'), isNull);
  });

  testWidgets('tile shows the change since the previous assessment', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: AssessmentTile(
            assessment: AssessmentEntity(
              date: DateTime(2026, 12, 14),
              weight: 69.3,
              height: 1.68,
              fatPercentage: 25.2,
            ),
            previous: AssessmentEntity(
              date: DateTime(2026, 10, 14),
              weight: 70.2,
              height: 1.68,
              fatPercentage: 26,
            ),
          ),
        ),
      ),
    );
    expect(find.text('69,3 kg'), findsOneWidget);
    expect(find.text('−0,9 kg'), findsOneWidget);
    expect(find.text('−0,8 pp'), findsOneWidget);
  });

  testWidgets('form returns the assessment and shows the live BMI', (
    tester,
  ) async {
    AssessmentEntity? saved;
    await tester.pumpWidget(
      MaterialApp(
        home: Builder(
          builder:
              (context) => TextButton(
                onPressed: () async {
                  saved = await showModalBottomSheet<AssessmentEntity>(
                    context: context,
                    isScrollControlled: true,
                    builder:
                        (_) => AssessmentFormSheet(
                          last: AssessmentEntity(
                            date: DateTime(2026),
                            weight: 70,
                            height: 1.68,
                          ),
                        ),
                  );
                },
                child: const Text('open'),
              ),
        ),
      ),
    );
    await tester.tap(find.text('open'));
    await tester.pumpAndSettle();

    expect(
      find.text('Preencha peso e altura (em metros, ex.: 1,68).'),
      findsOneWidget,
    );
    await tester.enterText(
      find.byKey(const ValueKey('assessment-weight')),
      '69,3',
    );
    await tester.enterText(
      find.byKey(const ValueKey('assessment-fat')),
      '25,2',
    );
    await tester.pump();
    expect(find.text('IMC calculado: 24,6'), findsOneWidget);

    await tester.tap(find.text('Salvar avaliação'));
    await tester.pumpAndSettle();
    expect(saved?.weight, 69.3);
    expect(saved?.height, 1.68);
    expect(saved?.fatPercentage, 25.2);
  });
}

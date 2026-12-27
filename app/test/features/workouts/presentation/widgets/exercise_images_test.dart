import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:my_academy/features/workouts/presentation/widgets/exercise_image_credit.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  test('every picture the API seed points at is bundled', () async {
    final seed = File('../api/prisma/exercise-media.ts').readAsStringSync();
    final slugs = RegExp(
      r"^  .+:\s*'([a-z-]+)',$",
      multiLine: true,
    ).allMatches(seed).map((match) => match[1]!);

    expect(slugs, hasLength(25));
    for (final slug in slugs) {
      final data = await rootBundle.load('assets/images/exercises/$slug.webp');
      expect(data.lengthInBytes, greaterThan(0), reason: slug);
    }
  });

  Future<void> pumpCredit(WidgetTester tester, String? image) =>
      tester.pumpWidget(
        MaterialApp(
          home: Scaffold(body: ExerciseImageCredit(image: image)),
        ),
      );

  testWidgets('credits the bundled drawings', (tester) async {
    await pumpCredit(tester, 'assets/images/exercises/hack.webp');
    expect(find.textContaining('CC BY-SA 4.0'), findsOneWidget);
  });

  testWidgets('does not credit pictures from elsewhere', (tester) async {
    await pumpCredit(tester, 'https://example.com/hack.webp');
    expect(find.byType(Text), findsNothing);
    await pumpCredit(tester, null);
    expect(find.byType(Text), findsNothing);
  });
}

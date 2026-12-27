import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:my_academy/features/workouts/domain/utils/exercise_animation.dart';

void main() {
  test('finds the clip of a catalog exercise', () {
    expect(exerciseClip('Supino com halteres'), 'dumbbell-bench-press');
    expect(exerciseClip(' leg pres '), 'machine-leg-press');
    expect(exerciseClip('Exercício inventado'), isNull);
    expect(exerciseClip(null), isNull);
  });

  test('every clip ships with its files and texts', () {
    const data = 'assets/exercise3d/data';
    final texts =
        jsonDecode(File('$data/exercises.json').readAsStringSync()) as Map;
    for (final clip in exerciseClips) {
      expect(texts, contains(clip));
      for (final sex in ['male', 'female']) {
        expect(File('$data/clips/$clip-$sex.bin').existsSync(), isTrue);
      }
    }
  });

  test('every catalog exercise has a clip, except the known gap', () {
    final media = File('../api/prisma/seed-muscles.ts').readAsStringSync();
    final names = RegExp(
      r"^  (?:'([^']+)'|(\w+)): \[",
      multiLine: true,
    ).allMatches(media).map((m) => m[1] ?? m[2]!).toList();
    expect(names, hasLength(25));
    expect(names.where((name) => exerciseClip(name) == null), [
      'Flexora em pé unilateral (Vertical)',
    ]);
  });
}

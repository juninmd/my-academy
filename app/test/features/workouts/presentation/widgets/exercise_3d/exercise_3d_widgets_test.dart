import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:my_academy/features/workouts/presentation/widgets/exercise_3d/exercise_3d_button.dart';
import 'package:my_academy/features/workouts/presentation/widgets/exercise_3d/exercise_3d_section.dart';
import 'package:my_academy/features/workouts/presentation/widgets/exercise_3d/exercise_3d_view.dart';

void main() {
  Future<void> pump(WidgetTester tester, Widget child) =>
      tester.pumpWidget(MaterialApp(home: Scaffold(body: child)));

  testWidgets('the section shows the figure of a known exercise', (
    tester,
  ) async {
    await pump(tester, const Exercise3dSection(exerciseName: 'Hack'));
    expect(find.text('Como fazer'), findsOneWidget);
    expect(
      tester.widget<Exercise3dView>(find.byType(Exercise3dView)).clip,
      'machine-hack-squat',
    );
  });

  testWidgets('nothing shows for an exercise without a clip', (tester) async {
    await pump(
      tester,
      const Column(
        children: [
          Exercise3dSection(exerciseName: 'Outro'),
          Exercise3dButton(exerciseName: 'Outro'),
        ],
      ),
    );
    expect(find.text('Como fazer'), findsNothing);
    expect(find.byType(OutlinedButton), findsNothing);
  });

  testWidgets('the button opens the figure over the workout', (tester) async {
    await pump(tester, const Exercise3dButton(exerciseName: 'Leg Pres'));
    await tester.tap(find.text('Ver como fazer em 3D'));
    await tester.pumpAndSettle();
    expect(find.byType(Exercise3dView), findsOneWidget);
    expect(find.text('Leg Pres'), findsOneWidget);
  });
}

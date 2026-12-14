import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:my_academy/features/auth/domain/entities/user_entity.dart';
import 'package:my_academy/features/auth/presentation/providers/auth_provider.dart';
import 'package:my_academy/features/students/domain/entities/student_entity.dart';
import 'package:my_academy/features/students/domain/entities/student_overview.dart';
import 'package:my_academy/features/students/presentation/pages/student_details_page.dart';
import 'package:my_academy/features/students/presentation/providers/student_overview_provider.dart';
import 'package:my_academy/features/workouts/domain/entities/workout_group_entity.dart';
import 'package:my_academy/features/workouts/presentation/providers/workout_provider.dart';

class _Auth extends AuthNotifier {
  @override
  Future<UserEntity?> build() async =>
      const UserEntity(id: 'carla', name: 'Carla', email: 'c@x.dev');
}

void main() {
  setUpAll(() => initializeDateFormatting('pt_BR'));

  const student = StudentEntity(
    id: 'ana',
    name: 'Ana Exemplo',
    email: 'ana@example.com',
    contractId: 7,
  );

  StudentOverview overview(int days) => StudentOverview(
    days: days,
    trainingDays: days == 7 ? 2 : 11,
    totalSets: 120,
    totalVolume: 51800,
    activeDays: const {},
    recentSessions: [
      StudentSession(
        date: DateTime.now().subtract(const Duration(days: 6)),
        groupName: 'Treino B',
      ),
    ],
    forgottenMuscles: const ['hamstrings'],
  );

  testWidgets('shows real numbers, what needs attention and the plans', (
    tester,
  ) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          authNotifierProvider.overrideWith(_Auth.new),
          studentOverviewProvider.overrideWith(
            (ref, arg) async => overview(arg.days),
          ),
          workoutGroupsProvider('ana').overrideWith(
            (ref) async => const [
              WorkoutGroupEntity(
                id: 1,
                name: 'Full Body',
                userId: 'ana',
                assignedByName: 'Carla',
              ),
            ],
          ),
        ],
        child: const MaterialApp(home: StudentDetailsPage(student: student)),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('ana@example.com'), findsOneWidget);
    expect(find.text('11'), findsOneWidget);
    expect(find.text('51,8 t'), findsOneWidget);
    expect(find.text('Está há 6 dias sem treinar.'), findsOneWidget);
    expect(find.textContaining('Sem séries no período'), findsOneWidget);
    expect(find.text('Treino de Hoje'), findsNothing);
    expect(find.text('Notificações Telegram'), findsNothing);

    await tester.tap(find.text('7 dias'));
    await tester.pumpAndSettle();
    expect(find.text('2'), findsOneWidget);

    await tester.scrollUntilVisible(
      find.text('Atribuir treino'),
      200,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('Full Body'), findsOneWidget);
    expect(find.text('0 exercícios · por Carla'), findsOneWidget);
    await tester.scrollUntilVisible(
      find.text('Avaliações físicas'),
      200,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('Avaliações físicas'), findsOneWidget);
  });
}

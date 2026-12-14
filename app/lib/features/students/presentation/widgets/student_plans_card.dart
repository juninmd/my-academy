import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../workouts/presentation/pages/workout_create_page.dart';
import '../../../workouts/presentation/providers/workout_provider.dart';
import '../../domain/entities/student_entity.dart';

/// The student's workout plans, and the button to prescribe a new one.
class StudentPlansCard extends ConsumerWidget {
  const StudentPlansCard({required this.student, super.key});

  final StudentEntity student;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final plans = ref.watch(workoutGroupsProvider(student.id));
    return Card(
      margin: const EdgeInsets.symmetric(vertical: 6),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 8),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 4),
              child: Text(
                'Fichas de treino',
                style: Theme.of(context).textTheme.titleMedium,
              ),
            ),
            ...plans.when(
              loading: () => [const LinearProgressIndicator()],
              error:
                  (_, _) => [
                    const ListTile(title: Text('Não foi possível carregar.')),
                  ],
              data:
                  (groups) => [
                    if (groups.isEmpty)
                      const ListTile(title: Text('Nenhuma ficha ainda.')),
                    for (final g in groups)
                      ListTile(
                        leading: const Icon(Icons.list_alt),
                        title: Text(g.name),
                        subtitle: Text(
                          [
                            '${g.workouts.length} exercícios',
                            if (g.assignedByName != null)
                              'por ${g.assignedByName}',
                          ].join(' · '),
                        ),
                      ),
                  ],
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
              child: FilledButton.icon(
                onPressed:
                    () => Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder:
                            (_) => WorkoutCreatePage(
                              targetUserId: student.id,
                              targetName: student.name,
                            ),
                      ),
                    ),
                icon: const Icon(Icons.send),
                label: const Text('Atribuir treino'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

import 'package:flutter/material.dart';
import 'package:hooks_riverpod/hooks_riverpod.dart';

import '../../../auth/presentation/providers/auth_provider.dart';
import '../../../home/domain/starter_plans.dart';
import '../../domain/entities/workout_group_entity.dart';
import '../providers/workout_create_provider.dart';
import '../providers/workout_provider.dart';

/// "Start from a ready plan": fills the draft with a starter plan's exercises.
/// With [includeMine] (a personal building a plan for a student) the signed-in
/// user's own plans are offered too, copied as new plans.
class StarterPlanChips extends ConsumerWidget {
  const StarterPlanChips({this.includeMine = false, super.key});

  final bool includeMine;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final exercises = ref.watch(exercisesProvider).value ?? const [];
    final userId = ref.watch(authProvider).value?.id;
    final mine =
        includeMine && userId != null
            ? ref.watch(workoutGroupsProvider(userId)).value ?? const []
            : const <WorkoutGroupEntity>[];
    final plans = [
      ...StarterPlans.getPlans(exercises),
      for (final g in mine)
        if (g.workouts.isNotEmpty)
          WorkoutGroupEntity(
            name: g.name,
            userId: '',
            image: g.image,
            workouts: g.workouts,
          ),
    ];
    if (plans.isEmpty) return const SizedBox.shrink();
    final draft = ref.watch(workoutCreateProvider);

    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Começar de um plano pronto',
            style: Theme.of(context).textTheme.labelLarge,
          ),
          const SizedBox(height: 6),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final plan in plans)
                ChoiceChip(
                  label: Text(plan.name),
                  selected: draft.name == plan.name,
                  onSelected:
                      (_) => ref
                          .read(workoutCreateProvider.notifier)
                          .loadGroup(plan),
                ),
            ],
          ),
        ],
      ),
    );
  }
}

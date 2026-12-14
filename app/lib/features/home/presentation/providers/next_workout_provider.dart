import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/network/dio_provider.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../../workouts/domain/entities/workout_group_entity.dart';
import '../../../workouts/presentation/providers/workout_provider.dart';

/// Next routine in the A, B, C rotation, as the server computes it
/// (`GET /rotation/next`, which looks at the whole history).
final nextWorkoutProvider = FutureProvider.autoDispose<WorkoutGroupEntity?>((
  ref,
) async {
  final user = ref.watch(authProvider).value;
  if (user == null) return null;

  final groups = await ref.watch(workoutGroupsProvider(user.id).future);
  if (groups.isEmpty) return null;

  final response = await ref
      .watch(apiClientProvider)
      .get('rotation/next', queryParameters: {'userId': user.id});
  final group =
      response is Map<String, dynamic> ? response['group'] as Map? : null;
  final nextId = group?['id'];
  if (nextId is! int) return null;

  for (final g in groups) {
    if (g.id == nextId) return g;
  }
  return null;
});

import type { Workout } from '../workouts/entities/workout.entity.js';
import type { UpdateWorkoutNestedDto } from './dto/update-workouts-group.dto.js';

/**
 * Saving a plan recreates its exercises, and the app does not send superset labels:
 * a missing label means "unchanged", null clears it.
 */
export function keepSupersets(
  current: Pick<Workout, 'exerciseId' | 'supersetGroup'>[] | undefined,
  edited: UpdateWorkoutNestedDto[] | undefined,
): UpdateWorkoutNestedDto[] | undefined {
  const labels = new Map(
    current?.map((w) => [w.exerciseId, w.supersetGroup ?? undefined]),
  );
  return edited?.map((w) =>
    w.supersetGroup === undefined
      ? { ...w, supersetGroup: labels.get(w.exerciseId) }
      : w,
  );
}

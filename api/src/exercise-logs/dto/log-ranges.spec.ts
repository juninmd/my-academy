import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { CreateWorkoutsSessionsDto } from '../../workouts-sessions/dto/create-workouts-sessions.dto.js';
import { CreateExerciseLogDto, SET_TYPES } from './create-exercise-log.dto.js';

const set = { reps: 8, weight: 20, rpe: 9, type: 'normal' };
const log = { userId: 'u1', exerciseId: 1, date: '2026-01-05', sets: [set] };
const session = {
  workoutGroupId: 1,
  // What the Flutter app sends: local time without an offset.
  date: '2026-01-05T10:00:00.000',
  workouts: [{ exerciseId: 1, notes: '', sets: [set] }],
};
const errorsOf = (cls: new () => object, body: object) =>
  validateSync(plainToInstance(cls, body));

describe('exercise log limits', () => {
  it.each(SET_TYPES)('accepts a %s set from the app', (type) => {
    const sets = [{ ...set, type }];
    expect(errorsOf(CreateExerciseLogDto, { ...log, sets })).toHaveLength(0);
  });

  it('hands Prisma a Date, not the text', () => {
    const dto = plainToInstance(CreateExerciseLogDto, log);
    expect(dto.date).toEqual(new Date('2026-01-05'));
  });

  it.each([
    { reps: -5 },
    { reps: 1001 },
    { weight: 2001 },
    { rpe: 99 },
    { rpe: -1 },
    { type: 'drop' },
  ])('rejects a set with %j', (wrong) => {
    const sets = [{ ...set, ...wrong }];
    expect(errorsOf(CreateExerciseLogDto, { ...log, sets })).toHaveLength(1);
    const workouts = [{ exerciseId: 1, sets }];
    expect(
      errorsOf(CreateWorkoutsSessionsDto, { ...session, workouts }),
    ).toHaveLength(1);
  });

  it.each([
    { exerciseId: 0 },
    { date: '2999-01-01' },
    { date: 'yesterday' },
    { notes: 'x'.repeat(2001) },
    { sets: Array.from({ length: 51 }, () => set) },
  ])('rejects a log with a value out of range (case %#)', (wrong) => {
    expect(errorsOf(CreateExerciseLogDto, { ...log, ...wrong })).toHaveLength(
      1,
    );
  });
});

describe('session limits', () => {
  it('accepts what the app sends', () => {
    expect(errorsOf(CreateWorkoutsSessionsDto, session)).toHaveLength(0);
  });

  it.each([
    { workoutGroupId: 1.5 },
    { workoutGroupId: 0 },
    { date: '1900-01-01' },
    { workouts: [{ exerciseId: 0 }] },
  ])('rejects %j', (wrong) => {
    expect(
      errorsOf(CreateWorkoutsSessionsDto, { ...session, ...wrong }),
    ).toHaveLength(1);
  });
});

import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import {
  CreateExerciseLogDto,
  CreateSetLogDto,
} from './create-exercise-log.dto.js';

describe('CreateExerciseLogDto', () => {
  it('should transform nested sets correctly', () => {
    const plain = {
      userId: 'user1',
      exerciseId: 1,
      date: new Date().toISOString(),
      sets: [
        {
          reps: 10,
          weight: 20,
        },
      ],
    };

    const instance = plainToInstance(CreateExerciseLogDto, plain);

    expect(instance).toBeInstanceOf(CreateExerciseLogDto);
    expect(instance.sets).toBeDefined();
    expect(instance.sets![0]).toBeInstanceOf(CreateSetLogDto);
    expect(instance.sets![0].reps).toBe(10);
  });

  it('rejects a non-array sets field', async () => {
    const instance = plainToInstance(CreateExerciseLogDto, {
      userId: 'user1',
      exerciseId: 1,
      date: new Date().toISOString(),
      sets: 'not-an-array',
    });

    const errors = await validate(instance);
    expect(errors.some((e) => e.property === 'sets')).toBe(true);
  });
});

import { ValidationPipe } from '@nestjs/common';
import { UpdateWorkoutsGroupDto } from './update-workouts-group.dto.js';

// Same options as configureApp: unknown properties are a 400.
const pipe = new ValidationPipe({
  whitelist: true,
  transform: true,
  forbidNonWhitelisted: true,
});
const parse = (body: object) =>
  pipe.transform(body, { type: 'body', metatype: UpdateWorkoutsGroupDto });

const series = { repetitions: 12, weight: 22.5, rest: 60 };

describe('UpdateWorkoutsGroupDto', () => {
  it('accepts an edited plan with the row ids the app loaded', async () => {
    const body = {
      name: 'Treino A',
      image: '',
      userId: 'u1',
      workouts: [
        { id: 31, exerciseId: 7, description: '', workoutSeries: [series] },
        { exerciseId: 8, workoutSeries: [series] },
      ],
    };
    await expect(parse(body)).resolves.toMatchObject(body);
  });

  it.each([
    ['a non-numeric row id', { id: 'x', exerciseId: 7 }],
    ['an unknown property', { exerciseId: 7, hack: 1 }],
    ['a missing exercise', { id: 31 }],
  ])('still rejects %s', async (_name, workout) => {
    await expect(parse({ workouts: [workout] })).rejects.toThrow('Bad Request');
  });
});

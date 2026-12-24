import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { FindWorkoutsSessionsDto } from './find-workouts-sessions.dto.js';

const read = (query: object) => plainToInstance(FindWorkoutsSessionsDto, query);
const invalid = (query: object) =>
  validateSync(read(query)).map((e) => e.property);

describe('FindWorkoutsSessionsDto', () => {
  it('turns the query text into numbers', () => {
    const query = read({ year: '2026', month: '12' });
    expect(validateSync(query)).toHaveLength(0);
    expect(query).toEqual({ year: 2026, month: 12 });
  });

  it.each([
    [{ year: 'abc', month: 'x' }, ['year', 'month']],
    [{ year: '2026', month: '13' }, ['month']],
    [{ year: '2026', month: '0' }, ['month']],
    [{ year: '1999', month: '1' }, ['year']],
    [{ year: '2026' }, ['month']],
    [{}, ['year', 'month']],
  ])('rejects %j', (query, fields) => {
    expect(invalid(query)).toEqual(fields);
  });
});

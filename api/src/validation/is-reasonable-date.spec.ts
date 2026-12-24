import 'reflect-metadata';
import { plainToInstance, Type } from 'class-transformer';
import { validateSync } from 'class-validator';
import { IsReasonableDate, isReasonableDate } from './is-reasonable-date.js';

const NOW = Date.UTC(2026, 11, 24, 12);

describe('isReasonableDate', () => {
  it.each([
    ['2000-01-01T00:00:00Z', true],
    ['2026-12-24T12:00:00Z', true],
    ['2026-12-25T12:00:00Z', true],
    ['2026-12-25T12:00:01Z', false],
    ['1999-12-31T23:59:59Z', false],
    ['2999-01-01T00:00:00Z', false],
    ['not a date', false],
  ])('%s -> %s', (iso, expected) => {
    expect(isReasonableDate(new Date(iso), NOW)).toBe(expected);
  });

  it('rejects values that are not a Date', () => {
    expect(isReasonableDate('2026-12-24', NOW)).toBe(false);
    expect(isReasonableDate(undefined, NOW)).toBe(false);
  });
});

describe('@IsReasonableDate()', () => {
  class Sample {
    @Type(() => Date)
    @IsReasonableDate()
    date: Date;
  }

  it('explains the accepted range', () => {
    const [error] = validateSync(
      plainToInstance(Sample, { date: '1900-01-01' }),
    );
    expect(error.constraints).toEqual({
      isReasonableDate: 'date must be a date between 2000-01-01 and tomorrow',
    });
    expect(
      validateSync(plainToInstance(Sample, { date: '2026-01-01' })),
    ).toHaveLength(0);
  });
});

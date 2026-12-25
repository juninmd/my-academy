import { registerDecorator, ValidationOptions } from 'class-validator';

const DAY_MS = 24 * 60 * 60 * 1000;
const FIRST_DAY = Date.UTC(2000, 0, 1);

/** From 2000 up to tomorrow: one day of slack covers users ahead of the server's time zone. */
export const isReasonableDate = (value: unknown, now = Date.now()): boolean =>
  value instanceof Date &&
  value.getTime() >= FIRST_DAY &&
  value.getTime() <= now + DAY_MS;

export function IsReasonableDate(options?: ValidationOptions) {
  return (target: object, propertyName: string) =>
    registerDecorator({
      name: 'isReasonableDate',
      target: target.constructor,
      propertyName,
      options,
      validator: {
        validate: (value: unknown) => isReasonableDate(value),
        defaultMessage: () =>
          '$property must be a date between 2000-01-01 and tomorrow',
      },
    });
}

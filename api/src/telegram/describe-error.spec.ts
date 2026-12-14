import { describeError } from './describe-error.js';

describe('describeError', () => {
  it('keeps only the message of an Error, or stringifies anything else', () => {
    expect(
      describeError(new Error('Request failed with status code 403')),
    ).toBe('Request failed with status code 403');
    expect(describeError('timeout')).toBe('timeout');
  });
});

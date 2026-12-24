import { Logger, ServiceUnavailableException } from '@nestjs/common';
import type { PrismaService } from '../prisma.service.js';
import { HealthService } from './health.service.js';

describe('HealthService', () => {
  const $queryRaw = vi.fn();
  const service = new HealthService({ $queryRaw } as unknown as PrismaService);
  const log = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});

  afterEach(() => {
    vi.useRealTimers();
    log.mockClear();
  });

  it('is ready when the database answers', async () => {
    $queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    await expect(service.assertReady()).resolves.toBeUndefined();
    expect(log).not.toHaveBeenCalled();
  });

  it.each([
    [Object.assign(new Error('secret host'), { code: 'P1001' }), 'P1001'],
    [new Error('connection closed'), 'connection closed'],
  ])('answers 503 and logs why when the query fails', async (error, reason) => {
    $queryRaw.mockRejectedValue(error);
    const failure = await service.assertReady().catch((e) => e);
    expect(failure).toBeInstanceOf(ServiceUnavailableException);
    expect(failure.getResponse()).toEqual({ status: 'error', db: 'down' });
    expect(log).toHaveBeenCalledWith(`Database is not ready: ${reason}`);
  });

  it('does not wait forever for a stuck database', async () => {
    vi.useFakeTimers();
    $queryRaw.mockReturnValue(new Promise(() => {}));
    const check = expect(service.assertReady()).rejects.toThrow(
      ServiceUnavailableException,
    );
    await vi.advanceTimersByTimeAsync(2000);
    await check;
  });
});

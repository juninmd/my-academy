import type { HealthService } from './health.service.js';
import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  const assertReady = vi.fn();
  const controller = new HealthController({
    assertReady,
  } as unknown as HealthService);

  it('says the process is alive without touching the database', () => {
    expect(controller.findAll()).toEqual({ status: 'ok' });
    expect(assertReady).not.toHaveBeenCalled();
  });

  it('says it is ready only when the database answers', async () => {
    assertReady.mockResolvedValueOnce(undefined);
    await expect(controller.ready()).resolves.toEqual({
      status: 'ok',
      db: 'up',
    });
    assertReady.mockRejectedValueOnce(new Error('down'));
    await expect(controller.ready()).rejects.toThrow('down');
  });
});

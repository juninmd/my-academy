import { Logger } from '@nestjs/common';
import configs from '../configs/index.js';
import { TelegramDigestScheduler } from './telegram-digest.scheduler.js';

describe('TelegramDigestScheduler', () => {
  const token = configs.telegramToken;
  const env = process.env.NODE_ENV;
  const alerts = {
    dailyDigest: vi.fn().mockResolvedValue({ recipients: 1, sent: 1 }),
  };

  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    configs.telegramToken = token;
    process.env.NODE_ENV = env;
    vi.useRealTimers();
    vi.restoreAllMocks();
    alerts.dailyDigest.mockClear();
  });

  it('does not start without a bot token or under tests', () => {
    const setSpy = vi.spyOn(global, 'setInterval');
    configs.telegramToken = undefined;
    new TelegramDigestScheduler(alerts as any).onModuleInit();
    configs.telegramToken = 'token';
    process.env.NODE_ENV = 'test';
    const s = new TelegramDigestScheduler(alerts as any);
    s.onModuleInit();
    s.onModuleDestroy();
    expect(setSpy).not.toHaveBeenCalled();
  });

  it('checks every hour once started and stops on shutdown', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-14T15:00:00Z'));
    configs.telegramToken = 'token';
    process.env.NODE_ENV = 'production';
    const s = new TelegramDigestScheduler(alerts as any);

    s.onModuleInit();
    await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
    expect(alerts.dailyDigest).toHaveBeenCalledTimes(1);

    s.onModuleDestroy();
    await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
    expect(alerts.dailyDigest).toHaveBeenCalledTimes(1);
  });

  it('waits for the digest hour, and logs failures', async () => {
    const s = new TelegramDigestScheduler(alerts as any);
    await s.tick(new Date('2026-12-14T03:00:00Z'));
    expect(alerts.dailyDigest).not.toHaveBeenCalled();

    alerts.dailyDigest.mockResolvedValueOnce({ recipients: 3, sent: 0 });
    await s.tick(new Date('2026-12-14T13:00:00Z'));
    expect(Logger.prototype.log).not.toHaveBeenCalled();

    await s.tick(new Date('2026-12-14T13:00:00Z'));
    expect(Logger.prototype.log).toHaveBeenCalled();

    alerts.dailyDigest.mockRejectedValueOnce(new Error('db down'));
    await s.tick(new Date('2026-12-14T13:00:00Z'));
    expect(Logger.prototype.error).toHaveBeenCalled();
  });
});

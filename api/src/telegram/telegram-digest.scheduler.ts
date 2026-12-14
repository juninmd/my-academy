import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { describeError } from './describe-error.js';
import configs from '../configs/index.js';
import { TelegramAlertsService } from './telegram-alerts.service.js';

const HOUR_MS = 60 * 60 * 1000;

/**
 * Checks once an hour and sends the daily digest after the configured UTC hour.
 * Each recipient is stamped with telegramDigestAt, so restarts never repeat it.
 */
@Injectable()
export class TelegramDigestScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TelegramDigestScheduler.name);
  private timer?: ReturnType<typeof setInterval>;

  constructor(private readonly alerts: TelegramAlertsService) {}

  onModuleInit() {
    if (!configs.telegramToken || process.env.NODE_ENV === 'test') return;
    this.timer = setInterval(() => void this.tick(), HOUR_MS);
    this.timer.unref();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  async tick(now = new Date()) {
    if (now.getUTCHours() < configs.telegram.digestHourUtc) return;
    try {
      const result = await this.alerts.dailyDigest(now);
      if (result.sent > 0)
        this.logger.log(`Telegram digest sent to ${result.sent}`);
    } catch (error) {
      this.logger.error(`Telegram digest failed: ${describeError(error)}`);
    }
  }
}

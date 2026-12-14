import { Module } from '@nestjs/common';
import { TelegramService } from './telegram.service.js';
import { TelegramAlertsService } from './telegram-alerts.service.js';
import { TelegramLinkService } from './telegram-link.service.js';
import { TelegramDigestScheduler } from './telegram-digest.scheduler.js';
import { TelegramController } from './telegram.controller.js';

@Module({
  controllers: [TelegramController],
  providers: [
    TelegramService,
    TelegramAlertsService,
    TelegramLinkService,
    TelegramDigestScheduler,
  ],
  exports: [TelegramService, TelegramAlertsService],
})
export class TelegramModule {}

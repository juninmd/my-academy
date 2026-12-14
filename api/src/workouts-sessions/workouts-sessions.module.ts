import { Module } from '@nestjs/common';
import { WorkoutsSessionsService } from './workouts-sessions.service.js';
import { WorkoutsSessionsController } from './workouts-sessions.controller.js';
import { TelegramModule } from '../telegram/telegram.module.js';

@Module({
  imports: [TelegramModule],
  controllers: [WorkoutsSessionsController],
  providers: [WorkoutsSessionsService],
})
export class WorkoutsSessionsModule {}

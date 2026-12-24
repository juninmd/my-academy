import { Controller, Get } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { HealthService } from './health.service.js';

@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'The process is running (liveness)' })
  findAll() {
    return { status: 'ok' };
  }

  @Get('ready')
  @ApiOperation({ summary: 'The database answers too; 503 when it does not' })
  async ready() {
    await this.healthService.assertReady();
    return { status: 'ok', db: 'up' };
  }
}

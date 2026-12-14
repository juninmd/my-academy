import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  NotFoundException,
  Param,
  Patch,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiExcludeEndpoint, ApiTags } from '@nestjs/swagger';
import configs from '../configs/index.js';
import { AccessService } from '../access/access.service.js';
import { CurrentUserId } from '../access/current-user.decorator.js';
import { TelegramLinkService } from './telegram-link.service.js';
import type { TelegramUpdate } from './telegram-link.service.js';
import { UpdateTelegramPreferencesDto } from './dto/update-telegram-preferences.dto.js';

@ApiTags('telegram')
@Controller('telegram')
export class TelegramController {
  constructor(
    private readonly links: TelegramLinkService,
    private readonly access: AccessService,
  ) {}

  @ApiBearerAuth()
  @Get('users/:userId')
  settings(
    @Param('userId') userId: string,
    @CurrentUserId() actor: string | undefined,
  ) {
    this.access.assertSelf(actor, userId);
    return this.links.settings(userId);
  }

  @ApiBearerAuth()
  @Patch('users/:userId')
  update(
    @Param('userId') userId: string,
    @Body() dto: UpdateTelegramPreferencesDto,
    @CurrentUserId() actor: string | undefined,
  ) {
    this.access.assertSelf(actor, userId);
    return this.links.updatePreferences(userId, dto);
  }

  @ApiBearerAuth()
  @Post('users/:userId/link-code')
  createCode(
    @Param('userId') userId: string,
    @CurrentUserId() actor: string | undefined,
  ) {
    this.access.assertSelf(actor, userId);
    return this.links.createCode(userId);
  }

  @ApiBearerAuth()
  @Delete('users/:userId/link')
  unlink(
    @Param('userId') userId: string,
    @CurrentUserId() actor: string | undefined,
  ) {
    this.access.assertSelf(actor, userId);
    return this.links.unlink(userId);
  }

  /** Called by Telegram (setWebhook with secret_token); no user token. */
  @ApiExcludeEndpoint()
  @Post('webhook')
  @HttpCode(200)
  webhook(
    @Body() update: TelegramUpdate,
    @Headers('x-telegram-bot-api-secret-token') secret: string | undefined,
  ) {
    const expected = configs.telegram.webhookSecret;
    if (!expected) throw new NotFoundException();
    if (secret !== expected) throw new UnauthorizedException();
    return this.links.handleUpdate(update);
  }
}

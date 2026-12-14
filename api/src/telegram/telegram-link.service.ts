import { randomInt } from 'node:crypto';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { describeError } from './describe-error.js';
import configs from '../configs/index.js';
import { PrismaService } from '../prisma.service.js';
import { TelegramService } from './telegram.service.js';
import { UpdateTelegramPreferencesDto } from './dto/update-telegram-preferences.dto.js';

const CODE_TTL_MS = 15 * 60 * 1000;
// No 0/O or 1/I, so a code read aloud or retyped is not ambiguous.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const SETTINGS = {
  telegramId: true,
  notifyStudentWorkouts: true,
  notifyInactiveStudents: true,
  notifyOverduePayments: true,
} as const;

/** The subset of a Telegram Update the webhook reads. */
export interface TelegramUpdate {
  message?: { text?: string; chat?: { id?: number | string } };
}

@Injectable()
export class TelegramLinkService {
  private readonly logger = new Logger(TelegramLinkService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly telegram: TelegramService,
  ) {}

  async settings(userId: string) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: SETTINGS,
    });
    if (!user) throw new NotFoundException(`User #${userId} not found`);
    return this.present(user);
  }

  async updatePreferences(userId: string, dto: UpdateTelegramPreferencesDto) {
    await this.settings(userId);
    const user = await this.prisma.users.update({
      where: { id: userId },
      data: {
        notifyStudentWorkouts: dto.notifyStudentWorkouts,
        notifyInactiveStudents: dto.notifyInactiveStudents,
        notifyOverduePayments: dto.notifyOverduePayments,
      },
      select: SETTINGS,
    });
    return this.present(user);
  }

  async unlink(userId: string) {
    await this.settings(userId);
    const user = await this.prisma.users.update({
      where: { id: userId },
      data: { telegramId: null },
      select: SETTINGS,
    });
    return this.present(user);
  }

  /** A short-lived code the user sends to the bot as "/start CODE". */
  async createCode(userId: string, now = new Date()) {
    await this.settings(userId);
    const code = `MA-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')}`;
    const expiresAt = new Date(now.getTime() + CODE_TTL_MS);
    await this.prisma.telegramLinkCode.upsert({
      where: { userId },
      create: { userId, code, expiresAt },
      update: { code, expiresAt, createdAt: now },
    });
    const bot = configs.telegram.botUsername;
    return {
      code,
      expiresAt,
      command: `/start ${code}`,
      botUsername: bot ?? null,
      deepLink: bot ? `https://t.me/${bot}?start=${code}` : null,
    };
  }

  /** Bot webhook: trades a valid "/start CODE" for the chat id. Always answers 200. */
  async handleUpdate(update: TelegramUpdate, now = new Date()) {
    const text = update?.message?.text?.trim();
    const chatId = update?.message?.chat?.id;
    if (!text || chatId === undefined) return { ok: true };

    const chat = String(chatId);
    const code = /^\/start\s+(\S+)$/.exec(text)?.[1]?.toUpperCase();
    if (!code) {
      await this.reply(
        chat,
        'Para receber avisos, abra o My Academy em Perfil > Avisos no Telegram e envie o código que aparece lá.',
      );
      return { ok: true };
    }

    const link = await this.prisma.telegramLinkCode.findUnique({
      where: { code },
      select: { userId: true, expiresAt: true },
    });
    if (!link || link.expiresAt <= now) {
      await this.reply(
        chat,
        'Código inválido ou expirado. Gere um novo no app.',
      );
      return { ok: true };
    }

    const [user] = await this.prisma.$transaction([
      this.prisma.users.update({
        where: { id: link.userId },
        data: { telegramId: chat },
        select: { name: true },
      }),
      this.prisma.telegramLinkCode.delete({ where: { code } }),
    ]);
    await this.reply(
      chat,
      `Conta conectada, ${user.name}. Você vai receber aqui os avisos que escolher no app.`,
    );
    return { ok: true, linked: true };
  }

  private async reply(chatId: string, text: string) {
    try {
      await this.telegram.postChannelMessage(text, chatId);
    } catch (error) {
      this.logger.error(
        `Failed to reply to telegram chat ${chatId}: ${describeError(error)}`,
      );
    }
  }

  private present(user: {
    telegramId: string | null;
    notifyStudentWorkouts: boolean;
    notifyInactiveStudents: boolean;
    notifyOverduePayments: boolean;
  }) {
    const { telegramId, ...preferences } = user;
    return {
      linked: telegramId !== null,
      botUsername: configs.telegram.botUsername ?? null,
      ...preferences,
    };
  }
}

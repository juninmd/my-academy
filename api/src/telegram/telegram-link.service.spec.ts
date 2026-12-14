import { Logger, NotFoundException } from '@nestjs/common';
import configs from '../configs/index.js';
import { TelegramLinkService } from './telegram-link.service.js';

const now = new Date('2026-12-14T12:00:00Z');
const settingsRow = {
  telegramId: null,
  notifyStudentWorkouts: true,
  notifyInactiveStudents: true,
  notifyOverduePayments: false,
};

const build = () => {
  const prisma = {
    users: {
      findUnique: vi.fn().mockResolvedValue(settingsRow),
      update: vi.fn(),
    },
    telegramLinkCode: { upsert: vi.fn(), findUnique: vi.fn(), delete: vi.fn() },
    $transaction: vi.fn(async (ops: unknown[]) => Promise.all(ops)),
  };
  const telegram = { postChannelMessage: vi.fn().mockResolvedValue({}) };
  const service = new TelegramLinkService(prisma as any, telegram as any);
  return { prisma, telegram, service };
};

describe('TelegramLinkService', () => {
  const original = { ...configs.telegram };
  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    Object.assign(configs.telegram, original);
    vi.restoreAllMocks();
  });

  it('returns the settings without exposing the chat id', async () => {
    const { prisma, service } = build();
    configs.telegram.botUsername = 'academy_bot';
    prisma.users.findUnique.mockResolvedValue({
      ...settingsRow,
      telegramId: '42',
    });

    expect(await service.settings('u1')).toEqual({
      linked: true,
      botUsername: 'academy_bot',
      notifyStudentWorkouts: true,
      notifyInactiveStudents: true,
      notifyOverduePayments: false,
    });
  });

  it('reports a missing user', async () => {
    const { prisma, service } = build();
    prisma.users.findUnique.mockResolvedValue(null);
    await expect(service.settings('nobody')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates preferences and unlinks', async () => {
    const { prisma, service } = build();
    configs.telegram.botUsername = undefined;
    prisma.users.update.mockResolvedValue({
      ...settingsRow,
      notifyOverduePayments: true,
    });

    const updated = await service.updatePreferences('u1', {
      notifyOverduePayments: true,
    });
    expect(updated).toMatchObject({
      linked: false,
      botUsername: null,
      notifyOverduePayments: true,
    });
    expect(prisma.users.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'u1' },
        data: {
          notifyStudentWorkouts: undefined,
          notifyInactiveStudents: undefined,
          notifyOverduePayments: true,
        },
      }),
    );

    prisma.users.update.mockResolvedValue(settingsRow);
    await service.unlink('u1');
    expect(prisma.users.update).toHaveBeenLastCalledWith(
      expect.objectContaining({ data: { telegramId: null } }),
    );
  });

  it('creates a code that expires in 15 minutes, with a deep link when the bot is known', async () => {
    const { prisma, service } = build();
    configs.telegram.botUsername = 'academy_bot';

    const result = await service.createCode('u1', now);

    expect(result.code).toMatch(/^MA-[A-HJ-NP-Z2-9]{6}$/);
    expect(result.expiresAt).toEqual(new Date('2026-12-14T12:15:00Z'));
    expect(result.command).toBe(`/start ${result.code}`);
    expect(result.deepLink).toBe(
      `https://t.me/academy_bot?start=${result.code}`,
    );
    expect(prisma.telegramLinkCode.upsert).toHaveBeenCalledWith({
      where: { userId: 'u1' },
      create: { userId: 'u1', code: result.code, expiresAt: result.expiresAt },
      update: {
        code: result.code,
        expiresAt: result.expiresAt,
        createdAt: now,
      },
    });
  });

  it('creates a code without a deep link when no bot username is set', async () => {
    const { service } = build();
    configs.telegram.botUsername = undefined;
    const result = await service.createCode('u1');
    expect(result).toMatchObject({ botUsername: null, deepLink: null });
  });

  describe('handleUpdate', () => {
    const update = (text?: string, id: number | null = 77) => ({
      message: { text, chat: id === null ? undefined : { id } },
    });

    it('ignores updates without text or chat', async () => {
      const { telegram, service } = build();
      expect(await service.handleUpdate({} as any)).toEqual({ ok: true });
      expect(await service.handleUpdate(update('/start X', null))).toEqual({
        ok: true,
      });
      expect(telegram.postChannelMessage).not.toHaveBeenCalled();
    });

    it('explains how to link when the message has no code', async () => {
      const { telegram, service } = build();
      await service.handleUpdate(update('oi'));
      expect(telegram.postChannelMessage.mock.calls[0][0]).toContain(
        'Avisos no Telegram',
      );
      expect(telegram.postChannelMessage.mock.calls[0][1]).toBe('77');
    });

    it('rejects unknown and expired codes', async () => {
      const { prisma, telegram, service } = build();
      prisma.telegramLinkCode.findUnique.mockResolvedValueOnce(null);
      await service.handleUpdate(update('/start ma-zzzzzz'), now);
      expect(prisma.telegramLinkCode.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { code: 'MA-ZZZZZZ' } }),
      );

      prisma.telegramLinkCode.findUnique.mockResolvedValueOnce({
        userId: 'u1',
        expiresAt: now,
      });
      await service.handleUpdate(update('/start MA-AAAAAA'), now);

      expect(telegram.postChannelMessage).toHaveBeenCalledTimes(2);
      expect(telegram.postChannelMessage.mock.calls[1][0]).toContain(
        'expirado',
      );
      expect(prisma.users.update).not.toHaveBeenCalled();
    });

    it('links the chat to the user and consumes the code', async () => {
      const { prisma, telegram, service } = build();
      prisma.telegramLinkCode.findUnique.mockResolvedValue({
        userId: 'u1',
        expiresAt: new Date(now.getTime() + 60_000),
      });
      prisma.users.update.mockResolvedValue({ name: 'Carla' });

      expect(
        await service.handleUpdate(update('/start MA-ABCDEF'), now),
      ).toEqual({
        ok: true,
        linked: true,
      });

      expect(prisma.users.update).toHaveBeenCalledWith({
        where: { id: 'u1' },
        data: { telegramId: '77' },
        select: { name: true },
      });
      expect(prisma.telegramLinkCode.delete).toHaveBeenCalledWith({
        where: { code: 'MA-ABCDEF' },
      });
      expect(telegram.postChannelMessage).toHaveBeenCalledWith(
        'Conta conectada, Carla. Você vai receber aqui os avisos que escolher no app.',
        '77',
      );
    });

    it('logs a reply that could not be sent', async () => {
      const { telegram, service } = build();
      telegram.postChannelMessage.mockRejectedValue(new Error('blocked'));
      await expect(service.handleUpdate(update('oi'))).resolves.toEqual({
        ok: true,
      });
      expect(Logger.prototype.error).toHaveBeenCalled();
    });
  });
});

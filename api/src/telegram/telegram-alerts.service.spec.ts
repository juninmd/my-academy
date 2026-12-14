import { Logger } from '@nestjs/common';
import { TelegramAlertsService } from './telegram-alerts.service.js';

const DAY = 24 * 60 * 60 * 1000;
const now = new Date('2026-12-14T12:00:00Z');

const build = () => {
  const prisma = {
    users: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn() },
    workoutsGroups: { findUnique: vi.fn() },
    personals: { findMany: vi.fn() },
    workoutSessions: { findFirst: vi.fn() },
    payment: { aggregate: vi.fn() },
  };
  const telegram = { postChannelMessage: vi.fn().mockResolvedValue({}) };
  const service = new TelegramAlertsService(prisma as any, telegram as any);
  return { prisma, telegram, service };
};

describe('TelegramAlertsService', () => {
  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  describe('workoutDone', () => {
    it('messages the student and each linked personal trainer', async () => {
      const { prisma, telegram, service } = build();
      prisma.users.findUnique.mockResolvedValue({
        name: 'Ana',
        telegramId: '1',
      });
      prisma.workoutsGroups.findUnique.mockResolvedValue({ name: 'Treino B' });
      prisma.personals.findMany.mockResolvedValue([
        { PersonalUser: { telegramId: '9' } },
      ]);

      await service.workoutDone('ana', 3, now);

      expect(prisma.personals.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            studentUserId: 'ana',
            PersonalUser: {
              telegramId: { not: null },
              notifyStudentWorkouts: true,
            },
          },
        }),
      );
      expect(telegram.postChannelMessage).toHaveBeenCalledWith(
        'Ana concluiu Treino B (14/12/2026).',
        '9',
      );
      expect(telegram.postChannelMessage).toHaveBeenCalledWith(
        '14/12/2026 - Treino B',
        '1',
      );
    });

    it('skips the student when they have no Telegram, and uses today by default', async () => {
      const { prisma, telegram, service } = build();
      prisma.users.findUnique.mockResolvedValue({
        name: 'Ana',
        telegramId: null,
      });
      prisma.workoutsGroups.findUnique.mockResolvedValue({ name: 'Treino B' });
      prisma.personals.findMany.mockResolvedValue([]);

      await service.workoutDone('ana', 3);

      expect(telegram.postChannelMessage).not.toHaveBeenCalled();
    });

    it('does nothing when the user or the group is gone', async () => {
      const { prisma, telegram, service } = build();
      prisma.users.findUnique.mockResolvedValue(null);
      prisma.workoutsGroups.findUnique.mockResolvedValue({ name: 'B' });
      prisma.personals.findMany.mockResolvedValue([]);
      await service.workoutDone('x', 1, now);

      prisma.users.findUnique.mockResolvedValue({
        name: 'Ana',
        telegramId: '1',
      });
      prisma.workoutsGroups.findUnique.mockResolvedValue(null);
      await service.workoutDone('x', 1, now);

      expect(telegram.postChannelMessage).not.toHaveBeenCalled();
    });

    it('logs a failed send and still sends the others', async () => {
      const { prisma, telegram, service } = build();
      prisma.users.findUnique.mockResolvedValue({
        name: 'Ana',
        telegramId: '1',
      });
      prisma.workoutsGroups.findUnique.mockResolvedValue({ name: 'B' });
      prisma.personals.findMany.mockResolvedValue([
        { PersonalUser: { telegramId: '9' } },
      ]);
      telegram.postChannelMessage
        .mockRejectedValueOnce(new Error('blocked'))
        .mockResolvedValueOnce({});

      await service.workoutDone('ana', 1, now);

      expect(telegram.postChannelMessage).toHaveBeenCalledTimes(2);
      expect(Logger.prototype.error).toHaveBeenCalledTimes(1);
    });
  });

  describe('dailyDigest', () => {
    const personal = {
      id: 'carla',
      telegramId: '9',
      notifyInactiveStudents: true,
      notifyOverduePayments: true,
    };

    it('lists inactive students and overdue payments, then stamps the recipient', async () => {
      const { prisma, telegram, service } = build();
      prisma.users.findMany.mockResolvedValue([personal]);
      prisma.personals.findMany.mockResolvedValue([
        {
          createdAt: new Date(now.getTime() - 30 * DAY),
          studentUserId: 'bruno',
          StudentUser: { name: 'Bruno' },
        },
        {
          createdAt: new Date(now.getTime() - 30 * DAY),
          studentUserId: 'ana',
          StudentUser: { name: 'Ana' },
        },
        {
          createdAt: new Date(now.getTime() - 9 * DAY),
          studentUserId: 'davi',
          StudentUser: { name: 'Davi' },
        },
        {
          createdAt: new Date(now.getTime() - 1 * DAY),
          studentUserId: 'eva',
          StudentUser: { name: 'Eva' },
        },
      ]);
      prisma.workoutSessions.findFirst
        .mockResolvedValueOnce({ date: new Date(now.getTime() - 6 * DAY) })
        .mockResolvedValueOnce({ date: new Date(now.getTime() - 1 * DAY) })
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null);
      prisma.payment.aggregate.mockResolvedValue({
        _count: { _all: 2 },
        _sum: { amount: 239.8 },
      });

      const result = await service.dailyDigest(now);

      expect(result).toEqual({ recipients: 1, sent: 1 });
      expect(telegram.postChannelMessage).toHaveBeenCalledWith(
        [
          'Resumo do My Academy',
          '• Bruno está há 6 dias sem treinar.',
          '• Davi ainda não registrou nenhum treino.',
          '• 2 mensalidades atrasadas (R$ 239,80).',
        ].join('\n'),
        '9',
      );
      expect(prisma.users.update).toHaveBeenCalledWith({
        where: { id: 'carla' },
        data: { telegramDigestAt: now },
      });
      expect(prisma.users.findMany.mock.calls[0][0].where.OR[1]).toEqual({
        telegramDigestAt: { lt: new Date(now.getTime() - 20 * 60 * 60 * 1000) },
      });
    });

    it('uses the singular for one overdue payment and today by default', async () => {
      const { prisma, telegram, service } = build();
      prisma.users.findMany.mockResolvedValue([
        { ...personal, notifyInactiveStudents: false },
      ]);
      prisma.payment.aggregate.mockResolvedValue({
        _count: { _all: 1 },
        _sum: { amount: null },
      });

      await service.dailyDigest();

      expect(prisma.personals.findMany).not.toHaveBeenCalled();
      expect(telegram.postChannelMessage.mock.calls[0][0]).toContain(
        '• 1 mensalidade atrasada (R$ 0,00).',
      );
    });

    it('sends nothing when there is nothing to report or alerts are off', async () => {
      const { prisma, telegram, service } = build();
      prisma.users.findMany.mockResolvedValue([
        personal,
        {
          ...personal,
          id: 'off',
          notifyInactiveStudents: false,
          notifyOverduePayments: false,
        },
      ]);
      prisma.personals.findMany.mockResolvedValue([]);
      prisma.payment.aggregate.mockResolvedValue({
        _count: { _all: 0 },
        _sum: { amount: null },
      });

      expect(await service.dailyDigest(now)).toEqual({
        recipients: 2,
        sent: 0,
      });
      expect(telegram.postChannelMessage).not.toHaveBeenCalled();
      expect(prisma.users.update).not.toHaveBeenCalled();
    });

    it('does not stamp a recipient whose message failed, so it retries next hour', async () => {
      const { prisma, telegram, service } = build();
      prisma.users.findMany.mockResolvedValue([
        { ...personal, notifyInactiveStudents: false },
      ]);
      prisma.payment.aggregate.mockResolvedValue({
        _count: { _all: 3 },
        _sum: { amount: 300 },
      });
      telegram.postChannelMessage.mockRejectedValue(new Error('down'));

      expect(await service.dailyDigest(now)).toEqual({
        recipients: 1,
        sent: 0,
      });
      expect(prisma.users.update).not.toHaveBeenCalled();
    });
  });
});

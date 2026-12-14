import { describeError } from './describe-error.js';
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { TelegramService } from './telegram.service.js';

const DAY_MS = 24 * 60 * 60 * 1000;
/** A student counts as inactive after this many days without a session. */
export const INACTIVE_DAYS = 5;
/** Minimum gap between two digests to the same person (survives restarts). */
const DIGEST_GAP_MS = 20 * 60 * 60 * 1000;

const ddmmyyyy = (date: Date) =>
  `${String(date.getUTCDate()).padStart(2, '0')}/${String(
    date.getUTCMonth() + 1,
  ).padStart(2, '0')}/${date.getUTCFullYear()}`;

const brl = (value: number) => `R$ ${value.toFixed(2).replace('.', ',')}`;

@Injectable()
export class TelegramAlertsService {
  private readonly logger = new Logger(TelegramAlertsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly telegram: TelegramService,
  ) {}

  /** Tells the student and their linked personal trainers that a workout was saved. */
  async workoutDone(userId: string, groupId: number, now = new Date()) {
    const [user, group, contracts] = await Promise.all([
      this.prisma.users.findUnique({
        where: { id: userId },
        select: { name: true, telegramId: true },
      }),
      this.prisma.workoutsGroups.findUnique({
        where: { id: groupId },
        select: { name: true },
      }),
      this.prisma.personals.findMany({
        where: {
          studentUserId: userId,
          PersonalUser: {
            telegramId: { not: null },
            notifyStudentWorkouts: true,
          },
        },
        select: { PersonalUser: { select: { telegramId: true } } },
      }),
    ]);
    if (!user || !group) return;

    const date = ddmmyyyy(now);
    const messages: [string, string][] = contracts.map((c) => [
      `${user.name} concluiu ${group.name} (${date}).`,
      c.PersonalUser.telegramId as string,
    ]);
    if (user.telegramId)
      messages.push([`${date} - ${group.name}`, user.telegramId]);
    await this.sendAll(messages);
  }

  /** Daily summary: inactive students for personal trainers, overdue payments for gym owners. */
  async dailyDigest(now = new Date()) {
    const recipients = await this.prisma.users.findMany({
      where: {
        telegramId: { not: null },
        OR: [
          { telegramDigestAt: null },
          { telegramDigestAt: { lt: new Date(now.getTime() - DIGEST_GAP_MS) } },
        ],
      },
      select: {
        id: true,
        telegramId: true,
        notifyInactiveStudents: true,
        notifyOverduePayments: true,
      },
    });

    let sent = 0;
    for (const r of recipients) {
      const lines = [
        ...(r.notifyInactiveStudents
          ? await this.inactiveLines(r.id, now)
          : []),
        ...(r.notifyOverduePayments ? await this.overdueLines(r.id) : []),
      ];
      if (lines.length === 0) continue;
      const ok = await this.sendAll([
        [['Resumo do My Academy', ...lines].join('\n'), r.telegramId as string],
      ]);
      if (ok === 0) continue;
      await this.prisma.users.update({
        where: { id: r.id },
        data: { telegramDigestAt: now },
      });
      sent++;
    }
    return { recipients: recipients.length, sent };
  }

  private async inactiveLines(personalId: string, now: Date) {
    const contracts = await this.prisma.personals.findMany({
      where: { personalUserId: personalId },
      select: {
        createdAt: true,
        studentUserId: true,
        StudentUser: { select: { name: true } },
      },
    });
    const lines: string[] = [];
    for (const c of contracts) {
      const last = await this.prisma.workoutSessions.findFirst({
        where: { workoutsGroups: { userId: c.studentUserId } },
        select: { date: true },
        orderBy: { date: 'desc' },
      });
      const since = last?.date ?? c.createdAt;
      const days = Math.floor((now.getTime() - since.getTime()) / DAY_MS);
      if (days >= INACTIVE_DAYS) {
        lines.push(
          last
            ? `• ${c.StudentUser.name} está há ${days} dias sem treinar.`
            : `• ${c.StudentUser.name} ainda não registrou nenhum treino.`,
        );
      }
    }
    return lines;
  }

  private async overdueLines(ownerId: string) {
    const overdue = await this.prisma.payment.aggregate({
      where: { status: 'OVERDUE', subscription: { gym: { ownerId } } },
      _count: { _all: true },
      _sum: { amount: true },
    });
    const count = overdue._count._all;
    if (count === 0) return [];
    return [
      `• ${count} ${count === 1 ? 'mensalidade atrasada' : 'mensalidades atrasadas'} (${brl(overdue._sum.amount ?? 0)}).`,
    ];
  }

  /** Sends each message, logging failures; returns how many went out. */
  private async sendAll(messages: [string, string][]) {
    const results = await Promise.allSettled(
      messages.map(([text, chatId]) =>
        this.telegram.postChannelMessage(text, chatId),
      ),
    );
    results.forEach((r, i) => {
      if (r.status === 'rejected') {
        this.logger.error(
          `Failed to send telegram message to chat ${messages[i][1]}: ${describeError(r.reason)}`,
        );
      }
    });
    return results.filter((r) => r.status === 'fulfilled').length;
  }
}

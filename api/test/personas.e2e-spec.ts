import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { PrismaService } from '../src/prisma.service.js';
import {
  as,
  bootPersonaApp,
  cleanup,
  personas,
  realDbUrl,
  TELEGRAM_SECRET,
} from './support/persona-app.js';

const { student, personal, owner, admin, stranger } = personas;

// Runs with `bun run test:e2e:db` (E2E_DATABASE_URL set); skipped otherwise.
const describeDb = realDbUrl ? describe : describe.skip;

describeDb('Personas homologation (real Postgres + Redis)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const exerciseIds: number[] = [];
  let exerciseId: number;
  let groupId: number;

  beforeAll(async () => {
    ({ app, prisma } = await bootPersonaApp());
    await cleanup(prisma, []);
    for (const p of Object.values(personas)) {
      const res = await as(app, p).post('/api/users', {
        id: p.uid,
        name: p.name,
        email: p.email,
        photoUrl: 'https://myacademy.dev/avatar.png',
        role: p.role,
      });
      if (res.status !== 201 && res.status !== 409) {
        throw new Error(`Failed to seed user ${p.email}: ${res.status}`);
      }
    }
    await prisma.users.update({
      where: { id: admin.uid },
      data: { role: 'ADMIN' },
    });
  });

  afterAll(async () => {
    await cleanup(prisma, exerciseIds);
    await app.close();
  });

  it('serves health without a token', async () => {
    await request(app.getHttpServer()).get('/health').expect(200);
    await request(app.getHttpServer()).get('/health/ready').expect(200);
  });

  it('answers 401, not 403, without a valid token', async () => {
    await request(app.getHttpServer()).get('/api/exercises').expect(401);
    await request(app.getHttpServer())
      .get('/api/exercises')
      .set('Authorization', 'Bearer nonsense')
      .expect(401);
  });

  it('forbids registering a profile for someone else', async () => {
    await as(app, stranger)
      .post('/api/users', {
        id: student.uid,
        name: student.name,
        email: student.email,
        photoUrl: 'https://myacademy.dev/avatar.png',
      })
      .expect(403);
  });

  it('nobody can grant themselves ADMIN', async () => {
    await as(app, stranger)
      .patch(`/api/users/${stranger.uid}`, { role: 'ADMIN' })
      .expect(400);
  });

  it('admin manages the catalog and the cache is invalidated', async () => {
    await as(app, student).get('/api/exercises').expect(200);
    const name = `E2E Supino ${Date.now()}`;
    const body = {
      name,
      image: 'https://x.dev/i.png',
      tips: 't',
      mistakes: 'm',
    };
    await as(app, student).post('/api/exercises', body).expect(403);
    await as(app, owner).post('/api/exercises', body).expect(403);
    const created = await as(app, admin)
      .post('/api/exercises', body)
      .expect(201);
    exerciseId = created.body.id;
    exerciseIds.push(exerciseId);
    const list = await as(app, student).get('/api/exercises').expect(200);
    expect(list.body.map((e: { name: string }) => e.name)).toContain(name);
  });

  it('admin curates training methods', async () => {
    const method = { name: `E2E Drop-set ${Date.now()}`, description: 'x' };
    await as(app, personal).post('/api/methods', method).expect(403);
    const created = await as(app, admin)
      .post('/api/methods', method)
      .expect(201);
    const url = `/api/methods/${created.body.id}`;
    await as(app, admin).patch(url, { description: 'Reduce load' }).expect(200);
    await as(app, admin).delete(url).expect(200);
  });

  it('student builds a workout with fractional loads and logs a session', async () => {
    const group = {
      name: 'Treino A',
      image: 'https://x.dev/a.png',
      userId: student.uid,
      workouts: [
        {
          exerciseId,
          workoutSeries: [{ repetitions: 10, weight: 22.5, rest: 60 }],
        },
      ],
    };
    const created = await as(app, student)
      .post('/api/workouts-groups', group)
      .expect(201);
    groupId = created.body.id;
    await as(app, student).post('/api/workouts-groups', group).expect(409);

    const now = new Date();
    await as(app, student)
      .post('/api/workouts-sessions', {
        workoutGroupId: groupId,
        date: now.toISOString(),
        workouts: [{ exerciseId, sets: [{ reps: 8, weight: 17.5 }] }],
      })
      .expect(201);
    const month = `year=${now.getFullYear()}&month=${now.getMonth() + 1}`;
    const sessions = await as(app, student)
      .get(`/api/workouts-sessions/${student.uid}?${month}`)
      .expect(200);
    expect(sessions.body).toHaveLength(1);
  });

  it('student edits a saved plan with the body the app sends (row ids included)', async () => {
    const url = `/api/workouts-groups/${groupId}`;
    const saved = await as(app, student).get(url).expect(200);
    const [workout] = saved.body.workouts;
    await as(app, student)
      .patch(`/api/workouts/${workout.id}`, { supersetGroup: 'A' })
      .expect(200);

    const series = { repetitions: 12, weight: 25, rest: 90 };
    await as(app, student)
      .put(url, {
        name: 'Treino A',
        image: 'https://x.dev/a.png',
        userId: student.uid,
        workouts: [
          {
            id: workout.id,
            exerciseId,
            description: '',
            workoutSeries: [series],
          },
        ],
      })
      .expect(200);

    const edited = await as(app, student).get(url).expect(200);
    expect(edited.body.workouts).toHaveLength(1);
    expect(edited.body.workouts[0]).toMatchObject({
      exerciseId,
      supersetGroup: 'A',
      workoutSeries: [series],
    });
  });

  it('keeps strangers out of the student data', async () => {
    await as(app, stranger)
      .get(`/api/workouts-groups/user/${student.uid}`)
      .expect(403);
    await as(app, stranger).get(`/api/workouts-groups/${groupId}`).expect(403);
    await as(app, stranger)
      .post('/api/workouts-sessions', {
        workoutGroupId: groupId,
        date: new Date(),
      })
      .expect(403);
  });

  it('personal signs a student, prescribes a workout and assesses them', async () => {
    const contract = {
      personalUserId: personal.uid,
      studentUserId: student.uid,
    };
    await as(app, student).post('/api/personals', contract).expect(403);
    await as(app, personal).post('/api/personals', contract).expect(201);
    await as(app, personal).post('/api/personals', contract).expect(409);

    const students = await as(app, personal)
      .get(`/api/personals/${personal.uid}/students`)
      .expect(200);
    expect(JSON.stringify(students.body)).toContain(student.uid);

    await as(app, personal)
      .post('/api/workouts-groups', {
        name: 'Treino do Personal',
        userId: student.uid,
      })
      .expect(201);
    const plans = await as(app, student)
      .get(`/api/workouts-groups/user/${student.uid}`)
      .expect(200);
    const prescribed = plans.body.find(
      (g: { name: string }) => g.name === 'Treino do Personal',
    );
    expect(prescribed.assignedBy).toEqual({
      id: personal.uid,
      name: personal.name,
    });

    const progress = await as(app, personal)
      .get(`/api/progress/summary?userId=${student.uid}`)
      .expect(200);
    expect(progress.body).toHaveProperty('trainingDays');
    await as(app, stranger)
      .get(`/api/progress/summary?userId=${student.uid}`)
      .expect(403);
    await as(app, personal)
      .post('/api/assessments', {
        studentId: student.uid,
        personalId: personal.uid,
        weight: 80.5,
        height: 1.8,
      })
      .expect(201);
    const mine = await as(app, student)
      .get(`/api/assessments?studentId=${student.uid}`)
      .expect(200);
    expect(mine.body).toHaveLength(1);
    await as(app, stranger)
      .get(`/api/assessments?studentId=${student.uid}`)
      .expect(403);
  });

  it('shows a profile only to its owner and to their personal trainer', async () => {
    const profile = `/api/users/${student.uid}`;
    const byEmail = `/api/users?email=${student.email}`;

    const own = await as(app, student).get(profile).expect(200);
    expect(own.body).toMatchObject({ id: student.uid, role: 'STUDENT' });
    await as(app, personal).get(profile).expect(200);
    await as(app, stranger).get(profile).expect(403);

    // First login: the app relies on 404 to register the account.
    const { uid } = stranger;
    await prisma.users.delete({ where: { id: uid } });
    await as(app, stranger).get(`/api/users/${uid}`).expect(404);
    await as(app, stranger)
      .post('/api/users', {
        id: uid,
        name: stranger.name,
        email: stranger.email,
      })
      .expect(201);

    await as(app, stranger).get(byEmail).expect(403);
    const found = await as(app, personal).get(byEmail).expect(200);
    expect(found.body).toEqual([
      {
        id: student.uid,
        name: student.name,
        email: student.email,
        photoUrl: 'https://myacademy.dev/avatar.png',
      },
    ]);
  });

  it('links Telegram only through the bot, with a one-time code', async () => {
    const settingsUrl = `/api/telegram/users/${personal.uid}`;
    const before = await as(app, personal).get(settingsUrl).expect(200);
    expect(before.body).toMatchObject({
      linked: false,
      notifyStudentWorkouts: true,
    });
    await as(app, stranger).get(settingsUrl).expect(403);
    await as(app, stranger).post(`${settingsUrl}/link-code`, {}).expect(403);

    // The old self-service field is gone: a client can no longer set any chat id.
    await as(app, personal)
      .patch(`/api/users/${personal.uid}`, { telegramId: '999' })
      .expect(400);

    const code = await as(app, personal)
      .post(`${settingsUrl}/link-code`, {})
      .expect(201);
    expect(code.body.command).toBe(`/start ${code.body.code}`);

    const update = {
      message: { text: code.body.command, chat: { id: 4242 } },
    };
    const webhook = request(app.getHttpServer()).post('/api/telegram/webhook');
    await webhook
      .send(update)
      .set('X-Telegram-Bot-Api-Secret-Token', 'wrong')
      .expect(401);
    const linked = await request(app.getHttpServer())
      .post('/api/telegram/webhook')
      .set('X-Telegram-Bot-Api-Secret-Token', TELEGRAM_SECRET)
      .send(update)
      .expect(200);
    expect(linked.body).toEqual({ ok: true, linked: true });

    const after = await as(app, personal)
      .patch(settingsUrl, { notifyInactiveStudents: false })
      .expect(200);
    expect(after.body).toMatchObject({
      linked: true,
      notifyInactiveStudents: false,
    });
    const row = await prisma.users.findUnique({
      where: { id: personal.uid },
    });
    expect(row?.telegramId).toBe('4242');

    // A used code cannot link a second chat.
    const reused = await request(app.getHttpServer())
      .post('/api/telegram/webhook')
      .set('X-Telegram-Bot-Api-Secret-Token', TELEGRAM_SECRET)
      .send({ message: { text: code.body.command, chat: { id: 1 } } })
      .expect(200);
    expect(reused.body).toEqual({ ok: true });
    await as(app, personal).delete(`${settingsUrl}/link`).expect(200);
  });

  it('gym owner enrolls a student and collects the first payment', async () => {
    await as(app, student).post('/api/gyms', { name: 'Fake' }).expect(403);
    const gym = await as(app, owner)
      .post('/api/gyms', { name: 'Academia E2E', address: 'Rua 1' })
      .expect(201);
    const base = `/api/gyms/${gym.body.id}`;
    const plan = await as(app, owner)
      .post(`${base}/plans`, {
        name: 'Mensal',
        price: 119.9,
        durationMonths: 1,
      })
      .expect(201);

    const enroll = { email: student.email, planId: plan.body.id };
    const clicks = await Promise.all(
      [1, 2, 3, 4].map(() =>
        as(app, owner).post(`${base}/subscriptions`, enroll),
      ),
    );
    expect(clicks.map((r) => r.status).sort()).toEqual([201, 409, 409, 409]);
    await as(app, stranger).get(`${base}/dashboard`).expect(403);

    const payments = await as(app, owner).get(`${base}/payments`).expect(200);
    expect(payments.body).toHaveLength(1);
    expect(payments.body[0].status).toBe('PENDING');
    await as(app, owner)
      .patch(`${base}/payments/${payments.body[0].id}`, { status: 'PAID' })
      .expect(200);

    const dashboard = await as(app, owner).get(`${base}/dashboard`).expect(200);
    expect(dashboard.body).toMatchObject({
      activeMembers: 1,
      pendingPayments: 0,
      revenueThisMonth: 119.9,
    });
    const memberships = await as(app, student)
      .get('/api/gyms/subscriptions/me')
      .expect(200);
    expect(memberships.body).toHaveLength(1);
  });

  it('keeps an account with assessments and payments, and says why', async () => {
    const refused = await as(app, student)
      .delete(`/api/users/${student.uid}`)
      .expect(409);
    expect(refused.body.message).toBe(
      'A conta não foi excluída porque tem avaliações físicas, matrículas, pagamentos',
    );
    const kept = await as(app, student).get(
      `/api/assessments?studentId=${student.uid}`,
    );
    expect(kept.body).toHaveLength(1);

    // Nothing holds this one: it goes, with everything that is only theirs.
    const own = { userId: stranger.uid, weight: 70, date: new Date() };
    await prisma.bodyWeightEntry.create({ data: own });
    await as(app, stranger).delete(`/api/users/${stranger.uid}`).expect(200);
    expect(
      await prisma.bodyWeightEntry.count({ where: { userId: stranger.uid } }),
    ).toBe(0);
  });
});

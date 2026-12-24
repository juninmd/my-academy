import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

const AUTH = 'Bearer body-token:u1';
const megabytes = (n: number) => 'x'.repeat(n * 1024 * 1024);

describe('Request body limits (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    // Must be set before AppModule (and its config) is imported.
    Object.assign(process.env, {
      FIREBASE_ENABLED: 'true',
      AUTH_MOC_ENABLED: 'true',
      AUTH_MOC_TOKEN: 'body-token',
      AUTH_MOC_JSON: '[{"uid":"u1","email":"u1@myacademy.dev"}]',
    });
    const { AppModule } = await import('../src/app.module.js');
    const { configureApp } = await import('../src/app.setup.js');
    const { PrismaService } = await import('../src/prisma.service.js');
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({ onModuleInit: vi.fn() })
      .compile();
    app = module.createNestApplication({ bodyParser: false });
    configureApp(app);
    await app.init();
  });

  afterAll(() => app.close());

  const send = (path: string, size: number) =>
    request(app.getHttpServer())
      .post(path)
      .send({ data: megabytes(size) });

  it('refuses a stranger before reading what they send', async () => {
    await send('/api/imports/body-weight', 30).expect(401);
    await send('/api/exercise-logs', 2).expect(401);
  });

  it('caps everyday routes at 1 MB', async () => {
    const res = await send('/api/exercise-logs', 2)
      .set('Authorization', AUTH)
      .expect(413);
    expect(res.body.message).toBe('request entity too large');
  });

  it('keeps room for a health export on the import routes', async () => {
    // Read and validated: `userId` is missing, so it stops at 400.
    await send('/api/imports/body-weight', 20)
      .set('Authorization', AUTH)
      .expect(400);
    await send('/api/imports/body-weight', 26)
      .set('Authorization', AUTH)
      .expect(413);
  });
});
